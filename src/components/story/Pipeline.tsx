import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { CountUp } from './fx'
import { ease, SplitTitle } from './kit'
import { AireviewCard, Card, DroneCard, LlmCard, MnemoCard, OrdersCard, RagCard, SpendCard } from './Lab'
import { AutomateViz, BuildViz, DetectViz, SpecViz } from './visuals'

/* ---------------------------------------------------------------- content */

/**
 * One card in a Swipe row: on phones each card is most of the screen wide, with the next one peeking in.
 * The fade-in waits for a card to be 20% on screen, which a peeking card never is, so on phones it is skipped.
 */
const SLIDE = 'max-sm:w-[86%] max-sm:shrink-0 max-sm:snap-start max-sm:!opacity-100 max-sm:![transform:none]'

type Work = {
  tag: string
  title: string
  line: string
  stats?: [string, string][]
  points?: string[]
  fixed?: string[]
  open?: string[]
  tools?: string[]
  span?: string
}

type StageDef = {
  id: string
  n: string
  stage: string
  role: string
  color: string
  line: string
  stats: [string, string][]
  viz: ReactNode
  work: Work[]
  extra?: ReactNode
}

const STAGES: StageDef[] = [
  {
    id: 'analyst',
    n: '01',
    stage: 'Collect & clean',
    role: 'Data Analyst',
    color: 'var(--teal)',
    line: "Find the pattern in millions of rows, and the one row that doesn't fit it.",
    stats: [
      ['1.5–2M', 'transactions a day at NPCI'],
      ['2-digit %', 'fewer false positives'],
      ['99.1%', 'precision on a 101k-line reconciliation'],
    ],
    viz: <DetectViz />,
    work: [
      {
        tag: 'NPCI · Dec 2024 to Dec 2025',
        title: 'Fraud and payment analytics',
        line: 'Catching more fraud usually means flagging more genuine customers. The job was to move that trade-off.',
        points: [
          'Analysed daily UPI, RuPay and IMPS transactions.',
          'Engineered behavioural profiling features that cut false positives by double-digit percentages.',
          'Automated the reporting, cutting manual effort by 40%.',
        ],
        tools: ['SQL', 'Python', 'Apache Superset'],
        span: 'lg:col-span-3',
      },
    ],
    extra: <SpendCard className="lg:col-span-3" />,
  },
  {
    id: 'ba',
    n: '02',
    stage: 'Define & spec',
    role: 'Business Analyst',
    color: 'var(--violet)',
    line: 'Turn a vague ask into a spec a developer can build without guessing.',
    stats: [
      ['15', 'products in the suite I specify for'],
      ['14+', 'dashboards specified from scratch'],
      ['UAT', 'every dashboard tested before production'],
    ],
    viz: <SpecViz />,
    work: [
      {
        tag: 'Lockated / GoPhygital',
        title: 'The analytics layer for 15 products',
        line: 'Nobody had defined what to measure. For each product I start from zero.',
        points: [
          'Identify the metrics and the events behind them.',
          'Write the instrumentation logic and wireframe every chart and calculation before developer handoff.',
          'A delivery-tracking dashboard shows live status across every concurrent workstream.',
        ],
        tools: ['Event taxonomy', 'Wireframing', 'SQL', 'UAT'],
        span: 'lg:col-span-4',
      },
      {
        tag: 'Lockated / GoPhygital',
        title: 'Teaching the team',
        line: 'Ran an internal Claude workshop for beginners, so more of the team can automate their own work.',
        tools: ['Workshop', 'Claude'],
        span: 'lg:col-span-2',
      },
    ],
  },
  {
    id: 'bi',
    n: '03',
    stage: 'Visualise',
    role: 'BI Developer',
    color: 'var(--amber)',
    line: 'Dashboards people actually open, and a studio so they can build their own.',
    stats: [
      ['9', 'dashboards to production, ~200+ hours'],
      ['INR 144M', 'active POs on live revenue views'],
      ['30+', 'clients covered'],
    ],
    viz: <BuildViz />,
    work: [
      {
        tag: 'Lockated · Looker Studio',
        title: 'Revenue dashboards',
        line: 'One live view of active purchase orders by product and client group.',
        stats: [['INR 144M', 'active POs'], ['30+', 'clients'], ['nightly', 'table rebuild']],
        tools: ['Looker Studio', 'SQL', 'Google Sheets'],
        span: 'lg:col-span-2',
      },
      {
        tag: 'Lockated · product',
        title: 'Report Studio',
        line: 'Self-service reporting: pick a table, build a chart, pivot, summary or KPI card, pin it to a shared dashboard.',
        stats: [['4', 'views'], ['3', 'ways in: table, join, SQL'], ['1', 'shared filter bar']],
        tools: ['MySQL', 'SQL', 'CSV / XLSX upload'],
        span: 'lg:col-span-2',
      },
      {
        tag: 'NPCI · enterprise',
        title: 'Three fraud dashboards',
        line: 'RuPay and UPI 360 Analytics, Fraud vs Non-Fraud, and Model Performance.',
        stats: [['3', 'dashboards'], ['−40%', 'manual reporting']],
        tools: ['Apache Superset', 'SQL'],
        span: 'lg:col-span-2',
      },
    ],
  },
  {
    id: 'ai',
    n: '04',
    stage: 'Automate with AI',
    role: 'AI Engineer',
    color: 'var(--lime)',
    line: 'Agents that read the documents nobody wants to, and tools that check the code before it ships.',
    stats: [
      ['2', 'document agents in production'],
      ['7', 'billing triggers, 2 entities'],
      ['4', 'open-source AI tools'],
    ],
    viz: <AutomateViz />,
    work: [
      {
        tag: 'Lockated · AI agents',
        title: 'PO and expense-invoice agents',
        line: 'Read Gmail and Zimbra, sort every attachment by what it says, extract with OCR and an LLM, block duplicates, split by financial year.',
        fixed: [
          'Only found mail that said "PO". Now reads every attachment.',
          'Typed under a formula: 35 #REF! cells. Now leaves formula columns alone.',
        ],
        open: ['An amended PO with the same number is skipped as a duplicate.', 'Credit notes are not tested yet.'],
        tools: ['Apps Script', 'OCR', 'LLM extraction', 'Gmail', 'Zimbra'],
        span: 'lg:col-span-3',
      },
      {
        tag: 'Lockated · automation',
        title: 'Billing on triggers, not memory',
        line: 'Invoicing, expired-PO recovery and reminders across two entities. A Billing Master over Supabase and two MySQL databases refreshes every 15 minutes.',
        stats: [['7', 'triggers'], ['3', 'databases'], ['15 min', 'refresh']],
        tools: ['Apps Script', 'AWS SES', 'Supabase', 'MySQL'],
        span: 'lg:col-span-3',
      },
      {
        tag: 'Lockated · Claude API',
        title: 'CRM with an agentic workflow',
        line: 'A CRM built from zero for two entities. When a deal changes stage, a Claude-API workflow writes and sends the client email. Ask a question in plain English and get a chart.',
        tools: ['Apps Script', 'REST API', 'Claude API', 'Chart.js'],
        span: 'lg:col-span-6',
      },
    ],
    extra: (
      <Swipe label="6 open-source projects">
        <AireviewCard className={cn('lg:col-span-6', SLIDE)} />
        <MnemoCard className={cn('lg:col-span-3', SLIDE)} />
        <DroneCard className={cn('lg:col-span-3', SLIDE)} />
        <LlmCard className={cn('lg:col-span-6', SLIDE)} />
        <RagCard className={cn('lg:col-span-6', SLIDE)} />
        <OrdersCard className={cn('lg:col-span-6', SLIDE)} />
      </Swipe>
    ),
  },
]

