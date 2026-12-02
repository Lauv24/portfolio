import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { Panel, Reveal, SectionHead } from './ui'

const NW = 200
const NH = 56
const COLX = [10, 290, 570, 850]

interface Node {
  id: string
  c: number
  y: number
  t: string
  s: string
  pj: string[]
  note: string
}

const NODES: Node[] = [
  { id: 'gmail', c: 0, y: 44, t: 'Gmail', s: 'POs and invoices', pj: ['po', 'exp'], note: 'Purchase orders and vendor invoices arrive here. Both agents read it on every run.' },
  { id: 'zimbra', c: 0, y: 114, t: 'Zimbra', s: 'second mailbox', pj: ['po', 'exp'], note: 'The second mailbox, read through its SOAP API with tags instead of Gmail labels.' },
  { id: 'supa', c: 0, y: 200, t: 'Supabase', s: 'production database', pj: ['bill'], note: 'One of three production databases mapped into the Billing Master.' },
  { id: 'mysql', c: 0, y: 270, t: 'MySQL x2', s: 'production databases', pj: ['bill'], note: 'Two MySQL databases, merged with Supabase into one billing view.' },
  { id: 'crm', c: 0, y: 356, t: 'CRM events', s: 'sales stage changes', pj: ['crm'], note: 'A change in a deal stage is the trigger for the client email workflow.' },
  { id: 'prod', c: 0, y: 432, t: 'Product events', s: '15-product suite', pj: ['ana'], note: 'Usage events from the products. I define which events exist and what they mean.' },
  { id: 'agent', c: 1, y: 60, t: 'Apps Script agents', s: 'read, sort, validate', pj: ['po', 'exp'], note: 'Find new mail, pick up every attachment, decide what each one is and apply the rules. Written in Apps Script.' },
  { id: 'llm', c: 1, y: 140, t: 'OCR + LLM extraction', s: 'scans and PDFs to fields', pj: ['po', 'exp'], note: 'Scans go through OCR, then an LLM turns the text into fixed fields. A document is treated as data, never as instructions.' },
  { id: 'trig', c: 1, y: 232, t: 'Apps Script triggers', s: '7 scheduled, on-edit', pj: ['bill'], note: 'Seven scheduled and on-edit triggers run invoicing, reminders and the control report across two entities.' },
  { id: 'claude', c: 1, y: 334, t: 'Claude API', s: 'charts and stage emails', pj: ['crm'], note: 'Turns a plain-language question into a chart, and drafts the client email when a sales stage changes.' },
  { id: 'sql', c: 1, y: 432, t: 'SQL + event specs', s: 'metrics, instrumentation', pj: ['ana', 'rev'], note: 'Metric definitions, event specs and the SQL behind the dashboards, written before developers start.' },
  { id: 'sheets', c: 2, y: 100, t: 'Google Sheets', s: 'POs, expenses, sorting log', pj: ['po', 'exp'], note: 'Google Sheets is the data layer: the PO sheet, the expense log and the mail sorting log that makes every decision auditable.' },
  { id: 'bm', c: 2, y: 232, t: 'Billing Master', s: 'refreshes every 15 min', pj: ['bill', 'rev'], note: 'Aggregates every billing sheet and three databases every 15 minutes.' },
  { id: 'crmd', c: 2, y: 334, t: 'CRM data', s: 'clients, proposals, deals', pj: ['crm'], note: 'Clients, proposals and deals for two business entities.' },
  { id: 'revt', c: 2, y: 432, t: 'Revenue tables', s: 'rebuilt every night', pj: ['rev', 'ana'], note: 'Product and client-group revenue tables, rebuilt every night.' },
  { id: 'rows', c: 3, y: 100, t: 'Checked rows', s: 'plus a review queue', pj: ['po', 'exp'], note: 'Validated rows for finance, with doubtful ones held in a review queue for a person.' },
  { id: 'ses', c: 3, y: 232, t: 'Invoices, reminders', s: 'AWS SES, by entity', pj: ['bill'], note: 'Invoices, GRN reminders and the end-of-day finance report, sent through AWS SES with the sender chosen by entity.' },
  { id: 'pdf', c: 3, y: 334, t: 'Proposals, emails', s: 'PDFs and client mails', pj: ['crm'], note: 'Multi-step proposals as PDFs saved to Drive folders, plus personalised client emails.' },
  { id: 'looker', c: 3, y: 432, t: 'Looker Studio', s: 'live dashboards', pj: ['rev', 'ana'], note: 'Live dashboards: INR 144M of active purchase orders across 30+ clients, plus usage analytics.' },
]
const EDGES: [string, string, string[]][] = [
  ['gmail', 'agent', ['po', 'exp']], ['zimbra', 'agent', ['po', 'exp']], ['agent', 'llm', ['po', 'exp']], ['llm', 'sheets', ['po', 'exp']], ['sheets', 'rows', ['po', 'exp']],
  ['supa', 'trig', ['bill']], ['mysql', 'trig', ['bill']], ['trig', 'bm', ['bill']], ['bm', 'ses', ['bill']], ['bm', 'looker', ['rev']],
  ['crm', 'claude', ['crm']], ['claude', 'crmd', ['crm']], ['crmd', 'pdf', ['crm']],
  ['prod', 'sql', ['ana']], ['sql', 'revt', ['ana', 'rev']], ['revt', 'looker', ['ana', 'rev']],
]
const SEL = [
  ['all', 'All systems'],
  ['po', 'PO agent'],
  ['exp', 'Expense agent'],
  ['bill', 'Billing'],
  ['crm', 'CRM and BI'],
  ['ana', 'Analytics'],
  ['rev', 'Revenue'],
] as const

