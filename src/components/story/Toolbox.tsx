import { motion } from 'motion/react'

import { ease, Kicker, SplitTitle, useLive } from './kit'

const GROUPS: { role: string; color: string; tools: string[] }[] = [
  {
    role: 'Data Analyst',
    color: 'var(--teal)',
    tools: ['SQL', 'Python', 'Excel', 'Google Sheets', 'Behavioural features', 'Fraud analytics', 'Drift checks (PSI)', 'Reconciliation'],
  },
  {
    role: 'Business Analyst',
    color: 'var(--violet)',
    tools: ['Metric definitions', 'Event taxonomy', 'Instrumentation specs', 'Wireframing', 'UAT', 'Developer handoff', 'Workshops'],
  },
  {
    role: 'BI Developer',
    color: 'var(--amber)',
    tools: ['Power BI', 'Looker Studio', 'Apache Superset', 'Chart.js', 'Pivot & KPI design', 'MySQL', 'Supabase'],
  },
  {
    role: 'AI Engineer',
    color: 'var(--lime)',
    tools: ['Claude API', 'Gemini', 'LLM extraction', 'OCR', 'MCP', 'Apps Script', 'REST APIs', 'AWS SES', 'Streamlit', 'GitHub Actions'],
  },
]

const ALL = GROUPS.flatMap((g) => g.tools.map((t) => [t, g.color] as const))

function Belt() {
  const [ref, live] = useLive<HTMLDivElement>()
  const row = (
    <span className="flex shrink-0 items-center gap-3 pr-3">
      {ALL.map(([t, c]) => (
        <span key={t} className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-sm whitespace-nowrap">
          <span className="size-1.5 rounded-full" style={{ background: c }} />
          {t}
        </span>
      ))}
    </span>
  )
  return (
    <div ref={ref} aria-hidden className="relative mt-8 overflow-hidden sm:mt-14 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className="flex w-max animate-[marquee-x_60s_linear_infinite]" style={{ animationPlayState: live ? 'running' : 'paused' }}>
        {row}
        {row}
      </div>
    </div>
  )
}

export function Toolbox() {
  return (
    <section className="relative py-14 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <span id="toolbox" className="block scroll-mt-6" />
        <Kicker n="05">toolbox</Kicker>
        <SplitTitle text="What I reach for, by role." className="mt-5 max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />

        <div className="mt-12 grid gap-px overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((g, gi) => (
            <motion.div
              key={g.role}
              initial="off"
              whileInView="on"
              viewport={{ once: true, amount: 0.3 }}
              className="group relative bg-panel p-6"
            >
              <motion.span
                aria-hidden
                variants={{ off: { scaleX: 0 }, on: { scaleX: 1, transition: { duration: 0.8, ease, delay: gi * 0.1 } } }}
                className="absolute inset-x-0 top-0 h-[3px] origin-left"
                style={{ background: g.color }}
              />
              <h3 className="font-display text-2xl font-semibold" style={{ color: g.color }}>
                {g.role}
              </h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.tools.map((t, k) => (
                  <motion.li
                    key={t}
                    variants={{ off: { opacity: 0, y: 10 }, on: { opacity: 1, y: 0, transition: { duration: 0.4, delay: gi * 0.1 + Math.min(k, 7) * 0.04 } } }}
                    className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm transition-colors hover:text-background"
                    onMouseEnter={(e) => (e.currentTarget.style.background = g.color)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                  >
                    {t}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
      <Belt />
    </section>
  )
}