/* ---------------------------------------------------------------- rail */

const Active = createContext<(i: number) => void>(() => {})

function HeadIcon({ i }: { i: number }) {
  // a data point that changes form at each stage: rows, a spec, a chart, an agent
  const common = { width: 14, height: 14, viewBox: '0 0 14 14', fill: 'currentColor', 'aria-hidden': true }
  if (i === 0)
    return (
      <svg {...common}>
        <circle cx="3" cy="3" r="1.6" />
        <circle cx="11" cy="4" r="1.6" />
        <circle cx="6" cy="10" r="1.6" />
        <circle cx="11" cy="11" r="1.6" />
      </svg>
    )
  if (i === 1)
    return (
      <svg {...common}>
        <rect x="2" y="2" width="10" height="2" rx="1" />
        <rect x="2" y="6" width="7" height="2" rx="1" />
        <rect x="2" y="10" width="9" height="2" rx="1" />
      </svg>
    )
  if (i === 2)
    return (
      <svg {...common}>
        <rect x="1.5" y="7" width="3" height="6" rx="1" />
        <rect x="5.5" y="3" width="3" height="10" rx="1" />
        <rect x="9.5" y="5" width="3" height="8" rx="1" />
      </svg>
    )
  return (
    <svg {...common}>
      <path d="M7 1l1.6 3.9L12.5 6.5 8.6 8.1 7 12 5.4 8.1 1.5 6.5l3.9-1.6z" />
    </svg>
  )
}

