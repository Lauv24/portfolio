import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FileSpreadsheet, Inbox, Play, RotateCcw, ScanLine, ShieldCheck, Sparkles, Table2, Tag, Terminal } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { CAT_LABEL, CATS, evaluate, FILES, OUT_LABEL, STAGES, type Cat, type Outcome, type PFile, type Run, type Tone } from './pipeline-data'
import { Chip, Panel, PanelHead, useSeen } from './ui'

const STAGE_ICONS = [ScanLine, Tag, Sparkles, ShieldCheck, Table2]
const OUTS: Outcome[] = ['written', 'review', 'blocked', 'skipped']
const OUT_TONE: Record<Outcome, string> = { written: 'text-ok', review: 'text-warn', blocked: 'text-bad', skipped: 'text-muted-foreground' }
const TONE_TEXT: Record<Tone, string> = { ok: 'text-ok', warn: 'text-warn', bad: 'text-bad' }
const TONE_RING: Record<Tone, string> = { ok: 'border-ok/50 bg-ok/10', warn: 'border-warn/50 bg-warn/10', bad: 'border-bad/50 bg-bad/10' }

type StageState = { tone?: Tone; note?: string; active?: boolean }
type Card = { cls: 'queued' | 'running' | Outcome; text: string }
type LogLine = { id: number; stage: string; text: string; tone?: Tone }

const freshStages = (): StageState[] => STAGES.map(() => ({}))
const idleLog = (): LogLine[] => [
  { id: 1, stage: 'agent', text: 'ready: watching Gmail and Zimbra', tone: 'ok' },
  { id: 2, stage: 'inbox', text: `${FILES.length} sample files waiting` },
  { id: 3, stage: 'hint', text: 'send a file, or press Send all' },
]

