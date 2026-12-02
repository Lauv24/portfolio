import { AnimatePresence, motion } from 'motion/react'
import { LayoutDashboard, Pin, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { MiniChart, nf, type ChartType } from './MiniChart'
import { AGGS, aggOf, DS, groupBy, nm, REGIONS, titleOf, TOPS, TYPES, type Cfg } from './studio-data'
import { Chip, Panel, PanelHead, Seg, SelectField, useSeen } from './ui'

type View = 'chart' | 'pivot' | 'summary' | 'kpi'
const VIEWS = [
  ['chart', 'Chart'],
  ['pivot', 'Pivot'],
  ['summary', 'Summary'],
  ['kpi', 'KPI'],
] as const

function ChartOf({ c, region = 'All' }: { c: Cfg; region?: string }) {
  const g = groupBy(c, region).groups
  if (!g.length) return <Empty>No rows match this filter.</Empty>
  if (c.type === 'donut' && c.agg !== 'sum' && c.agg !== 'count')
    return <Empty>A donut shows shares, so it needs Sum or Count. Pick one of those, or another chart type.</Empty>
  return (
    <MiniChart
      type={c.type}
      labels={g.map((x) => x.k)}
      vals={g.map((x) => Math.round(x.v * 10) / 10)}
      title={titleOf(c)}
    />
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="grid min-h-40 place-items-center px-6 text-center text-sm text-muted-foreground">{children}</p>
}

const cell = 'px-3 py-2 text-right tabular first:text-left'

export function ReportStudio() {
  const [cfg, setCfg] = useState<Cfg>({ ds: 'tickets', dim: 'category', meas: 'n', agg: 'sum', type: 'bars', top: '0' })
  const [view, setView] = useState<View>('chart')
  const [pins, setPins] = useState<(Cfg & { id: number })[]>([
    { id: 1, ds: 'tickets', dim: 'category', meas: 'n', agg: 'sum', type: 'bars', top: '0' },
    { id: 2, ds: 'tickets', dim: 'month', meas: 'hours', agg: 'sum', type: 'line', top: '0' },
  ])
  const [region, setRegion] = useState('All')
  const nextId = useRef(3)
  const auto = useRef<number | undefined>(undefined)
  const [ref, seen] = useSeen<HTMLDivElement>(0.35)

  // a short self-tour through the four views, stopped by any click
  useEffect(() => {
    if (!seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seq: View[] = ['pivot', 'summary', 'kpi', 'chart']
    let i = 0
    auto.current = window.setInterval(() => {
      setView(seq[i++])
      if (i >= seq.length) window.clearInterval(auto.current)
    }, 2200)
    return () => window.clearInterval(auto.current)
  }, [seen])
  const stopAuto = () => window.clearInterval(auto.current)

  const set = (k: keyof Cfg, v: string) => {
    stopAuto()
    setCfg((c) => {
      if (k === 'ds') {
        const d = DS[v]
        return { ...c, ds: v, dim: d.dims[0][0], meas: d.meas[0][0] }
      }
      return { ...c, [k]: v } as Cfg
    })
  }

  const d = DS[cfg.ds]
  const g = groupBy(cfg)

  let body: React.ReactNode
  if (view === 'chart') {
    body = (
      <>
        <h4 className="mb-2 font-display text-base font-semibold">{titleOf(cfg)}</h4>
        <ChartOf c={cfg} />
      </>
    )
  } else if (view === 'pivot') {
    const cd = cfg.dim === 'status' ? 'region' : 'status'
    const cols = [...new Set(g.rows.map((r) => String(r[cd])))].sort()
    body = (
      <>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b border-white/10">
                <th className={cell}>{nm(d.dims, cfg.dim)}</th>
                {cols.map((c) => (
                  <th key={c} className={cell}>
                    {c}
                  </th>
                ))}
                <th className={cell}>Total</th>
              </tr>
            </thead>
            <tbody>
              {g.groups.map(({ k }) => {
                const rs = g.rows.filter((r) => String(r[cfg.dim]) === k)
                const val = (list: typeof rs) => nf(aggOf(list.map((r) => Number(r[cfg.meas])), cfg.agg))
                return (
                  <tr key={k} className="border-b border-white/5">
                    <td className={cell}>{k}</td>
                    {cols.map((c) => (
                      <td key={c} className={cell}>
                        {val(rs.filter((r) => String(r[cd]) === c))}
                      </td>
                    ))}
                    <td className={cell + ' font-semibold text-lime'}>{val(rs)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {titleOf(cfg)}, split by {cd}.
        </p>
      </>
    )
  } else if (view === 'summary') {
    const all = g.rows.map((r) => Number(r[cfg.meas]))
    const rows: [string, number][] = [
      ['Records', all.length],
      ['Total', aggOf(all, 'sum')],
      ['Average', aggOf(all, 'avg')],
      ['Min', aggOf(all, 'min')],
      ['Max', aggOf(all, 'max')],
    ]
    body = (
      <table className="w-full text-sm">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b border-white/10">
            <th className={cell}>{nm(d.meas, cfg.meas)}</th>
            <th className={cell}>Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-white/5">
              <td className={cell}>{k}</td>
              <td className={cell}>{nf(v)}</td>
            </tr>
          ))}
          <tr className="font-semibold text-lime">
            <td className={cell}>Groups by {nm(d.dims, cfg.dim).toLowerCase()}</td>
            <td className={cell}>{g.groups.length}</td>
          </tr>
        </tbody>
      </table>
    )
  } else {
    const allv = g.rows.map((r) => Number(r[cfg.meas]))
    const top = [...g.groups].sort((a, b) => b.v - a.v)[0]
    const sumAll = g.groups.reduce((s, x) => s + x.v, 0)
    const kpis = [
      [nf(aggOf(allv, cfg.agg)), `${nm(AGGS, cfg.agg)} of ${nm(d.meas, cfg.meas).toLowerCase()}`],
      [top ? top.k : '-', `top ${nm(d.dims, cfg.dim).toLowerCase()}`],
      [top && sumAll && (cfg.agg === 'sum' || cfg.agg === 'count') ? Math.round((top.v / sumAll) * 100) + '%' : '-', 'share of the top group'],
    ]
    body = (
      <div className="grid gap-3 sm:grid-cols-3">
        {kpis.map(([v, l], k) => (
          <motion.div
            key={l}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: k * 0.08 }}
            className="rounded-xl border border-white/10 bg-black/30 p-4"
          >
            <b className="block font-display text-3xl font-semibold text-lime">{v}</b>
            <span className="text-xs text-muted-foreground">{l}</span>
          </motion.div>
        ))}
      </div>
    )
  }

  return (
    <Panel ref={ref} className="mt-8 p-5 sm:p-6">
      <PanelHead icon={<LayoutDashboard />} title="Report Studio">
        <Chip>sample tables, made-up data</Chip>
      </PanelHead>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Choose a table, what to group by and what to measure. Flip between chart, pivot, summary and KPI. Pin it to the dashboard
        below and the shared filter drives every tile.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[15rem_1fr]">
        <div className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <SelectField label="Data source" value={cfg.ds} onChange={(v) => set('ds', v)} options={Object.entries(DS).map(([k, x]) => [k, x.label] as const)} />
          <SelectField label="Group by (X-axis)" value={cfg.dim} onChange={(v) => set('dim', v)} options={d.dims} />
          <SelectField label="Measure (Y-axis)" value={cfg.meas} onChange={(v) => set('meas', v)} options={d.meas} />
          <SelectField label="Aggregation" value={cfg.agg} onChange={(v) => set('agg', v)} options={AGGS} />
          <SelectField label="Chart type" value={cfg.type} onChange={(v) => set('type', v as ChartType)} options={TYPES} />
          <SelectField label="Top N" value={cfg.top} onChange={(v) => set('top', v)} options={TOPS} />
          <button
            type="button"
            onClick={() => {
              stopAuto()
              setPins((p) => [...p, { ...cfg, id: nextId.current++ }].slice(-4))
            }}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-lime px-3 text-sm font-semibold text-background active:scale-95 sm:col-span-3 lg:col-span-1"
          >
            <Pin className="size-4" aria-hidden /> Add to dashboard
          </button>
        </div>
        <div className="min-w-0 rounded-xl border border-white/10 bg-black/30 p-4 lg:min-h-[23rem]">
          <Seg
            id="rs-view"
            label="View"
            options={VIEWS}
            value={view}
            onChange={(v) => {
              stopAuto()
              setView(v)
            }}
          />
          <AnimatePresence mode="wait">
            <motion.div key={view + JSON.stringify(cfg)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-4">
              {body}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <b className="font-display">Dashboard</b>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Region filter
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-9 rounded-lg border border-white/10 bg-black/40 px-2 text-sm text-foreground"
          >
            <option value="All" className="bg-panel">
              All regions
            </option>
            {REGIONS.map((r) => (
              <option key={r} value={r} className="bg-panel">
                {r}
              </option>
            ))}
          </select>
        </label>
      </div>
      <motion.div layout className="mt-3 grid gap-3 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {pins.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative rounded-xl border border-white/10 bg-black/25 p-3"
            >
              <h5 className="pr-8 text-sm font-semibold">{titleOf(p)}</h5>
              <button
                type="button"
                aria-label={`Remove tile: ${titleOf(p)}`}
                onClick={() => setPins((all) => all.filter((x) => x.id !== p.id))}
                className="absolute top-2 right-2 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-white/10 hover:text-foreground"
              >
                <X className="size-4" />
              </button>
              <ChartOf c={p} region={region} />
            </motion.div>
          ))}
        </AnimatePresence>
        {!pins.length && <Empty>Nothing pinned yet. Build a chart above and press Add to dashboard.</Empty>}
      </motion.div>
      <p className="mt-3 text-xs text-muted-foreground">Sample data. The real studio reads live datasources, SQL queries and uploaded files.</p>
    </Panel>
  )
}
