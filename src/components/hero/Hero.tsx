import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowRight, Download } from 'lucide-react'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'

import Magnet from '@/components/fx/Magnet'
import { TiltCard } from '@/components/site/TiltCard'
import { AnimatedShinyText } from '@/components/ui/animated-shiny-text'
import { BorderBeam } from '@/components/ui/border-beam'
import { NumberTicker } from '@/components/ui/number-ticker'
import { ShimmerLink } from '@/components/ui/shimmer-link'
import { Spotlight } from '@/components/ui/spotlight'
import { jumpTo, STAGE_IDS } from '@/lib/jump'
import { openResume } from '@/lib/resume'
import { RESUME_URL } from '@/lib/site'

import { ChaosBoard } from './ChaosBoard'

// React Bits Aurora (WebGL). Split into its own chunk so text paints first.
const Aurora = lazy(() => import('@/components/fx/Aurora'))

const ease = [0.22, 1, 0.36, 1] as const
const SETTLE = 2.1 // seconds: when the board snaps clean and the headline straightens

/** Letters that start knocked out of place and straighten up, in time with the board. */
function MessyWord({ text }: { text: string }) {
  const reduce = useReducedMotion()
  const [settled, setSettled] = useState(!!reduce)
  useEffect(() => {
    if (reduce) return
    const t = window.setTimeout(() => setSettled(true), SETTLE * 1000)
    return () => window.clearTimeout(t)
  }, [reduce])

  return (
    <span className="inline-block whitespace-nowrap">
      {[...text].map((ch, i) => {
        const r = Math.sin(i * 12.9898 + text.length) * 43758.5453
        const f = r - Math.floor(r)
        return (
          <motion.span
            key={i}
            className="inline-block"
            initial={false}
            animate={
              settled
                ? { rotate: 0, y: 0, opacity: 1, color: 'var(--foreground)' }
                : { rotate: (f - 0.5) * 30, y: (f - 0.5) * 18, opacity: 0.7 + f * 0.3, color: 'var(--warn)' }
            }
            transition={{ type: 'spring', stiffness: 220, damping: 13, delay: settled ? i * 0.025 : 0 }}
          >
            {ch === ' ' ? ' ' : ch}
          </motion.span>
        )
      })}
    </span>
  )
}

/** Kinetic headline: each word rises out of a blur with a slight 3D flip. */
function Word({ children, i }: { children: ReactNode; i: number }) {
  return (
    <motion.span
      className="inline-block [transform-origin:50%_100%]"
      initial={{ opacity: 0, y: '0.5em', rotateX: -70, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.9, ease, delay: 0.15 + i * 0.07 }}
    >
      {children}
    </motion.span>
  )
}

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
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

const ROLES = [
  ['Data Analyst', '#2dd4bf'],
  ['Business Analyst', '#a78bfa'],
  ['BI Developer', '#ffb454'],
  ['AI Engineer', '#c6f432'],
] as const

