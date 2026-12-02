// Made-up tables for the Report Studio demo. Seeded, so every visitor sees the same numbers.
import type { ChartType } from './MiniChart'

export function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

export const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
export const REGIONS = ['North', 'South', 'West']

type Row = Record<string, string | number>

const r = rng(777)
const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
function pickW<T>(a: T[], w: number[]) {
  let x = r() * w.reduce((s, v) => s + v, 0)
  let i = 0
  while (x > w[i] && i < a.length - 1) {
    x -= w[i]
    i++
  }
  return a[i]
}

const TK: Row[] = []
const IV: Row[] = []
for (let i = 0; i < 170; i++)
  TK.push({
    month: pick(MONTHS),
    category: pickW(['Electrical', 'Plumbing', 'HVAC', 'Housekeeping', 'Security'], [30, 18, 24, 20, 8]),
    status: pickW(['Closed', 'Open', 'Overdue'], [62, 26, 12]),
    region: pick(REGIONS),
    hours: Math.round((1 + r() * 7) * 10) / 10,
    cost: Math.round(500 + r() * 4500),
    n: 1,
  })
for (let i = 0; i < 130; i++)
  IV.push({
    month: pick(MONTHS),
    client: pickW(['Client A', 'Client B', 'Client C', 'Client D', 'Client E'], [34, 26, 18, 14, 8]),
    entity: pick(['Entity A', 'Entity B']),
    status: pickW(['Paid', 'Sent', 'Overdue'], [60, 28, 12]),
    region: pick(REGIONS),
    amount: Math.round(20000 + r() * 180000),
    days: Math.round(5 + r() * 50),
    n: 1,
  })

export type Pair = readonly [string, string]

export const DS: Record<string, { label: string; rows: Row[]; dims: Pair[]; meas: Pair[] }> = {
  tickets: {
    label: 'Helpdesk tickets',
    rows: TK,
    dims: [['category', 'Category'], ['month', 'Month'], ['status', 'Status'], ['region', 'Region']],
    meas: [['n', 'Tickets'], ['hours', 'Hours'], ['cost', 'Cost (INR)']],
  },
  invoices: {
    label: 'Invoices',
    rows: IV,
    dims: [['client', 'Client'], ['month', 'Month'], ['status', 'Status'], ['entity', 'Entity'], ['region', 'Region']],
    meas: [['amount', 'Amount (INR)'], ['days', 'Days to pay'], ['n', 'Invoices']],
  },
}

export const AGGS: Pair[] = [['sum', 'Sum'], ['avg', 'Average'], ['count', 'Count'], ['min', 'Min'], ['max', 'Max']]
export const TYPES: Pair[] = [['bars', 'Bar'], ['line', 'Line'], ['donut', 'Donut']]
export const TOPS: Pair[] = [['0', 'Show all'], ['3', 'Top 3'], ['5', 'Top 5']]

export interface Cfg {
  ds: string
  dim: string
  meas: string
  agg: string
  type: ChartType
  top: string
}

export const nm = (list: Pair[], k: string) => list.find((x) => x[0] === k)?.[1] ?? k

export function aggOf(vals: number[], a: string) {
  if (!vals.length) return 0
  if (a === 'count') return vals.length
  if (a === 'min') return Math.min(...vals)
  if (a === 'max') return Math.max(...vals)
  const s = vals.reduce((x, y) => x + y, 0)
  return a === 'avg' ? s / vals.length : s
}

export function groupBy(c: Cfg, region = 'All') {
  const rows = DS[c.ds].rows.filter((row) => region === 'All' || row.region === region)
  const g = new Map<string, number[]>()
  rows.forEach((row) => {
    const k = String(row[c.dim])
    if (!g.has(k)) g.set(k, [])
    g.get(k)!.push(Number(row[c.meas]))
  })
  let out = [...g].map(([k, v]) => ({ k, v: aggOf(v, c.agg) }))
  if (c.dim === 'month') out.sort((a, b) => MONTHS.indexOf(a.k) - MONTHS.indexOf(b.k))
  else out.sort((a, b) => b.v - a.v)
  const t = +c.top
  if (t) out = [...out].sort((a, b) => b.v - a.v).slice(0, t)
  if (c.type === 'donut' && out.length > 5) {
    out.sort((a, b) => b.v - a.v)
    const rest = out.slice(4).reduce((s, x) => s + x.v, 0)
    out = [...out.slice(0, 4), { k: 'Other', v: rest }]
  }
  return { rows, groups: out }
}

export const titleOf = (c: Cfg) => {
  const d = DS[c.ds]
  return `${nm(AGGS, c.agg)} of ${nm(d.meas, c.meas).toLowerCase()} by ${nm(d.dims, c.dim).toLowerCase()}`
}