export function AgentPipeline() {
  const reduce = useReducedMotion()
  const [cat, setCat] = useState<'all' | Cat>('all')
  const [stages, setStages] = useState<StageState[]>(freshStages)
  const [token, setToken] = useState<{ at: number | Outcome; name: string } | null>(null)
  const [counts, setCounts] = useState<Record<Outcome, number>>({ written: 0, review: 0, blocked: 0, skipped: 0 })
  const [rows, setRows] = useState<string[][]>([])
  const [log, setLog] = useState<LogLine[]>(idleLog)
  const [cards, setCards] = useState<Record<string, Card>>({})
  const [result, setResult] = useState<{ title: string; say: string; out?: Outcome; gap?: string }>({
    title: 'Pick a file from the inbox',
    say: 'Each file takes a few seconds. Try the ones tagged hostile and open gaps.',
  })

  const queue = useRef<PFile[]>([])
  const busy = useRef<PFile | null>(null)
  const pumping = useRef(false)
  const epoch = useRef(0)
  const inSheet = useRef(new Set<string>())
  const logId = useRef(10)

  const sleep = useCallback((ms: number) => new Promise((r) => setTimeout(r, reduce ? 0 : ms)), [reduce])
  const addLog = (stage: string, text: string, tone?: Tone) =>
    setLog((l) => [...l.slice(-13), { id: ++logId.current, stage, text, tone }])
  const setCard = (id: string, c: Card) => setCards((m) => ({ ...m, [id]: c }))

  const runFile = useCallback(
    async (f: PFile, my: number) => {
      const e: Run = evaluate(f, inSheet.current)
      setCard(f.id, { cls: 'running', text: 'running' })
      setStages(freshStages())
      setResult({ title: f.name, say: 'Running...' })
      addLog('mail', `${f.name} received`)
      for (let i = 0; i <= e.stop; i++) {
        if (my !== epoch.current) return
        setToken({ at: i, name: f.name })
        setStages((s) => s.map((x, k) => (k === i ? { ...x, active: true } : x)))
        await sleep(900)
        if (my !== epoch.current) return
        const [note, tone] = e.steps[i]
        setStages((s) => s.map((x, k) => (k === i ? { tone, note } : x)))
        addLog(STAGES[i].toLowerCase(), note, tone)
      }
      setToken({ at: e.out, name: f.name })
      await sleep(700)
      if (my !== epoch.current) return
      setToken(null)
      setCounts((c) => ({ ...c, [e.out]: c[e.out] + 1 }))
      if (e.out === 'written' && e.row) setRows((r) => [...r, e.row as string[]])
      if (e.out === 'written' && f.ref) inSheet.current.add(f.ref)
      setCard(f.id, { cls: e.out, text: OUT_LABEL[e.out] })
      setResult({ title: e.title, say: e.say, out: e.out, gap: e.gapNote })
      addLog('done', `${f.name} ${OUT_LABEL[e.out]}`, e.out === 'written' ? 'ok' : e.out === 'review' ? 'warn' : e.out === 'blocked' ? 'bad' : undefined)
      await sleep(350)
    },
    [sleep],
  )

  const pump = useCallback(async () => {
    if (pumping.current) return
    pumping.current = true
    const my = epoch.current
    while (queue.current.length && my === epoch.current) {
      const f = queue.current.shift()!
      busy.current = f
      await runFile(f, my)
      busy.current = null
    }
    if (my === epoch.current) pumping.current = false
  }, [runFile])

  const enqueue = useCallback(
    (list: PFile[]) => {
      list.forEach((f) => {
        if (queue.current.includes(f) || busy.current === f) return
        queue.current.push(f)
        setCard(f.id, { cls: 'queued', text: 'queued' })
      })
      void pump()
    },
    [pump],
  )

  const reset = () => {
    epoch.current++
    queue.current = []
    busy.current = null
    pumping.current = false
    inSheet.current = new Set()
    setCards({})
    setCounts({ written: 0, review: 0, blocked: 0, skipped: 0 })
    setRows([])
    setLog(idleLog())
    setStages(freshStages())
    setToken(null)
    setResult({ title: 'Pick a file from the inbox', say: 'Each file takes a few seconds. Try the ones tagged hostile and open gaps.' })
  }

  // first time it is on screen: a clean PO, the hostile one, then the duplicate
  const [ref, seen] = useSeen<HTMLDivElement>(0.6)
  useEffect(() => {
    if (!seen) return
    enqueue(['po42', 'hidden', 'dup'].map((id) => FILES.find((f) => f.id === id)!))
  }, [seen, enqueue])
  useEffect(() => () => void epoch.current++, [])

  const list = FILES.filter((f) => cat === 'all' || f.cat === cat)
  const logBox = useRef<HTMLDivElement>(null)
  const rowBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    logBox.current?.scrollTo({ top: logBox.current.scrollHeight })
  }, [log])
  useEffect(() => {
    rowBox.current?.scrollTo({ top: rowBox.current.scrollHeight })
  }, [rows])

  const tokenEl = token && (
    <motion.span
      layoutId="pg-token"
      transition={{ type: 'spring', stiffness: 160, damping: 22 }}
      className="pointer-events-none absolute -top-3 left-1/2 z-10 max-w-[9rem] -translate-x-1/2 truncate rounded-full bg-lime px-2 py-0.5 font-mono text-[10px] font-semibold text-background shadow-[0_0_24px_rgba(198,244,50,.45)]"
    >
      {token.name}
    </motion.span>
  )

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)]">
      {/* inbox */}
      <Panel className="flex flex-col p-4 lg:max-h-[46rem]">
        <PanelHead icon={<Inbox />} title="Inbox">
          <Chip>{list.length} files</Chip>
        </PanelHead>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter files">
          {CATS.map(([k, label]) => {
            const n = k === 'all' ? FILES.length : FILES.filter((f) => f.cat === k).length
            return (
              <button
                key={k}
                type="button"
                aria-pressed={cat === k}
                onClick={() => setCat(k)}
                className={cn(
                  'min-h-8 rounded-full border px-2.5 text-xs transition-colors',
                  cat === k ? 'border-lime/60 bg-lime/15 text-lime' : 'border-white/10 text-muted-foreground hover:text-foreground',
                )}
              >
                {label} <small className="opacity-60">{n}</small>
              </button>
            )
          })}
        </div>
        <ul className="mt-3 grid gap-1.5 overflow-y-auto pr-1 [scrollbar-width:thin]">
          {list.map((f) => {
            const c = cards[f.id]
            return (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => enqueue([f])}
                  className="group grid w-full grid-cols-[1fr_auto] gap-x-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-left transition-colors hover:border-lime/40"
                >
                  <span className="truncate font-mono text-xs">{f.name}</span>
                  <span
                    className={cn(
                      'rounded-full px-2 font-mono text-[10px]',
                      !c && 'bg-lime/15 text-lime group-hover:bg-lime group-hover:text-background',
                      c?.cls === 'queued' && 'bg-white/10 text-muted-foreground',
                      c?.cls === 'running' && 'animate-pulse bg-lime/20 text-lime',
                      c && c.cls in OUT_TONE && cn('bg-white/5', OUT_TONE[c.cls as Outcome]),
                    )}
                  >
                    {c ? c.text : 'send'}
                  </span>
                  <span className="col-span-2 mt-0.5 flex items-center gap-2 truncate text-xs text-muted-foreground">
                    {f.subj}
                    <span
                      className={cn(
                        'rounded px-1 font-mono text-[10px]',
                        f.cat === 'hostile' ? 'bg-bad/15 text-bad' : f.cat === 'gap' ? 'bg-warn/15 text-warn' : 'bg-white/5',
                      )}
                    >
                      {CAT_LABEL[f.cat]}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Panel>

      <div className="grid min-w-0 gap-4">
        {/* pipeline */}
        <Panel ref={ref} className="p-4 sm:p-5">
          <PanelHead icon={<Terminal />} title="Pipeline">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => enqueue(list.filter((f) => !cards[f.id]))}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-lime px-3 text-sm font-semibold text-background transition-transform active:scale-95"
              >
                <Play className="size-3.5" aria-hidden /> Send all
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-sm hover:border-lime/50"
              >
                <RotateCcw className="size-3.5" aria-hidden /> Reset
              </button>
            </div>
          </PanelHead>

          <ol className="relative mt-6 grid grid-cols-5 gap-1.5 sm:gap-3">
            <span aria-hidden className="absolute top-6 right-[10%] left-[10%] h-px bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
            {STAGES.map((s, i) => {
              const st = stages[i]
              const Icon = STAGE_ICONS[i]
              return (
                <li key={s} className="relative flex min-w-0 flex-col items-center text-center">
                  {token?.at === i && tokenEl}
                  <span
                    className={cn(
                      'relative grid size-12 place-items-center rounded-2xl border bg-panel transition-colors duration-300',
                      st.active ? 'border-lime bg-lime/15 text-lime shadow-[0_0_30px_rgba(198,244,50,.25)]' : st.tone ? cn(TONE_RING[st.tone], TONE_TEXT[st.tone]) : 'border-white/10 text-muted-foreground',
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <b className="mt-2 text-xs sm:text-sm">{s}</b>
                  <small className={cn('mt-0.5 min-h-8 text-[10px] leading-tight sm:text-[11px]', st.tone ? TONE_TEXT[st.tone] : 'text-muted-foreground')}>
                    {st.note}
                  </small>
                </li>
              )
            })}
          </ol>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {OUTS.map((o) => (
              <div key={o} className="relative rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                {token?.at === o && tokenEl}
                <div className={cn('flex items-center gap-1.5 text-xs', OUT_TONE[o])}>
                  <i className="size-1.5 rounded-full bg-current" />
                  {OUT_LABEL[o][0].toUpperCase() + OUT_LABEL[o].slice(1)}
                </div>
                <motion.div key={counts[o]} initial={{ scale: 1.4, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-2xl font-semibold tabular">
                  {counts[o]}
                </motion.div>
              </div>
            ))}
          </div>
        </Panel>

        {/* result */}
        <Panel className="p-4 sm:p-5" aria-live="polite">
          <div className="flex flex-wrap items-center gap-3">
            <h4 className="font-display text-lg font-semibold">{result.title}</h4>
            {result.out && <span className={cn('rounded-full bg-white/5 px-2 py-0.5 font-mono text-[11px]', OUT_TONE[result.out])}>{OUT_LABEL[result.out]}</span>}
          </div>
          <p className="mt-1.5 text-muted-foreground">{result.say}</p>
          <AnimatePresence>
            {result.gap && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden rounded-xl border border-warn/30 bg-warn/10 px-3 py-2 text-sm text-warn"
              >
                <b className="mr-2 font-mono text-[11px]">OPEN GAP</b>
                {result.gap}
              </motion.p>
            )}
          </AnimatePresence>
        </Panel>

        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <Panel className="min-w-0 p-4">
            <Sub icon={<FileSpreadsheet />}>Rows written</Sub>
            <div ref={rowBox} className="mt-2 max-h-48 overflow-auto">
              <table className="w-full min-w-[30rem] text-left text-xs">
                <thead className="sticky top-0 bg-panel text-muted-foreground">
                  <tr>
                    {['Type', 'Reference', 'Party', 'Value', 'Note'].map((h) => (
                      <th key={h} className="py-1.5 pr-2 font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {rows.map((r, i) => (
                    <motion.tr key={i} initial={{ backgroundColor: 'rgba(198,244,50,.18)' }} animate={{ backgroundColor: 'rgba(0,0,0,0)' }} transition={{ duration: 1.4 }} className="border-t border-white/5">
                      {r.map((c, k) => (
                        <td key={k} className="py-1.5 pr-2 whitespace-nowrap">
                          {c}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <p className="py-4 text-center text-xs text-muted-foreground">Nothing written yet.</p>}
            </div>
          </Panel>
          <Panel className="min-w-0 p-4">
            <Sub icon={<Terminal />}>Run log</Sub>
            <div ref={logBox} className="mt-2 h-48 overflow-y-auto font-mono text-[11px] leading-relaxed">
              {log.map((l) => (
                <div key={l.id} className="flex gap-2">
                  <b className="shrink-0 font-normal text-muted-foreground/70">[{l.stage}]</b>
                  <span className={l.tone ? TONE_TEXT[l.tone] : 'text-foreground/80'}>{l.text}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function Sub({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h4 className="flex items-center gap-2 text-sm font-semibold">
      <span className="text-lime [&_svg]:size-4">{icon}</span>
      {children}
    </h4>
  )
}
