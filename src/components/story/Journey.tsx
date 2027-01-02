import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef } from 'react'

import { ease, Kicker, SplitTitle } from './kit'

type Stop = { when: string; role: string; org: string; color: string; points: string[]; tags?: string[] }

const STOPS: Stop[] = [
  {
    when: 'Feb 2026 — now',
    role: 'Data Management Executive',
    org: 'Lockated / GoPhygital Innovations · Mumbai',
    color: 'var(--lime)',
    points: [
      'Own analytics for a 15-product suite: metrics, events, instrumentation and chart specs. 30+ usage dashboards designed.',
      'Largest individual build load on a 5-analyst team: 9 dashboards to production, about 200+ hours.',
      'Built the finance automation, a CRM from zero, a self-service Report Studio and a Claude-API email workflow.',
      'Ran an internal Claude workshop for beginners.',
    ],
    tags: ['Looker Studio', 'SQL', 'Apps Script', 'Claude API', 'AWS SES', 'Supabase', 'MySQL'],
  },
  {
    when: 'Dec 2024 — Dec 2025',
    role: 'Data Analyst, Fraud & Payment Analytics',
    org: 'NPCI · Mumbai · paid internship',
    color: 'var(--coral)',
    points: [
      'Analysed 1.5 to 2 million UPI, RuPay and IMPS transactions a day.',
      'Built account profiling and graph features to improve fraud detection and reduce false positives.',
      'Three enterprise dashboards on Apache Superset, plus automated regular reporting.',
    ],
    tags: ['Apache Superset', 'SQL', 'Python'],
  },
  {
    when: 'Graduated 2024',
    role: 'BE Computer Science, Honors in Cyber Security',
    org: 'A.P. Shah Institute of Technology · CGPA 8.40',
    color: 'var(--teal)',
    points: ['Certifications from Accenture, PwC, AICTE and Microsoft.'],
  },
]

export function Journey() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] })
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-32">
      <span id="experience" className="block scroll-mt-6" />
      <Kicker n="07" color="var(--coral)">
        experience
      </Kicker>
      <SplitTitle text="Payments at national scale, then everything at a SaaS." className="mt-5 max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />

      <ol ref={ref} className="relative mt-8 grid gap-10 pl-8 sm:mt-14 sm:gap-14 sm:pl-12">
        <div aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-white/10 sm:left-[11px]" />
        <motion.div
          aria-hidden
          style={{ scaleY: reduce ? 1 : line }}
          className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gradient-to-b from-lime via-(--coral) to-(--teal) sm:left-[11px]"
        />
        {STOPS.map((s) => (
          <motion.li
            key={s.role}
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease }}
            className="relative grid gap-4 lg:grid-cols-[14rem_1fr]"
          >
            <span
              aria-hidden
              className="absolute top-1.5 -left-8 size-[15px] rounded-full border-2 bg-background sm:-left-12 sm:size-[23px]"
              style={{ borderColor: s.color, boxShadow: `0 0 20px color-mix(in srgb, ${s.color} 40%, transparent)` }}
            />
            <p className="font-mono text-sm" style={{ color: s.color }}>
              {s.when}
            </p>
            <div>
              <h3 className="font-display text-2xl font-semibold sm:text-3xl">{s.role}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.org}</p>
              <ul className="mt-5 grid max-w-3xl gap-2.5 text-muted-foreground">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2.5 h-px w-4 shrink-0" style={{ background: s.color }} />
                    {p}
                  </li>
                ))}
              </ul>
              {s.tags && (
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {s.tags.map((t) => (
                    <li key={t} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-muted-foreground">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
