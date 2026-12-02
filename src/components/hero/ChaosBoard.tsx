import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from 'motion/react'
import { FileText, IndianRupee, Mail, RotateCcw, CircleHelp } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { BARS, CHIPS, ROWS, scatterFor, type Chip } from './chaos-data'

type Phase = 'mess' | 'order'

const KIND_ICON = [FileText, Mail, IndianRupee, CircleHelp] as const
const COLS = ['ref', 'client', 'value ₹', 'status'] as const

const spring = { type: 'spring', stiffness: 140, damping: 20, mass: 0.9 } as const

/**
 * The hero's signature piece: messy inbox artefacts (PDF names, forwarded
 * subjects, badly typed amounts, a resent duplicate) float around, then snap
 * into a clean, validated table. Sample data only.
 */
export function ChaosBoard({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const [phase, setPhase] = useState<Phase>(reduce ? 'order' : 'mess')
  const [round, setRound] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  const assembleSoon = useCallback((ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setPhase('order'), ms)
  }, [])

  useEffect(() => {
    if (reduce) return
    if (inView) assembleSoon(1900)
    return () => window.clearTimeout(timer.current)
  }, [inView, reduce, assembleSoon])

  const replay = () => {
    if (reduce) return
    setRound((r) => r + 1)
    setPhase('mess')
    assembleSoon(1700)
  }

  const ordered = !!reduce || phase === 'order'

  return (
    <div
      ref={ref}
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-panel/85 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] backdrop-blur-sm',
        className,
      )}
    >
      {/* window bar */}
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5" aria-hidden>
            <i className="size-2.5 rounded-full bg-white/10" />
            <i className="size-2.5 rounded-full bg-white/10" />
            <i className="size-2.5 rounded-full bg-white/10" />
          </span>
          <span className="ml-1 text-foreground/80">billing_master</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span
              className={cn(
                'size-1.5 rounded-full transition-colors duration-500',
                ordered ? 'bg-lime shadow-[0_0_10px_var(--lime)]' : 'bg-warn',
              )}
            />
            {ordered ? 'validated' : 'inbox: 16 unread'}
          </span>
          <span className="hidden rounded-full bg-white/5 px-2 py-0.5 sm:inline">sample data</span>
        </div>
      </div>

      <LayoutGroup id={`board-${round}`}>
        <div className="relative p-3 sm:p-4">
          {/* column headings */}
          <div
            className={cn(
              'mb-2 hidden grid-cols-[1fr_1.35fr_0.95fr_1.25fr] gap-2 px-1 font-mono text-[10.5px] tracking-wider text-muted-foreground uppercase transition-opacity duration-500 sm:grid',
              ordered ? 'opacity-100' : 'opacity-40',
            )}
          >
            {COLS.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>

          {/* the table the mess lands in */}
          <div className="space-y-1.5" role="table" aria-label="Purchase orders written to the sheet (sample data)">
            {ROWS.map((row, ri) => (
              <div
                key={ri}
                role="row"
                className={cn(
                  'grid grid-cols-2 gap-1.5 rounded-lg border border-dashed p-1.5 transition-colors duration-500 sm:grid-cols-[1.05fr_1.3fr_0.85fr_1.35fr] sm:gap-2',
                  ordered ? 'border-transparent bg-white/[0.025]' : 'border-white/10',
                )}
              >
                {row.cells.map((c, ci) => (
                  <div key={c.id} role="cell" className="flex h-7 min-w-0 items-center">
                    {ordered && <PlacedChip chip={c} col={ci} order={ri * 4 + ci} />}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* the chart that only makes sense once the data is clean */}
          <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-4">
            <svg viewBox="0 0 240 64" className="h-16 w-full" aria-hidden>
              {BARS.map((v, i) => {
                const w = 240 / BARS.length
                const h = (v / 100) * 60
                return (
                  <motion.rect
                    key={i}
                    x={i * w + 2}
                    width={w - 4}
                    y={64 - h}
                    height={h}
                    rx={2}
                    style={{ originY: 1, transformBox: 'fill-box' }}
                    initial={false}
                    animate={{ scaleY: ordered ? 1 : 0.06, opacity: ordered ? 1 : 0.35 }}
                    transition={{ ...spring, delay: ordered ? 0.55 + i * 0.045 : 0 }}
                    fill={i === BARS.length - 1 ? 'var(--lime)' : 'rgb(198 244 50 / 0.35)'}
                  />
                )
              })}
            </svg>
            <div className="text-right font-mono text-[11px] leading-5 text-muted-foreground">
              <div>
                <span className="tabular text-foreground">{ordered ? 3 : 0}</span> written
              </div>
              <div>
                <span className={cn('tabular', ordered ? 'text-bad' : 'text-foreground')}>{ordered ? 1 : 0}</span>{' '}
                duplicate blocked
              </div>
              <div>
                <span className="tabular text-lime">0</span> typed by hand
              </div>
            </div>
          </div>

          {/* the mess: absolutely positioned over the whole body */}
          <div className="pointer-events-none absolute inset-0" aria-hidden={ordered}>
            {!ordered &&
              CHIPS.map((c, i) => <LooseChip key={c.id} chip={c} col={i % 4} round={round} reduce={!!reduce} />)}
          </div>
        </div>
      </LayoutGroup>

      <div className="flex items-center justify-between border-t px-4 py-2.5">
        <p className="font-mono text-[11px] text-muted-foreground">
          {ordered ? 'messy inbox → clean rows, no copy and paste' : 'reading PDFs, scans and forwards…'}
        </p>
        <button
          type="button"
          onClick={replay}
          disabled={!ordered || !!reduce}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-white/5 hover:text-lime disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          make it messy again
        </button>
      </div>
    </div>
  )
}

function messyClass(col: number) {
  return cn(
    'border text-[11px] whitespace-nowrap shadow-lg',
    col === 0 && 'border-white/15 bg-panel-2 text-foreground/85',
    col === 1 && 'border-sky-300/20 bg-sky-300/10 text-sky-200',
    col === 2 && 'border-dashed border-warn/40 bg-warn/10 font-mono text-warn',
    col === 3 && 'border-white/10 bg-white/5 font-mono text-muted-foreground',
  )
}

function cleanClass(col: number, chip: Chip) {
  return cn(
    'border border-transparent text-[12px]',
    col === 0 && 'font-mono text-foreground',
    col === 1 && 'text-foreground/80',
    col === 2 && 'tabular font-mono text-foreground',
    col === 3 && chip.tone === 'ok' && 'bg-lime-soft font-mono text-[11px] text-lime',
    col === 3 && chip.tone === 'bad' && 'bg-bad/12 font-mono text-[11px] text-bad',
  )
}

function LooseChip({ chip, col, round, reduce }: { chip: Chip; col: number; round: number; reduce: boolean }) {
  const s = scatterFor(chip.id, round)
  const Icon = KIND_ICON[col]
  return (
    <motion.div
      layoutId={chip.id}
      className="absolute"
      style={{ left: `${s.left}%`, top: `${s.top}%` }}
      initial={{ opacity: 0, scale: 0.6, rotate: s.rotate * 2 }}
      animate={{ opacity: 1, scale: 1, rotate: s.rotate }}
      transition={{ ...spring, delay: s.delay }}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -s.drift, 0], x: [0, s.drift / 2, 0] }}
        transition={{ duration: 3 + s.drift / 4, repeat: Infinity, ease: 'easeInOut' }}
        className={cn('flex items-center gap-1.5 rounded-md px-2 py-1', messyClass(col))}
      >
        <Icon className="size-3 shrink-0" aria-hidden />
        {chip.messy}
      </motion.div>
    </motion.div>
  )
}

function PlacedChip({ chip, col, order }: { chip: Chip; col: number; order: number }) {
  const reduce = useReducedMotion()
  const delay = order * 0.035
  const [landed, setLanded] = useState(!!reduce)
  useEffect(() => {
    if (reduce) return
    const t = window.setTimeout(() => setLanded(true), (0.42 + delay) * 1000)
    return () => window.clearTimeout(t)
  }, [delay, reduce])
  const Icon = KIND_ICON[col]

  return (
    <motion.div
      layoutId={chip.id}
      transition={{ ...spring, delay }}
      initial={false}
      animate={{ rotate: 0 }}
      className={cn(
        'flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md px-2 transition-[background-color,border-color,color,box-shadow] duration-300',
        landed ? cleanClass(col, chip) : messyClass(col),
      )}
    >
      {landed ? (
        col === 3 && (
          <span className={cn('size-1.5 shrink-0 rounded-full', chip.tone === 'bad' ? 'bg-bad' : 'bg-lime')} aria-hidden />
        )
      ) : (
        <Icon className="size-3 shrink-0" aria-hidden />
      )}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={landed ? 'clean' : 'messy'}
          layout="position"
          initial={{ opacity: 0, filter: 'blur(4px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: 0.3 }}
          className="truncate"
        >
          {landed ? chip.clean : chip.messy}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  )
}
