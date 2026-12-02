import { AnimatePresence, motion } from 'motion/react'
import { BarChart3, Check } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { MiniChart, type ChartType } from './MiniChart'
import { Chip, Panel, PanelHead, Seg, useSeen } from './ui'

const EVS: {
  id: string
  short: string
  metric: string
  formula: string
  payload: Record<string, string>
  type: ChartType
  labels: string[]
  vals: number[]
  x: string
  y: string
  dims: string
}[] = [
  { id: 'report_exported', short: 'exports', metric: 'Report exports per active user, weekly', formula: 'count(report_exported) / count_distinct(user_id), grouped by week',
    payload: { event: 'report_exported', user_id: 'u_104', product: 'billing', format: 'pdf', ts: '2026-11-02T09:14:00Z' },
    type: 'line', labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'], vals: [1.2, 1.4, 1.3, 1.9, 2.2, 2.1, 2.6, 2.9, 3.1, 3.4], x: 'week', y: 'exports per user', dims: 'product, format' },
  { id: 'dashboard_viewed', short: 'views', metric: 'Daily active viewers', formula: 'count_distinct(user_id) where event = dashboard_viewed, grouped by day',
    payload: { event: 'dashboard_viewed', user_id: 'u_221', dashboard: 'revenue', source: 'menu', ts: '2026-11-03T11:02:00Z' },
    type: 'bars', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], vals: [64, 71, 69, 78, 60, 18, 12], x: 'day', y: 'unique viewers', dims: 'dashboard, source' },
  { id: 'filter_applied', short: 'filters', metric: 'Share of filter usage by type', formula: 'count(filter_applied) grouped by filter_type, as % of total',
    payload: { event: 'filter_applied', user_id: 'u_078', filter_type: 'date_range', screen: 'invoices', ts: '2026-11-03T12:40:00Z' },
    type: 'donut', labels: ['Date range', 'Client', 'Status', 'Other'], vals: [46, 27, 19, 8], x: 'filter type', y: 'share of events', dims: 'screen' },
  { id: 'invoice_created', short: 'funnel', metric: 'Invoice to payment funnel', formula: 'distinct invoice_id at each step, as a share of invoice_created',
    payload: { event: 'invoice_created', user_id: 'u_310', invoice_id: 'INV-8841', entity: 'A', ts: '2026-11-04T08:20:00Z' },
    type: 'funnel', labels: ['Created', 'Sent', 'Viewed', 'Paid'], vals: [100, 92, 71, 48], x: 'step', y: 'invoices', dims: 'entity' },
  { id: 'user_login', short: 'retention', metric: 'Weekly retention by signup cohort', formula: 'users active in week N / users in the cohort, for N = 1 to 6',
    payload: { event: 'user_login', user_id: 'u_015', method: 'sso', ts: '2026-11-04T07:55:00Z' },
    type: 'bars', labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'], vals: [100, 74, 61, 55, 52, 50], x: 'weeks since signup', y: '% still active', dims: 'cohort' },
]

const MODES = [
  ['wire', 'Wireframe'],
  ['built', 'Built'],
] as const

export function EventToChart() {
  const [i, setI] = useState(0)
  const [mode, setMode] = useState<'wire' | 'built'>('wire')
  const [ref, seen] = useSeen<HTMLDivElement>(0.4)
  const e = EVS[i]

  // the first time you reach it, the wireframe turns into the built chart by itself
  useEffect(() => {
    if (!seen) return
    const t = window.setTimeout(() => setMode('built'), 1600)
    return () => window.clearTimeout(t)
  }, [seen])

  const steps = ['Event defined', 'Properties listed', 'Formula written', 'Chart specified', mode === 'built' ? 'Built and in UAT' : 'Ready for handoff']

  return (
    <Panel ref={ref} className="mt-8 p-5 sm:p-6">
      <PanelHead icon={<BarChart3 />} title="Event to chart">
        <Chip>made-up product, sample data</Chip>
      </PanelHead>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        This is how I hand work to developers: pick an event, read the spec I would write, then flip the tile from wireframe to
        built.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Events">
            {EVS.map((ev, k) => (
              <button
                key={ev.id}
                type="button"
                role="tab"
                aria-selected={k === i}
                onClick={() => setI(k)}
                className={cn(
                  'flex min-h-10 flex-col items-start rounded-lg border px-3 py-1.5 text-left transition-colors',
                  k === i ? 'border-lime/60 bg-lime/10' : 'border-white/10 hover:border-white/25',
                )}
              >
                <span className="font-mono text-xs">{ev.id}</span>
                <small className="text-[11px] text-muted-foreground">{ev.short}</small>
              </button>
            ))}
          </div>
          <dl className="mt-4 divide-y divide-white/5 rounded-xl border border-white/10 bg-black/30 font-mono text-[12.5px]">
            {[
              ['EVENT', e.id],
              ['METRIC', e.metric],
              ['FORMULA', e.formula],
              ['PAYLOAD', JSON.stringify(e.payload)],
              ['CHART', `${e.type}, x: ${e.x}, y: ${e.y}, split by ${e.dims}`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 px-3 py-2.5">
                <dt className="text-[11px] text-lime/80">{k}</dt>
                <dd className="min-w-0 break-words text-foreground/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex min-w-0 flex-col rounded-xl border border-white/10 bg-black/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <b className="text-sm">{e.metric}</b>
            <Seg id="ex-mode" label="Tile state" options={MODES} value={mode} onChange={setMode} />
          </div>
          <div className="relative mt-3 grid min-h-[230px] flex-1 place-items-center">
            <AnimatePresence mode="wait" initial={false}>
              {mode === 'wire' ? (
                <motion.div
                  key={'w' + i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid w-full gap-2 font-mono text-xs text-muted-foreground"
                >
                  <div className="grid h-32 place-items-center rounded-lg border border-dashed border-white/20">chart: {e.type}</div>
                  <div className="flex justify-between">
                    <span>x: {e.x}</span>
                    <span>y: {e.y}</span>
                  </div>
                  <div className="rounded-lg border border-dashed border-white/15 p-2">calc: {e.formula}</div>
                </motion.div>
              ) : (
                <motion.div key={'b' + i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
                  <MiniChart type={e.type} labels={e.labels} vals={e.vals} title={e.metric} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {steps.map((s, k) => {
              const done = k < 4 || mode === 'built'
              return (
                <li key={s} className={cn('flex items-center gap-1', done ? 'text-ok' : 'text-muted-foreground')}>
                  {done && <Check className="size-3.5" aria-hidden />}
                  {s}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </Panel>
  )
}
