import { motion } from 'motion/react'

import { ease, Reveal, SectionHead } from '@/components/work/ui'

const JOBS = [
  {
    role: 'Data Management Executive',
    org: 'Lockated / GoPhygital Innovations · Mumbai · Feb 2026 to present',
    points: [
      ['Own analytics for a 15-product suite.', ' I define each metric and event, write the instrumentation logic and wireframe the charts, so developers get a spec, not a guess. 14+ dashboards specified this way.'],
      ['Carry the largest individual build load', ' on a 5-analyst team: 9 operational dashboards taken through development, UAT and production, about 200+ hours.'],
      ['Built the finance automation:', ' two intake agents, billing across two entities, and a Billing Master over three production databases.'],
      ['Built a CRM from zero,', ' a self-service Report Studio (chart, pivot, summary, KPI and shared dashboards), and an agentic workflow that emails clients when a sales stage changes.'],
      ['Ran an internal Claude workshop', ' for beginners.'],
    ],
  },
  {
    role: 'Data Analyst, Fraud and Payment Analytics',
    org: 'NPCI · Mumbai · Dec 2024 to Dec 2025 · paid internship',
    points: [
      ['Analysed 1.5 to 2 million', ' UPI, RuPay and IMPS transactions every day.'],
      ['Built behavioural profiling features', ' that cut false positives by double-digit percentages.'],
      ['Deployed 3 enterprise dashboards', ' (RuPay and UPI 360, Fraud vs Non-Fraud, Model Performance) and automated the reporting, saving 40% of manual effort.'],
    ],
  },
]

// Timeline from Dec 2024 to Dec 2026, 24 months wide.
const BARS = [
  { label: 'NPCI', sub: 'Dec 2024 to Dec 2025', left: 0, width: 50, cls: 'bg-gradient-to-r from-[#2dd4bf]/80 to-[#2dd4bf]/40 text-background' },
  { label: 'Lockated', sub: 'Feb 2026 to now', left: 58.33, width: 41.67, cls: 'bg-gradient-to-r from-lime to-lime/50 text-background' },
]

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
      <SectionHead
        eyebrow="experience"
        title="Two years, two kinds of data."
        sub="Payments fraud at national scale, then the full analytics and automation stack of a SaaS company."
      />

      <Reveal>
        <div className="mt-10 rounded-2xl border border-white/10 bg-panel p-5 sm:p-6">
          <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>Dec 2024</span>
            <span>Dec 2025</span>
            <span>Dec 2026</span>
          </div>
          {/* the trigger sits on the container: a bar at scaleX(0) has no area, so it would never count as in view */}
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
            className="relative mt-3 grid gap-3 bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[length:calc(100%/12)_100%]"
          >
            {BARS.map((b, i) => (
              <div key={b.label} className="relative h-12">
                <motion.div
                  variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1, ease, delay: 0.2 + i * 0.25 } } }}
                  style={{ left: `${b.left}%`, width: `${b.width}%`, transformOrigin: 'left' }}
                  className={`absolute inset-y-0 flex items-center gap-3 overflow-hidden rounded-xl px-4 ${b.cls}`}
                >
                  <b className="font-display">{b.label}</b>
                  <span className="truncate text-xs opacity-80">{b.sub}</span>
                </motion.div>
              </div>
            ))}
          </motion.div>
        </div>
      </Reveal>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {JOBS.map((j, i) => (
          <Reveal key={j.role} delay={i * 0.08}>
            <article className="h-full rounded-2xl border border-white/10 bg-panel p-6">
              <h3 className="font-display text-xl font-semibold">{j.role}</h3>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{j.org}</p>
              <ul className="mt-5 grid gap-3 text-sm leading-relaxed text-muted-foreground">
                {j.points.map(([b, rest]) => (
                  <li key={b} className="relative pl-4 before:absolute before:top-2 before:left-0 before:size-1.5 before:rounded-full before:bg-lime/70">
                    <b className="font-semibold text-foreground">{b}</b>
                    {rest}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
