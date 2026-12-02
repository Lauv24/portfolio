import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Layers, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { NumberTicker } from '@/components/ui/number-ticker'
import { cn } from '@/lib/utils'

import { Chip, Panel, PanelHead, useSeen } from './ui'

const LC = [
  { n: 'PO approved', d: 0, t: 'The purchase order is approved', p: 'It sits in the PO sheet with its expiry date tracked, so an expired PO cannot slip past unnoticed.', c: ['PO sheet', 'expiry tracked'] },
  { n: 'Invoice raised', d: 1, t: 'Monthly invoicing runs', p: 'One ledger row per invoice, written once. A rerun checks first, so the same invoice cannot be billed twice.', c: ['de-duplicated write', '2 entities'] },
  { n: 'GRN reminder', d: 7, t: 'Goods-received note is missing', p: 'One consolidated reminder per client, not one per PO, sent through AWS SES from the right entity.', c: ['AWS SES', 'one mail per client'] },
  { n: 'Documents', d: 14, t: 'Supporting documents chased', p: 'Supporting documents and booking confirmation are requested the same way, with a timestamp on every stage.', c: ['stage timestamps', 'TAT tracking'] },
  { n: 'Escalation', d: 21, t: 'Still open: the salesperson is copied', p: 'Nothing moves silently. The delay is recorded and the owner of the account is pulled in.', c: ['salesperson escalation'] },
  { n: 'Booked', d: 24, t: 'Closed and booked', p: 'The end-of-day finance-control report lists every breach and the value at risk, so nobody has to go looking.', c: ['EOD report', 'value at risk'] },
]

export function InvoiceLifecycle() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [prevDay, setPrevDay] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const [ref, seen] = useSeen<HTMLDivElement>(0.45)

  const go = (k: number) => {
    setPrevDay(LC[i].d)
    setI(k)
  }
  const stop = () => window.clearInterval(timer.current)
  const play = () => {
    stop()
    setPrevDay(0)
    setI(0)
    if (reduce) return
    let k = 0
    timer.current = window.setInterval(() => {
      k++
      if (k >= LC.length) return stop()
      setI((cur) => {
        setPrevDay(LC[cur].d)
        return k
      })
    }, 2800)
  }

  useEffect(() => {
    if (seen) play()
    return stop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen])

  const s = LC[i]
  const pct = (i / (LC.length - 1)) * 100

  return (
    <Panel ref={ref} className="mt-4 p-5 sm:p-6">
      <PanelHead icon={<Layers />} title="Invoice lifecycle">
        <div className="flex gap-2">
          <button type="button" onClick={play} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-sm hover:border-lime/50">
            <RotateCcw className="size-3.5" aria-hidden /> Replay
          </button>
          <button
            type="button"
            onClick={() => {
              stop()
              go(Math.min(LC.length - 1, i + 1))
            }}
            className="inline-flex min-h-9 items-center rounded-lg bg-lime px-3 text-sm font-semibold text-background active:scale-95"
          >
            Next stage
          </button>
        </div>
      </PanelHead>

      <div className="relative mt-8 px-2">
        <div className="h-1 rounded-full bg-white/10">
          <motion.div className="h-1 rounded-full bg-gradient-to-r from-lime/40 to-lime" animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
        </div>
        <motion.div
          className="absolute -top-3 rounded-full bg-lime px-2 py-0.5 font-mono text-[11px] font-bold text-background shadow-[0_0_20px_rgba(198,244,50,.5)]"
          animate={{ left: `calc(${pct}% - ${(pct / 100) * 2}rem)` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          D{s.d}
        </motion.div>
        <ol className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {LC.map((x, k) => (
            <li key={x.n}>
              <button
                type="button"
                onClick={() => {
                  stop()
                  go(k)
                }}
                aria-current={k === i ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition-colors',
                  k === i ? 'border-lime/60 bg-lime/10 text-foreground' : k < i ? 'border-white/10 text-ok' : 'border-white/10 text-muted-foreground',
                )}
              >
                <span className={cn('grid size-5 shrink-0 place-items-center rounded-full text-[10px]', k <= i ? 'bg-lime text-background' : 'bg-white/10')}>{k + 1}</span>
                {x.n}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3 }}>
            <h4 className="font-display text-xl font-semibold">{s.t}</h4>
            <p className="mt-1.5 text-muted-foreground">{s.p}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {s.c.map((c) => (
                <Chip key={c}>{c}</Chip>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="rounded-xl border border-white/10 bg-black/30 px-5 py-3 text-center">
          <b className="block font-display text-4xl font-semibold text-lime tabular">
            <NumberTicker key={i} startValue={prevDay} value={s.d} className="text-lime" />
          </b>
          <span className="text-xs text-muted-foreground">
            days since PO
            <br />
            sample timings
          </span>
        </div>
      </div>
    </Panel>
  )
}
