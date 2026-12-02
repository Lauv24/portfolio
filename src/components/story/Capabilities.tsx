import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef, type ReactNode } from 'react'

import { Kicker, SplitTitle } from './kit'
import { AutomateViz, BuildViz, DetectViz, MeasureViz } from './visuals'

type Cap = {
  n: string
  verb: string
  title: string
  body: string
  proof: string[]
  color: string
  viz: ReactNode
}

const CAPS: Cap[] = [
  {
    n: '01',
    verb: 'Measure',
    title: 'Define the number before anyone draws the chart.',
    body: 'For a 15-product suite I write the metric, the event, the instrumentation logic and the wireframe, so developers build from a spec instead of a guess.',
    proof: ['14+ dashboards specified', '15 products', 'events → metric → chart'],
    color: '#c6f432',
    viz: <MeasureViz />,
  },
  {
    n: '02',
    verb: 'Automate',
    title: 'Agents that read the documents nobody wants to.',
    body: 'PO and expense-invoice agents watch Gmail and Zimbra, pull fields with OCR and an LLM, split by financial year, block duplicates and ignore instructions hidden in the file. Billing runs on 7 triggers across 2 entities.',
    proof: ['2 intake agents', 'Billing Master: 3 DBs / 15 min', 'AWS SES mailers'],
    color: '#2dd4bf',
    viz: <AutomateViz />,
  },
  {
    n: '03',
    verb: 'Build',
    title: 'Dashboards, a CRM and a report studio, shipped.',
    body: 'Nine operational dashboards to production, about 200 hours, the largest load on a five-analyst team. A CRM from zero, a self-serve Report Studio, and a plain-English-to-chart feature.',
    proof: ['9 dashboards in prod', '₹144M POs tracked', '30+ clients'],
    color: '#ffb454',
    viz: <BuildViz />,
  },
  {
    n: '04',
    verb: 'Detect',
    title: "Find the transaction that doesn't fit.",
    body: 'At NPCI I worked on 1.5 to 2 million UPI, RuPay and IMPS transactions a day. Behavioural features cut false positives by double-digit percentages, and three dashboards replaced 40% of manual reporting.',
    proof: ['double-digit % fewer false positives', '3 enterprise dashboards', '−40% manual reporting'],
    color: '#ff6b6b',
    viz: <DetectViz />,
  },
]

function Card({ cap, i, progress, reduce }: { cap: Cap; i: number; progress: MotionValue<number>; reduce: boolean }) {
  const n = CAPS.length
  // each card shrinks a little once the next one slides over it
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - 1 - i) * 0.05])
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / n)], [0, i === n - 1 ? 0 : 0.45])

  return (
    <div className="sticky lg:h-[72svh] lg:min-h-[34rem]" style={{ top: `calc(5rem + ${i * 1.25}rem)` }}>
      <motion.article
        style={reduce ? undefined : { scale, transformOrigin: 'top center' }}
        className="relative grid h-full overflow-hidden rounded-[2rem] border border-white/10 bg-panel shadow-[0_-20px_60px_-20px_rgba(0,0,0,.8)] lg:grid-cols-[1fr_1.15fr]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -left-40 size-96 rounded-full opacity-20 blur-3xl"
          style={{ background: cap.color }}
        />
        <div className="relative flex flex-col p-5 sm:p-10">
          <div className="flex items-baseline gap-4">
            <span
              className="font-display text-6xl leading-none font-bold text-transparent sm:text-8xl"
              style={{ WebkitTextStroke: `1.5px ${cap.color}` }}
            >
              {cap.n}
            </span>
            <span className="font-mono text-sm tracking-[0.3em] uppercase" style={{ color: cap.color }}>
              {cap.verb}
            </span>
          </div>
          <h3 className="mt-5 max-w-md font-display text-2xl leading-tight font-semibold text-balance sm:text-4xl">{cap.title}</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">{cap.body}</p>
          <ul className="mt-auto flex flex-wrap gap-2 pt-4 sm:pt-6">
            {cap.proof.map((p) => (
              <li key={p} className="rounded-full border px-3 py-1 font-mono text-[11px]" style={{ borderColor: cap.color + '55', color: cap.color }}>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative hidden min-h-0 border-l border-white/5 bg-black/20 p-6 sm:p-8 lg:block">{cap.viz}</div>
        <div className="relative h-52 border-t border-white/5 bg-black/20 p-4 lg:hidden">{cap.viz}</div>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-background" style={{ opacity: reduce ? 0 : dim }} />
      </motion.article>
    </div>
  )
}

export function Capabilities() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <section id="what" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 pt-24 pb-12 sm:px-6 sm:pt-32">
      <Kicker n="01">what I do</Kicker>
      <SplitTitle text="Four verbs. One person. End to end." className="mt-5 max-w-3xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl" />
      <p className="mt-5 max-w-xl text-muted-foreground">
        Most teams split this across four people. I take a problem from the first metric definition to the agent that keeps it running.
      </p>

      <div ref={ref} className="relative mt-14 grid gap-[18svh] pb-[6svh]">
        {CAPS.map((c, i) => (
          <Card key={c.n} cap={c} i={i} progress={scrollYProgress} reduce={reduce} />
        ))}
      </div>
    </section>
  )
}