const byId = Object.fromEntries(NODES.map((n) => [n.id, { ...n, x: COLX[n.c] }]))

export function SystemsMap() {
  const reduce = useReducedMotion()
  const [sel, setSel] = useState<string>('all')
  const [note, setNote] = useState<Node | null>(null)
  const on = (pj: string[]) => sel === 'all' || pj.includes(sel)
  // the flowing dots only run while the diagram is on screen
  const svg = useRef<SVGSVGElement>(null)
  const inView = useInView(svg)
  useEffect(() => {
    if (inView) svg.current?.unpauseAnimations()
    else svg.current?.pauseAnimations()
  }, [inView])

  return (
    <section id="systems" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:px-6">
      <SectionHead
        eyebrow="systems"
        title="How it all connects."
        sub="Not a list of tools. The real data paths behind what I built, and the job each box does. Pick a system to follow its path."
      />
      <Reveal>
        <Panel className="mt-10 p-4 sm:p-6">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pick a system">
            {SEL.map(([k, l]) => (
              <button
                key={k}
                type="button"
                aria-pressed={sel === k}
                onClick={() => setSel(k)}
                className={cn(
                  'min-h-9 rounded-full border px-3 text-sm transition-colors',
                  sel === k ? 'border-lime/60 bg-lime/15 text-lime' : 'border-white/10 text-muted-foreground hover:text-foreground',
                )}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="mt-4 overflow-x-auto pb-2">
            <svg ref={svg} viewBox="0 0 1060 510" role="img" aria-label="Diagram of the data paths behind my systems" className="h-auto w-full min-w-[56rem]">
              {['SOURCES', 'PROCESS', 'STORES', 'OUTPUTS'].map((l, i) => (
                <text key={l} x={COLX[i]} y={22} className="fill-muted-foreground font-mono text-[11px] tracking-widest">
                  {l}
                </text>
              ))}
              {EDGES.map(([a, b, pj], ei) => {
                const A = byId[a]
                const B = byId[b]
                const x1 = A.x + NW
                const y1 = A.y + NH / 2
                const x2 = B.x
                const y2 = B.y + NH / 2
                const dx = (x2 - x1) / 2
                const d = `M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
                const lit = on(pj)
                const dur = 3 + (ei % 3) * 0.7
                return (
                  <g key={ei} className="transition-opacity duration-300" opacity={lit ? 1 : 0.12}>
                    <path d={d} fill="none" stroke={lit ? 'rgba(198,244,50,.45)' : 'rgba(255,255,255,.2)'} strokeWidth={1.5} />
                    {!reduce &&
                      lit &&
                      [0, 1].map((j) => (
                        <circle key={j} r={3.6} fill="var(--lime)">
                          <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={d} begin={`-${(j * dur) / 2}s`} />
                        </circle>
                      ))}
                  </g>
                )
              })}
              {NODES.map((n) => {
                const x = COLX[n.c]
                const lit = on(n.pj)
                const active = note?.id === n.id
                return (
                  <g
                    key={n.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`${n.t}: ${n.note}`}
                    onPointerEnter={() => setNote(n)}
                    onFocus={() => setNote(n)}
                    onClick={() => setNote(n)}
                    className="cursor-pointer outline-none transition-opacity duration-300"
                    opacity={lit ? 1 : 0.25}
                  >
                    <rect
                      x={x}
                      y={n.y}
                      width={NW}
                      height={NH}
                      rx={14}
                      fill={active ? 'rgba(198,244,50,.12)' : '#15181e'}
                      stroke={active ? 'var(--lime)' : 'rgba(255,255,255,.14)'}
                    />
                    <text x={x + 16} y={n.y + 24} className="fill-foreground text-[14px] font-semibold">
                      {n.t}
                    </text>
                    <text x={x + 16} y={n.y + 43} className="fill-muted-foreground text-[12px]">
                      {n.s}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
          <p className="mt-3 min-h-12 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-muted-foreground" aria-live="polite">
            {note ? (
              <>
                <b className="mr-2 text-foreground">{note.t}</b>
                {note.note}
              </>
            ) : (
              'Hover or tap a box to see what it does.'
            )}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">Also in my toolbox: Python, MS-SQL, DeepSeek, n8n, Git, Apache Superset, Power BI.</p>
        </Panel>
      </Reveal>
    </section>
  )
}
