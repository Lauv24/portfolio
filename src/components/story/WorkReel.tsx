import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { ease, Kicker, SplitTitle, useLive } from './kit'

type Job = {
  tag: string
  title: string
  line: string
  color: string
  stats: [string, string][]
  flow: string[]
  fixed: string[]
  open: string[]
}

const JOBS: Job[] = [
  {
    tag: 'AI agent · Lockated',
    title: 'PO Intake Agent',
    line: 'Purchase orders arrive as PDFs, phone photos and scans in two mailboxes. Nobody re-types them any more.',
    color: '#c6f432',
    stats: [['2', 'mailboxes'], ['8/8', 'mails in a batch, none lost'], ['2', 'entities']],
    flow: ['Gmail + Zimbra', 'sort by content', 'OCR + LLM extract', 'duplicate + FY rules', 'entity sheet'],
    fixed: ['Only found mail that said "PO". Now reads every attachment.', 'Typed under a formula: 35 #REF! cells. Now leaves formula columns alone.'],
    open: ['An amended PO with the same number is skipped as a duplicate.', 'Password-protected PDFs are not tested yet.'],
  },
  {
    tag: 'AI agent · Lockated',
    title: 'Expense Invoice Agent',
    line: 'A shared inbox of invoices, offers and noise, sorted and logged so a person can audit every call.',
    color: '#2dd4bf',
    stats: [['17', 'PDFs in one mixed batch'], ['3', 'outcomes per mail'], ['1', 'audit log']],
    flow: ['shared inbox', 'known vendor?', 'new vendor?', 'not an invoice', 'expense log'],
    fixed: ['Self-sent tests never reached the sorter. Rebuilt the tests on real inbound paths.'],
    open: ['Credit notes are not tested.', 'First invoice from an unknown Gmail sender is not tested.'],
  },
  {
    tag: 'Automation · Lockated',
    title: 'Billing on triggers, not memory',
    line: 'Monthly invoicing, expired-PO recovery and reminders for two entities, with a Billing Master over three production databases.',
    color: '#ffb454',
    stats: [['7', 'triggers'], ['3', 'DBs: Supabase + MySQL ×2'], ['15 min', 'refresh']],
    flow: ['POs + GRNs', 'de-duplicated ledger', 'invoice per entity', 'AWS SES reminders', 'end-of-day report'],
    fixed: ['A rerun could bill twice. Ledger writes are now de-duplicated.'],
    open: [],
  },
  {
    tag: 'Product · Lockated',
    title: 'CRM + Report Studio',
    line: 'A CRM from zero for two entities, a self-serve report builder, and a Claude-API workflow that emails clients when a deal moves.',
    color: '#a78bfa',
    stats: [['4', 'views: chart · pivot · summary · KPI'], ['3', 'ways in: table · join · SQL'], ['1', 'NL → chart']],
    flow: ['table / join / SQL', 'chart · pivot · KPI', 'pin to dashboard', 'stage changes', 'Claude writes the email'],
    fixed: [],
    open: [],
  },
  {
    tag: 'Fraud analytics · NPCI',
    title: 'Catch more, flag fewer',
    line: 'Behavioural features for UPI, RuPay and IMPS that cut false positives, plus three enterprise dashboards.',
    color: '#ff6b6b',
    stats: [['1.5–2M', 'txns a day'], ['3', 'dashboards'], ['−40%', 'manual reporting']],
    flow: ['UPI · RuPay · IMPS', 'behaviour profile', 'model score', 'Fraud vs Non-Fraud', 'Model Performance'],
    fixed: ['False positives down by double-digit percentages.'],
    open: [],
  },
]

function useWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const m = window.matchMedia('(min-width: 1024px)')
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

