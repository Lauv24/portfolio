import { motion } from 'motion/react'
import { ArrowUpRight, CircleAlert, FlaskConical, Hammer, ShieldCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

import { Chip, ease } from './ui'

export type Pillar = 'measure' | 'automate' | 'build' | 'detect'

interface Case {
  id: string
  cat: Pillar
  tag: string
  title: string
  line: string
  stats: [string, string][]
  problem: string
  built: string[]
  tested?: string[]
  fixed?: string[]
  gaps?: string[]
  stack: string[]
}

const PROJ: Case[] = [
  { id: 'po', cat: 'automate', tag: 'AI agent', title: 'PO Intake Agent',
    line: 'Reads purchase orders from two mailboxes and writes checked rows, so nobody re-types them.',
    stats: [['2', 'mailboxes: Gmail and Zimbra'], ['8', 'mails in one batch, none lost'], ['2', 'business entities']],
    problem: 'Purchase orders arrive in two mailboxes as clean PDFs, phone photos and scans. Someone had to open each one, read it and type it into the PO sheet.',
    built: ['Reads Gmail and Zimbra, picks up every attachment and sorts it by what it says, not by the subject line.', 'OCR for scans, then an LLM extracts vendor, PO number, dates and value into a fixed structure.', 'Rules check for duplicates and set the financial year, including a client rule that splits a PO across two years.', 'Writes the row to the right entity sheet and labels the mail, so nothing is processed twice.'],
    tested: ['Mail with no "PO" anywhere in the subject or body.', 'Eight mails in one batch, finished across runs with none lost.', 'Scanned POs, duplicate resends and a file with a hidden instruction.', 'Both Gmail and Zimbra.'],
    fixed: ['It only found mail that used PO wording. I switched it to read every attachment and decide from the content.', 'It typed serial numbers under a formula column and broke the sheet with #REF! errors. It now detects the formula and leaves the column alone. I backed up and cleared the 35 broken cells.'],
    gaps: ['An amended PO with the same number is skipped as a duplicate and the new value is not flagged.', 'A file that cannot be opened is skipped without an alert.', 'Image-only POs and password-protected PDFs are not tested yet.'],
    stack: ['Apps Script', 'Drive OCR', 'LLM extraction', 'Gmail', 'Zimbra'] },
  { id: 'exp', cat: 'automate', tag: 'AI agent', title: 'Expense Invoice Agent',
    line: 'Sorts a shared inbox into invoices, new vendors and noise, and logs every decision.',
    stats: [['17', 'PDFs in one mixed batch'], ['2', 'mailboxes'], ['1', 'audit log of every decision']],
    problem: 'Vendor invoices land in a shared inbox, mixed with offers, newsletters and mail that only looks like an invoice.',
    built: ['A sorter reads each mail and its attachments and decides: invoice from a known vendor, invoice from a new vendor, or not an invoice.', 'Every decision goes to a Mail Sorting Log, so a person can audit it.', 'Invoices become rows in an expense log with a status such as Needs Review.', 'Runs on a timer, on Gmail and on Zimbra.'],
    tested: ['A 17-PDF mixed batch sent as one mail.', 'A mail with no invoice wording anywhere.', 'The approval flow, with no writes to the accounting system.', 'Both Gmail and Zimbra.'],
    fixed: ['Self-sent test mail never reached the sorter, because it ignores the Sent folder by design. I rebuilt the tests around real inbound paths.'],
    gaps: ['Credit notes are not tested.', 'A first-time invoice from an unknown outside sender on Gmail is not tested.'],
    stack: ['Apps Script', 'Gmail', 'Zimbra', 'LLM extraction'] },
  { id: 'bill', cat: 'automate', tag: 'Automation', title: 'Billing Automation',
    line: 'Invoicing, expired-PO recovery and reminders that run on triggers instead of memory.',
    stats: [['7', 'scheduled and on-edit triggers'], ['2', 'entities, 2 spreadsheets'], ['15 min', 'Billing Master refresh']],
    problem: 'Invoices were raised by hand from POs, expired POs went unnoticed, and reminders depended on someone remembering.',
    built: ['Monthly invoicing across two business entities and two spreadsheets. Ledger writes are de-duplicated, so a rerun cannot bill twice.', 'Expired-PO recovery: one consolidated reminder per client instead of one per PO.', 'Cost-confirmation workflows before invoicing.', 'GRN, supporting-document and booking-confirmation reminders, with escalation to the salesperson.', 'Stage timestamps for turnaround tracking and an end-of-day finance-control report.', 'Mail goes through AWS SES, with the sender chosen by entity.', 'Three production databases (Supabase and two MySQL) feed a Billing Master that refreshes every 15 minutes.'],
    stack: ['Apps Script', 'AWS SES', 'Supabase', 'MySQL', 'Looker Studio'] },
  { id: 'studio', cat: 'build', tag: 'BI platform', title: 'Report Studio',
    line: 'A self-service report builder: pick a table, build charts, pivots and KPI cards, pin them to shared dashboards.',
    stats: [['4', 'views: chart, pivot, summary, KPI'], ['3', 'ways in: table, join, SQL'], ['1', 'shared filter bar per dashboard']],
    problem: 'Every report request went through an analyst. People who knew their data could not look at it themselves, and each new chart was a ticket.',
    built: ['A spreadsheet-style studio with File, Edit, View, Insert, Data and Field menus, so it feels familiar from the first click.', 'Start from a table, a join of tables, a SQL query or an uploaded CSV or XLSX. Connected datasources and their modules sit in a browsable sidebar, with saved reports and dashboards alongside.', 'Chart, pivot, summary and KPI views on the same data. Pick a dimension and measure, then SUM, AVG, COUNT, MIN or MAX, with Top N, sorting, a limit, filters and drill-down.', 'Save a chart as a template, or pin it to a dashboard. Dashboards carry shared filters such as date range, text and status, a chart or data toggle on each tile, and an editable layout.', 'Refresh data and Edit query from the Data menu, plus light and dark themes.'],
    tested: ['SQL reports and their edge cases, kept as QA reports in the studio.', 'Dashboard filters, using dedicated test dashboards.'],
    stack: ['MySQL datasources', 'SQL', 'CSV and XLSX upload'] },
  { id: 'crm', cat: 'build', tag: 'CRM', title: 'CRM and Agentic Workflow',
    line: 'A CRM built from zero for two entities, with proposals, PDFs and a client-email workflow on the Claude API.',
    stats: [['2', 'business entities served'], ['4', 'steps in the proposal engine'], ['1', 'agentic email workflow']],
    problem: 'Sales, proposals and client records lived in separate sheets and inboxes, and every proposal was assembled by hand.',
    built: ['A production CRM built from zero for two business entities: Apps Script REST API, a multi-step proposal engine, PDF generation and Drive folder automation.', 'A BI layer with a data grid and chart, pivot and KPI builders.', 'AI Analysis: ask a question in plain language and get a chart.', 'An agentic workflow on the Claude API that notices a sales-stage change and sends a personalised client email.'],
    stack: ['Apps Script', 'REST API', 'Claude API', 'Chart.js'] },
  { id: 'ana', cat: 'measure', tag: 'Analytics', title: 'Analytics Layer',
    line: 'The metrics, events and chart specs behind a 15-product SaaS suite.',
    stats: [['14+', 'dashboards specified'], ['9', 'built to production'], ['200+', 'hours of build load']],
    problem: 'A 15-product suite needed usage analytics, but nobody had defined what to measure.',
    built: ['For each product I identify the metrics and events from scratch.', 'I write the instrumentation logic and wireframe every chart and calculation before developer handoff.', 'Nine operational dashboards built through development, UAT and production, the largest individual build load on a 5-analyst team.', 'One delivery-tracking dashboard shows live status across every concurrent workstream.'],
    stack: ['Looker Studio', 'SQL', 'Event taxonomy', 'Wireframing'] },
  { id: 'rev', cat: 'measure', tag: 'Analytics', title: 'Revenue Dashboards',
    line: 'One live view of active purchase orders by product and client group.',
    stats: [['INR 144M', 'active POs tracked'], ['30+', 'active clients'], ['nightly', 'revenue table rebuild']],
    problem: 'Revenue by product and client group needed a single live view across 30+ active clients.',
    built: ['Looker Studio dashboards tracking INR 144M in active purchase orders.', 'A nightly rebuild of the product and client-group revenue tables that feed them.'],
    stack: ['Looker Studio', 'SQL', 'Google Sheets'] },
  { id: 'npci', cat: 'detect', tag: 'Fraud analytics', title: 'Fraud Analytics at NPCI',
    line: 'Behavioural features and dashboards for UPI, RuPay and IMPS fraud detection.',
    stats: [['1.5-2M', 'transactions a day'], ['3', 'enterprise dashboards'], ['40%', 'less manual reporting']],
    problem: 'Fraud detection on 1.5 to 2 million daily transactions is a trade-off: catch more fraud and you flag more genuine customers.',
    built: ['Analysed daily UPI, RuPay and IMPS transactions.', 'Engineered behavioural profiling features that reduced false positives by double-digit percentages.', 'Deployed three enterprise dashboards: RuPay and UPI 360 Analytics, Fraud vs Non-Fraud, and Model Performance, on Power BI and Superset.', 'Automated the reporting, cutting manual effort by 40%.'],
    stack: ['Power BI', 'Apache Superset', 'SQL', 'Python'] },
]

function Sec({ icon, label, items, tone }: { icon: ReactNode; label: string; items?: string[]; tone?: string }) {
  if (!items?.length) return null
  return (
    <div className="mt-6">
      <h4 className={cn('flex items-center gap-2 font-mono text-xs tracking-wider', tone ?? 'text-lime')}>
        <span className="[&_svg]:size-4">{icon}</span>
        {label}
      </h4>
      <ul className="mt-2 grid gap-2">
        {items.map((x) => (
          <li key={x} className="relative pl-4 text-sm leading-relaxed text-foreground/85 before:absolute before:top-2.5 before:left-0 before:size-1.5 before:rounded-full before:bg-current before:opacity-40">
            {x}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Stats({ stats }: { stats: [string, string][] }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {stats.map(([v, l]) => (
        <div key={l} className="rounded-lg border border-white/10 bg-black/25 p-2.5">
          <b className="block font-display text-lg leading-tight text-lime">{v}</b>
          <span className="text-[11px] leading-tight text-muted-foreground">{l}</span>
        </div>
      ))}
    </div>
  )
}

/** Case-file cards for one pillar. Each opens a drawer: problem, what I built, tested, fixed and what is still open. */
export function CaseFiles({ pillar }: { pillar: Pillar }) {
  const [open, setOpen] = useState<Case | null>(null)
  const list = PROJ.filter((p) => p.cat === pillar)
  return (
    <>
      <div className={cn('mt-4 grid gap-4', list.length > 2 ? 'md:grid-cols-3' : list.length > 1 ? 'md:grid-cols-2' : '')}>
        {list.map((p, i) => (
          <motion.button
            key={p.id}
            type="button"
            onClick={() => setOpen(p)}
            aria-label={`Open case file: ${p.title}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease, delay: i * 0.07 }}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel p-5 text-left transition-colors hover:border-lime/40"
          >
            <span aria-hidden className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-lime/0 to-transparent transition-colors duration-500 group-hover:via-lime/70" />
            <Chip className="self-start text-lime">{p.tag}</Chip>
            <h3 className="mt-3 font-display text-xl font-semibold">{p.title}</h3>
            <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{p.line}</p>
            <div className="mt-4">
              <Stats stats={p.stats} />
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-lime">
              Open case file <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </motion.button>
        ))}
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto border-white/10 bg-[#0f1115] p-6 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
          {open && (
            <>
              <p className="font-mono text-xs tracking-wider text-lime uppercase">{open.tag}</p>
              <SheetTitle className="font-display text-3xl font-semibold">{open.title}</SheetTitle>
              <SheetDescription className="text-base leading-relaxed text-muted-foreground">{open.problem}</SheetDescription>
              <div className="mt-2">
                <Stats stats={open.stats} />
              </div>
              <Sec icon={<Hammer />} label="WHAT I BUILT" items={open.built} />
              <Sec icon={<FlaskConical />} label="WHAT I TESTED" items={open.tested} />
              <Sec icon={<ShieldCheck />} label="FOUND AND FIXED" items={open.fixed} tone="text-ok" />
              <Sec icon={<CircleAlert />} label="STILL OPEN" items={open.gaps} tone="text-warn" />
              <div className="mt-6">
                <h4 className="font-mono text-xs tracking-wider text-muted-foreground">STACK</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {open.stack.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