function Rail({ active, target }: { active: number; target: React.RefObject<HTMLDivElement | null> }) {
  const reduce = useReducedMotion()
  const [h, setH] = useState(0)
  const [live, setLive] = useState(false)
  const { scrollYProgress } = useScroll({ target, offset: ['start 0.5', 'end 0.5'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  const y = useTransform(p, (v) => v * h)
  const inView = useInView(target, { margin: '0px' })
  useEffect(() => setLive(inView && !reduce), [inView, reduce])

  // measure the rail itself: the parent's ref is not attached yet when this child's layout effect runs
  const self = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = self.current
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const color = STAGES[active].color
  return (
    <div ref={self} aria-hidden className="pointer-events-none absolute top-0 bottom-0 left-4 w-px sm:left-6 lg:left-8">
      <div className="absolute inset-0 bg-white/10" />
      <motion.div
        className="absolute inset-0 origin-top"
        style={{ scaleY: reduce ? 1 : p, background: 'linear-gradient(var(--teal), var(--violet) 35%, var(--amber) 62%, var(--lime) 88%)' }}
      />
      {/* data packets streaming down the pipe. Clipped, or their slide adds blank page below the footer */}
      <div className="absolute inset-y-0 -left-1 w-[9px] overflow-hidden">
        {[0, 1, 2, 3, 4].map((k) => (
          <div
            key={k}
            className="absolute inset-0 animate-[travel_9s_linear_infinite]"
            style={{ animationDelay: `${-k * 1.8}s`, animationPlayState: live ? 'running' : 'paused' }}
          >
            <span className="absolute left-[2px] size-[5px] rounded-full bg-white/50" />
          </div>
        ))}
      </div>
      {/* the head: follows your scroll and changes shape per stage */}
      <motion.div style={{ y: reduce ? 0 : y }} className="absolute -top-4 -left-4">
        <motion.div
          animate={{ backgroundColor: color, boxShadow: `0 0 24px 6px color-mix(in srgb, ${color} 40%, transparent)` }}
          transition={{ duration: 0.5 }}
          className="grid size-8 place-items-center rounded-full text-background"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={active}
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 90 }}
              transition={{ duration: 0.25 }}
              className="grid place-items-center"
            >
              <HeadIcon i={active} />
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  )
}

/* ---------------------------------------------------------------- stage */

/** On phones, a row you swipe sideways instead of a long stack; from 640px up it is the usual grid. */
function Swipe({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-4 lg:col-span-6 lg:grid-cols-6">
      <p className="flex items-center justify-between font-mono text-[11px] text-muted-foreground sm:hidden">
        {label}
        <span aria-hidden>swipe →</span>
      </p>
      <div
        role="region"
        aria-label={label}
        className="grid gap-4 lg:col-span-6 lg:grid-cols-6 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:pb-3"
      >
        {children}
      </div>
    </div>
  )
}

function WorkCard({ w, color }: { w: Work; color: string }) {
  // on phones the bullet lists wait behind a button, so the page stays short
  const [more, setMore] = useState(false)
  const id = useId()
  const hasMore = Boolean(w.points || w.fixed || w.open)
  return (
    <Card glow={color} className={w.span}>
      <p className="relative font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color }}>
        {w.tag}
      </p>
      <h4 className="relative mt-2 font-display text-2xl font-semibold sm:text-3xl">{w.title}</h4>
      <p className="relative mt-2 max-w-2xl text-sm text-muted-foreground">{w.line}</p>
      {w.stats && (
        <dl className="relative mt-5 flex flex-wrap gap-x-8 gap-y-3">
          {w.stats.map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd>
                <b className="block font-display text-2xl font-semibold" style={{ color }}>
                  <CountUp value={v} />
                </b>
                <span className="text-[11px] text-muted-foreground">{l}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {hasMore && (
        <button
          type="button"
          aria-expanded={more}
          aria-controls={id}
          onClick={() => setMore((m) => !m)}
          className="relative mt-4 inline-flex min-h-10 items-center gap-2 self-start rounded-full border border-white/15 px-4 text-sm text-muted-foreground transition-colors hover:text-foreground sm:hidden"
        >
          {more ? 'Hide details' : 'Show details'}
          <span aria-hidden className={cn('transition-transform', more && 'rotate-180')}>
            ↓
          </span>
        </button>
      )}
      <div id={id} className={cn('relative', !more && 'max-sm:hidden')}>
        {w.points && (
          <ul className="relative mt-4 grid gap-2 text-sm text-muted-foreground">
            {w.points.map((x) => (
              <li key={x} className="flex gap-3">
                <span className="mt-2.5 h-px w-3 shrink-0" style={{ background: color }} />
                {x}
              </li>
            ))}
          </ul>
        )}
        {(w.fixed || w.open) && (
          <div className="relative mt-5 grid gap-4 text-sm sm:grid-cols-2">
            {w.fixed && (
              <div>
                <b className="font-mono text-[11px] tracking-wider text-ok">FOUND AND FIXED</b>
                <ul className="mt-2 grid gap-1.5 text-muted-foreground">
                  {w.fixed.map((x) => (
                    <li key={x} className="flex gap-2">
                      <span className="text-ok">✓</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {w.open && (
              <div>
                <b className="font-mono text-[11px] tracking-wider text-warn">STILL OPEN</b>
                <ul className="mt-2 grid gap-1.5 text-muted-foreground">
                  {w.open.map((x) => (
                    <li key={x} className="flex gap-2">
                      <span className="text-warn">○</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      {w.tools && (
        <ul className="relative mt-auto flex flex-wrap gap-1.5 pt-5">
          {w.tools.map((t) => (
            <li key={t} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-muted-foreground">
              {t}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function Stage({ s, i }: { s: StageDef; i: number }) {
  const setActive = useContext(Active)
  const ref = useRef<HTMLElement>(null)
  // "current" = the stage crossing the middle of the screen
  const center = useInView(ref, { margin: '-50% 0px -50% 0px' })
  useEffect(() => {
    if (center) setActive(i)
  }, [center, i, setActive])

  return (
    <section ref={ref} className="relative py-12 sm:py-28">
      {/* the node where this stage sits on the rail */}
      <span
        aria-hidden
        className="absolute top-[3.6rem] -left-[calc(1rem+5px)] size-[11px] rounded-full border-2 bg-background sm:top-[7.6rem] sm:-left-[calc(1.5rem+5px)] lg:-left-[calc(2rem+5px)]"
        style={{ borderColor: s.color }}
      />
      <span id={s.id} className="block scroll-mt-6" />
      <div className="grid gap-8 sm:gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div>
          <motion.p
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase"
            style={{ color: s.color }}
          >
            <span className="opacity-60">stage {s.n}</span>
            <span className="h-px w-8 bg-current opacity-50" />
            {s.stage}
          </motion.p>
          <SplitTitle text={s.role} className="mt-4 text-5xl leading-[0.95] sm:text-7xl xl:text-8xl" />
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">{s.line}</p>
          <dl className="mt-8 grid max-w-xl grid-cols-3 gap-4">
            {s.stats.map(([v, l], k) => (
              <motion.div
                key={l}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease, delay: 0.1 + k * 0.08 }}
                className="border-l pl-3"
                style={{ borderColor: `color-mix(in srgb, ${s.color} 33%, transparent)` }}
              >
                <dt className="sr-only">{l}</dt>
                <dd>
                  <b className="block font-display text-xl font-semibold whitespace-nowrap sm:text-3xl" style={{ color: s.color }}>
                    <CountUp value={v} />
                  </b>
                  <span className="text-xs leading-tight text-muted-foreground">{l}</span>
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease }}
          className="relative h-80 rounded-[2rem] border border-white/10 bg-panel p-4 sm:p-7"
        >
          <div aria-hidden className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] opacity-25 blur-3xl" style={{ background: s.color }} />
          {s.viz}
        </motion.div>
      </div>

      <div className="mt-8 grid gap-4 sm:mt-12 lg:grid-cols-6">
        {s.work.map((w) => (
          <WorkCard key={w.title} w={w} color={s.color} />
        ))}
        {s.extra}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- section */

export function Pipeline() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const inPipe = useInView(ref, { margin: '-30% 0px -30% 0px' })

  return (
    <div id="pipeline" className="relative mx-auto max-w-7xl px-4 pt-16 sm:px-6">
      {/* the page itself takes on the colour of the stage you are reading; one fixed layer, colour fades by CSS */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-[5] transition-[opacity,color] duration-1000"
        style={{
          color: STAGES[active].color,
          opacity: inPipe ? 1 : 0,
          background:
            'radial-gradient(60% 50% at 85% 20%, color-mix(in srgb, currentColor 11%, transparent), transparent 70%), radial-gradient(50% 45% at 5% 90%, color-mix(in srgb, currentColor 7%, transparent), transparent 70%)',
        }}
      />
      <div className="pl-8 sm:pl-12 lg:pl-16">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase"
        >
          the pipeline · raw → running
        </motion.p>
        <SplitTitle text="Four stages. Four roles. One person." className="mt-4 max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
        <p className="mt-5 max-w-xl text-muted-foreground">
          Most teams hand data between an analyst, a business analyst, a BI developer and an engineer. Follow one dot down the page:
          I do each stage, and I have the work to show for it.
        </p>
      </div>

      <div ref={ref} className="relative mt-10">
        <Rail active={active} target={ref} />
        <div className={cn('pl-8 sm:pl-12 lg:pl-16')}>
          <Active.Provider value={setActive}>
            {STAGES.map((s, i) => (
              <Stage key={s.id} s={s} i={i} />
            ))}
          </Active.Provider>
        </div>
      </div>
    </div>
  )
}