/** All four roles, always visible; a highlight walks across them so the eye reads each one. */
function RoleLine() {
  const reduce = useReducedMotion()
  const [on, setOn] = useState(0)
  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => setOn((x) => (x + 1) % ROLES.length), 1600)
    return () => window.clearInterval(id)
  }, [reduce])
  return (
    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Roles">
      {ROLES.map(([r, c], i) => (
        <li key={r}>
          <button
            type="button"
            onClick={() => jumpTo(STAGE_IDS[i])}
            title={`Jump to ${r}`}
            className="relative inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors duration-500 hover:!border-current hover:!text-current sm:text-sm"
            style={{
              borderColor: on === i ? c : 'rgba(255,255,255,.12)',
              color: on === i ? c : 'var(--muted-foreground)',
              background: on === i ? c + '14' : 'transparent',
            }}
          >
            {r} <span aria-hidden className="opacity-60">↘</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

const STATS = [
  { value: 2, prefix: '', suffix: 'M+', label: 'Data Analyst: UPI, RuPay and IMPS payments a day analysed for fraud at NPCI' },
  { value: 15, prefix: '', suffix: '', label: 'Business Analyst: products I wrote the metric and event specs for' },
  { value: 9, prefix: '', suffix: '', label: 'BI Developer: dashboards taken to production, tracking INR 144M in POs' },
  { value: 4, prefix: '', suffix: '', label: 'AI Engineer: open-source AI tools, plus 2 document agents in production' },
]

const WORDS = ['I', 'take', 'data', 'from', '§messy', 'to', '§clear']

export function Hero() {
  const reduce = useReducedMotion()

  return (
    <section id="top" className="relative isolate overflow-hidden px-4 pt-28 pb-16 sm:px-6 sm:pt-36 lg:pb-24">
      {/* library backdrop: Aurora (React Bits) + Spotlight (Aceternity) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[780px] [mask-image:linear-gradient(to_bottom,black_45%,transparent)]"
      >
        <Suspense fallback={null}>
          <Aurora
            colorStops={['#3a5c00', '#c6f432', '#0f766e']}
            amplitude={1.1}
            blend={0.55}
            speed={0.6}
            height={0.55}
            glow={0.7}
            brightness={0.9}
            layers={1}
            opacity={0.6}
            dpr={0.5}
            mouseInteraction
          />
        </Suspense>
      </div>
      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="#c6f432" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.95fr_1.1fr] lg:gap-12">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1.5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-lime" />
              </span>
              <AnimatedShinyText className="mx-0 max-w-none font-mono text-xs text-muted-foreground [--shiny-width:80px]">
                Mumbai · open to roles and projects
              </AnimatedShinyText>
            </span>
          </Reveal>

          <h1
            className="mt-6 font-display text-[clamp(3rem,7vw,5.6rem)] leading-[1.02] font-semibold tracking-[-0.035em] [perspective:800px]"
            aria-label="I take data from raw to running."
          >
            <span aria-hidden>
              {WORDS.map((w, i) => (
                <span key={i}>
                  <Word i={i}>
                    {w === '§messy' ? (
                      <MessyWord text="raw" />
                    ) : w === '§clear' ? (
                      <span className="relative inline-block">
                        <span className="bg-[linear-gradient(110deg,var(--lime)_35%,#f4ffd0_50%,var(--lime)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent motion-safe:animate-[shine_5s_ease-in-out_3s_infinite]">
                          running.
                        </span>
                        <svg
                          viewBox="0 0 300 12"
                          preserveAspectRatio="none"
                          className="absolute -bottom-1.5 left-0 h-2.5 w-full overflow-visible text-lime"
                        >
                          <motion.path
                            d="M2 8 C 60 2, 140 2, 298 7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            initial={{ pathLength: reduce ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.9, ease, delay: SETTLE + 0.2 }}
                          />
                        </svg>
                      </span>
                    ) : (
                      w
                    )}
                  </Word>{' '}
                </span>
              ))}
            </span>
          </h1>

          <Reveal delay={0.55}>
            <RoleLine />
          </Reveal>

          <Reveal delay={0.7}>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              One person across the whole pipeline. I analyse the data, define what to measure, build the dashboards,
              and automate the rest with AI agents. I test each one until I can tell you exactly where it still fails.
            </p>
          </Reveal>

          <Reveal delay={0.85} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnet padding={60} magnetStrength={3}>
              <ShimmerLink
                href="#contact"
                background="var(--lime)"
                shimmerColor="#ffffff"
                borderRadius="14px"
                className="h-12 gap-2 px-6 text-base font-semibold text-background"
              >
                Get in touch <ArrowRight className="size-4" aria-hidden />
              </ShimmerLink>
            </Magnet>
            <Magnet padding={60} magnetStrength={3}>
              <a
                href={RESUME_URL}
                onClick={openResume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-[14px] border border-white/15 bg-black/30 px-6 text-base transition-colors hover:border-lime/50 hover:text-lime"
              >
                <Download className="size-4" aria-hidden /> Resume
              </a>
            </Magnet>
          </Reveal>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: 1.1, ease, delay: 0.3 }}
          style={{ transformPerspective: 1200 }}
          className="relative"
        >
          <div aria-hidden className="absolute -inset-8 -z-10 rounded-[2rem] bg-lime/15 blur-3xl" />
          <TiltCard className="rounded-2xl" max={6}>
            <ChaosBoard />
            <BorderBeam size={120} duration={7} colorFrom="#c6f432" colorTo="#2dd4bf" borderWidth={1.5} />
          </TiltCard>
        </motion.div>
      </div>

      <div className="relative mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border lg:mt-20 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease, delay: i * 0.08 }}
            className="group relative bg-background/95 p-5 transition-colors hover:bg-panel sm:p-6"
          >
            <div className="font-display text-[1.65rem] leading-tight font-semibold tracking-tight whitespace-nowrap sm:text-4xl">
              {s.prefix}
              <NumberTicker value={s.value} delay={0.2 + i * 0.1} className="tabular text-foreground" />
              <span className="text-lime">{s.suffix}</span>
            </div>
            <p className="mt-2 text-sm leading-snug text-muted-foreground">{s.label}</p>
            <span
              aria-hidden
              className="absolute inset-x-6 bottom-0 h-px scale-x-0 bg-lime transition-transform duration-500 group-hover:scale-x-100"
            />
          </motion.div>
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <a
          href="#pipeline"
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs text-muted-foreground transition-colors hover:text-lime"
        >
          <ArrowDown className="size-4 motion-safe:animate-bounce" aria-hidden /> follow the data through the pipeline
        </a>
      </div>
    </section>
  )
}
