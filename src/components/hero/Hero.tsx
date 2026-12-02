import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowDown, Download, Mail } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { RESUME_URL } from '@/lib/site'

import { ChaosBoard } from './ChaosBoard'

const ease = [0.22, 1, 0.36, 1] as const

/** Letters that start knocked out of place and straighten up, in time with the board. */
function MessyWord({ text, settleAfter }: { text: string; settleAfter: number }) {
  const reduce = useReducedMotion()
  const [settled, setSettled] = useState(!!reduce)
  useEffect(() => {
    if (reduce) return
    const t = window.setTimeout(() => setSettled(true), settleAfter * 1000)
    return () => window.clearTimeout(t)
  }, [reduce, settleAfter])

  return (
    <span className="inline-block whitespace-nowrap" aria-label={text}>
      {[...text].map((ch, i) => {
        const r = Math.sin(i * 12.9898 + text.length) * 43758.5453
        const f = r - Math.floor(r)
        return (
          <motion.span
            key={i}
            aria-hidden
            className="inline-block"
            initial={false}
            animate={
              settled
                ? { rotate: 0, y: 0, opacity: 1 }
                : { rotate: (f - 0.5) * 28, y: (f - 0.5) * 16, opacity: 0.75 + f * 0.25 }
            }
            transition={{ type: 'spring', stiffness: 220, damping: 14, delay: settled ? i * 0.025 : 0 }}
          >
            {ch === ' ' ? ' ' : ch}
          </motion.span>
        )
      })}
    </span>
  )
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

function Count({ to, prefix = '', suffix = '' }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || !inView || reduce) return
    const c = animate(0, to, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => {
        el.textContent = `${prefix}${Math.round(v)}${suffix}`
      },
    })
    return () => c.stop()
  }, [inView, reduce, to, prefix, suffix])
  return (
    <span ref={ref} className="tabular">
      {prefix}
      {to}
      {suffix}
    </span>
  )
}

const STATS = [
  { to: 144, prefix: 'INR ', suffix: 'M', label: 'in active purchase orders on live revenue dashboards, 30+ clients' },
  { to: 2, suffix: 'M+', label: 'daily UPI, RuPay and IMPS payments analysed for fraud at NPCI' },
  { to: 14, suffix: '+', label: 'usage dashboards specified from scratch; 9 built to production' },
  { to: 15, suffix: ' min', label: 'refresh on a Billing Master merged from 3 production databases' },
]

export function Hero() {
  return (
    <section id="top" className="relative px-4 pt-28 pb-16 sm:px-6 sm:pt-36 lg:pb-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.95fr_1.1fr] lg:gap-12">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-muted-foreground">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-lime" />
              </span>
              Mumbai · open to roles and projects
            </span>
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,5.2vw,4.1rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance">
              I turn <MessyWord text="messy operations" settleAfter={2.1} /> into{' '}
              <span className="relative inline-block text-lime">
                clear numbers
                <svg
                  aria-hidden
                  viewBox="0 0 300 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full overflow-visible"
                >
                  <motion.path
                    d="M2 8 C 60 2, 140 2, 298 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease, delay: 2.3 }}
                  />
                </svg>
              </span>{' '}
              and systems that run themselves.
            </h1>
          </Reveal>

          <Reveal delay={0.2}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              AI-native analytics and BI engineer. I take unclear processes and numbers nobody trusts, and turn them
              into dashboards, agents and products that run on their own. I test each one until I can tell you exactly
              where it still fails.
            </p>
          </Reveal>

          <Reveal delay={0.3} className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-xl px-6 text-base font-medium">
              <a href="#contact">
                <Mail aria-hidden /> Get in touch
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-xl px-6 text-base">
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                <Download aria-hidden /> Resume
              </a>
            </Button>
          </Reveal>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, rotateX: 12 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1, ease, delay: 0.25 }}
          style={{ transformPerspective: 1200 }}
          className="relative"
        >
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2rem] bg-lime/10 blur-3xl" />
          <ChaosBoard />
        </motion.div>
      </div>

      <div className="mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border lg:mt-20 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease, delay: i * 0.08 }}
            className="bg-background/90 p-5 sm:p-6"
          >
            <div className="font-display text-[1.65rem] leading-tight font-semibold tracking-tight whitespace-nowrap sm:text-4xl">
              <Count to={s.to} prefix={s.prefix} suffix={s.suffix} />
            </div>
            <p className="mt-2 text-sm leading-snug text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <a
          href="#work"
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs text-muted-foreground transition-colors hover:text-lime"
        >
          <ArrowDown className="size-4 motion-safe:animate-bounce" aria-hidden /> see the work: every section has a
          working demo
        </a>
      </div>
    </section>
  )
}