/** The pipeline drawn top to bottom, with a packet running through it while it is on screen. */
function Flow({ job }: { job: Job }) {
  const [ref, live] = useLive<HTMLDivElement>()
  return (
    <div ref={ref} className="relative hidden flex-col justify-center border-l border-white/5 bg-black/20 px-10 lg:flex">
      <div className="relative">
        <div aria-hidden className="absolute top-5 bottom-5 left-5 w-px" style={{ background: `linear-gradient(${job.color}55, ${job.color}11)` }} />
        <div aria-hidden className="absolute top-5 bottom-5 left-5 w-px">
          <div className="h-full animate-[travel_3.2s_cubic-bezier(.6,0,.4,1)_infinite]" style={{ animationPlayState: live ? 'running' : 'paused' }}>
            <span className="absolute -left-[5px] size-[11px] rounded-full" style={{ background: job.color, boxShadow: `0 0 16px 4px ${job.color}88` }} />
          </div>
        </div>
        <motion.ol initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }} className="relative grid gap-4 font-mono text-sm">
          {job.flow.map((f, k) => (
            <motion.li
              key={f}
              variants={{ off: { opacity: 0, x: 24 }, on: { opacity: 1, x: 0, transition: { delay: 0.1 + k * 0.12, duration: 0.6, ease } } }}
              className="flex items-center gap-4"
            >
              <span
                className="grid size-10 shrink-0 place-items-center rounded-full border bg-panel text-xs"
                style={{ borderColor: job.color + '77', color: job.color }}
              >
                {k + 1}
              </span>
              <span
                className="rounded-xl border px-4 py-2.5"
                style={{ borderColor: k === job.flow.length - 1 ? job.color + '88' : 'rgba(255,255,255,.1)', background: k === job.flow.length - 1 ? job.color + '1a' : 'rgba(10,11,13,.6)' }}
              >
                {f}
              </span>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </div>
  )
}

function Panel({ job, i, progress }: { job: Job; i: number; progress?: MotionValue<number> }) {
  const at = i / (JOBS.length - 1)
  const zero = useMotionValue(0)
  const numX = useTransform(progress ?? zero, [at - 0.35, at + 0.35], [160, -160])

  return (
    <article
      className="relative grid h-full w-full shrink-0 overflow-hidden rounded-[2rem] border border-white/10 bg-panel lg:w-[min(80vw,74rem)] lg:grid-cols-[1.3fr_1fr]"
      aria-roledescription="slide"
      aria-label={`${i + 1} of ${JOBS.length}: ${job.title}`}
    >
      <motion.span
        aria-hidden
        style={progress ? { x: numX } : undefined}
        className="pointer-events-none absolute -bottom-16 left-[40%] font-display text-[16rem] leading-none font-bold text-transparent select-none sm:text-[22rem]"
      >
        <span style={{ WebkitTextStroke: `2px ${job.color}33` }}>{String(i + 1).padStart(2, '0')}</span>
      </motion.span>

      <div className="relative flex min-h-0 flex-col p-6 sm:p-10">
      <p className="font-mono text-xs tracking-[0.2em] uppercase" style={{ color: job.color }}>
        {job.tag}
      </p>
      <h3 className="mt-3 max-w-2xl font-display text-3xl leading-[1.05] font-semibold text-balance sm:text-5xl">{job.title}</h3>
      <p className="mt-4 max-w-xl text-muted-foreground">{job.line}</p>

      {/* the flow: nodes light up one after another when the slide is in view */}
      <motion.ol
        initial="off"
        whileInView="on"
        viewport={{ once: true, amount: 0.5 }}
        className="relative mt-8 flex flex-wrap items-center gap-x-1 lg:hidden gap-y-2 font-mono text-[11px] sm:text-xs"
      >
        {job.flow.map((f, k) => (
          <motion.li
            key={f}
            variants={{ off: { opacity: 0.2, y: 6 }, on: { opacity: 1, y: 0, transition: { delay: 0.15 + k * 0.18, duration: 0.5, ease } } }}
            className="flex items-center gap-1"
          >
            <span className="rounded-full border px-3 py-1.5" style={{ borderColor: job.color + '66', background: k === job.flow.length - 1 ? job.color + '22' : 'transparent' }}>
              {f}
            </span>
            {k < job.flow.length - 1 && (
              <span aria-hidden style={{ color: job.color }}>
                →
              </span>
            )}
          </motion.li>
        ))}
      </motion.ol>

      <dl className="mt-8 grid max-w-2xl grid-cols-3 gap-3">
        {job.stats.map(([v, l]) => (
          <div key={l} className="border-l pl-3" style={{ borderColor: job.color + '55' }}>
            <dt className="sr-only">{l}</dt>
            <dd>
              <b className="block font-display text-2xl font-semibold sm:text-4xl" style={{ color: job.color }}>
                {v}
              </b>
              <span className="text-xs text-muted-foreground">{l}</span>
            </dd>
          </div>
        ))}
      </dl>

      {(job.fixed.length > 0 || job.open.length > 0) && (
        <div className="relative mt-auto grid max-w-3xl gap-4 pt-8 text-sm sm:grid-cols-2">
          {job.fixed.length > 0 && (
            <div>
              <b className="font-mono text-[11px] tracking-wider text-ok">FOUND AND FIXED</b>
              <ul className="mt-2 grid gap-1.5 text-muted-foreground">
                {job.fixed.map((x) => (
                  <li key={x} className="flex gap-2">
                    <span className="text-ok">✓</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {job.open.length > 0 && (
            <div>
              <b className="font-mono text-[11px] tracking-wider text-warn">STILL OPEN</b>
              <ul className="mt-2 grid gap-1.5 text-muted-foreground">
                {job.open.map((x) => (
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
      <Flow job={job} />
    </article>
  )
}

function Pinned() {
  const outer = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)

  useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 })
  const x = useTransform(smooth, (p) => -p * dist)
  const bar = useTransform(smooth, [0, 1], [0, 1])
  const [idx, setIdx] = useState(1)
  useEffect(() => smooth.on('change', (p) => setIdx(Math.min(JOBS.length, Math.round(p * (JOBS.length - 1)) + 1))), [smooth])

  return (
    <div ref={outer} style={{ height: `calc(100dvh + ${dist}px)` }} className="relative">
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden pt-20 pb-8">
        <motion.div ref={track} style={{ x }} className="flex min-h-0 flex-1 gap-6 px-6 will-change-transform xl:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          {JOBS.map((j, i) => (
            <Panel key={j.title} job={j} i={i} progress={smooth} />
          ))}
        </motion.div>
        <div className="mx-auto mt-5 flex w-full max-w-7xl items-center gap-4 px-6 font-mono text-xs text-muted-foreground">
          <span className="tabular-nums text-foreground">{String(idx).padStart(2, '0')}</span>
          <div className="h-px flex-1 bg-white/10">
            <motion.div className="h-px origin-left bg-lime" style={{ scaleX: bar }} />
          </div>
          <span className="tabular-nums">{String(JOBS.length).padStart(2, '0')}</span>
          <span className="hidden sm:inline">· keep scrolling</span>
        </div>
      </div>
    </div>
  )
}

export function WorkReel() {
  const wide = useWide()
  const reduce = useReducedMotion()
  const pin = wide && !reduce

  return (
    <section id="work" className="relative scroll-mt-0">
      <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 sm:pt-32">
        <Kicker n="02" color="#2dd4bf">
          selected work
        </Kicker>
        <SplitTitle text="Five systems running in production." className="mt-5 max-w-4xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl" />
        <p className="mt-5 max-w-xl text-muted-foreground">
          Each one with what broke in testing and what is still open. I would rather show the gap than hide it.
        </p>
      </div>
      {pin ? (
        <Pinned />
      ) : (
        <div className="mx-auto mt-12 grid max-w-7xl gap-5 px-4 pb-8 sm:px-6">
          {JOBS.map((j, i) => (
            <motion.div
              key={j.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease }}
            >
              <Panel job={j} i={i} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}
