import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

// three.js + React Three Fiber live in their own chunk, fetched only as you approach.
const DataCubeScene = lazy(() => import('./DataCubeScene'))

const STEPS = [
  {
    k: '01 · scattered',
    title: 'Numbers live in inboxes, scans and three databases.',
    body: 'POs arrive as PDFs and phone photos. Revenue sits across Supabase and two MySQL databases, split over two business entities. Nobody trusts the total.',
  },
  {
    k: '02 · validated',
    title: 'Every row is read, checked and placed.',
    body: 'Documents are classified by content, duplicates are blocked, financial years are split by rule. Nothing gets typed in by hand.',
  },
  {
    k: '03 · one source of truth',
    title: 'One Billing Master, refreshed every 15 minutes.',
    body: 'Three production databases merged into one view, feeding the dashboards that track INR 144M in active purchase orders.',
  },
]

function useIsSmall() {
  const [small, setSmall] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 767px)')
    const on = () => setSmall(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return small
}

/** True once the hero intro is over and the browser is idle. The 3D scene is built then (it sleeps until
 * scrolled to), so neither the intro nor the scroll ever pays for its shader compile. */
function useAfterIntro(ms = 3800) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let idle = 0
    const t = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => setOk(true), { timeout: 1500 })
      else setOk(true)
    }, ms)
    // someone already well down the page should not wait
    const early = () => {
      if (window.scrollY > 500) setOk(true)
    }
    window.addEventListener('scroll', early, { passive: true })
    return () => {
      window.clearTimeout(t)
      if (idle) window.cancelIdleCallback(idle)
      window.removeEventListener('scroll', early)
    }
  }, [ms])
  return ok
}

/** Cinematic scroll moment: scattered data blocks fly into a glass cube and become a chart. */
export function DataCube() {
  const reduce = useReducedMotion()
  const small = useIsSmall()
  const section = useRef<HTMLElement>(null)
  const afterIntro = useAfterIntro()
  const visible = useInView(section, { margin: '100px 0px 100px 0px' })
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const scrolled = useTransform(scrollYProgress, [0.05, 0.85], [0, 1], { clamp: true })
  const settled = useMotionValue(1)
  const progress = reduce ? settled : scrolled

  const [step, setStep] = useState(reduce ? 2 : 0)
  useEffect(() => {
    if (reduce) return
    return scrolled.on('change', (v) => setStep(v < 0.33 ? 0 : v < 0.72 ? 1 : 2))
  }, [scrolled, reduce])

  const bar = useTransform(scrolled, [0, 1], ['0%', '100%'])

  return (
    <section
      ref={section}
      aria-label="How scattered data becomes one source of truth (illustration)"
      className={cn('relative', reduce ? 'h-auto py-24' : 'h-[220vh] sm:h-[300vh] md:h-[340vh]')}
    >
      <div className={cn('overflow-hidden', reduce ? 'relative min-h-[80vh]' : 'sticky top-0 h-dvh')}>
        {/* the 3D scene */}
        <div className="absolute inset-0 max-md:top-[42%] max-md:bottom-[6%] md:left-[30%]">
          {afterIntro && (
            <Suspense fallback={null}>
              <DataCubeScene progress={progress} active={visible} cheap={small} />
            </Suspense>
          )}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,transparent_30%,var(--background)_78%)] max-md:bg-[linear-gradient(to_bottom,var(--background)_0%,transparent_30%,transparent_60%,var(--background)_100%)]"
        />

        {/* captions */}
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pt-24 pb-10 sm:px-6 md:justify-center md:pt-0 md:pb-0">
          <div className="max-w-md">
            <p className="font-mono text-xs tracking-wider text-lime uppercase">how it comes together</p>
            {reduce ? (
              <ol className="mt-4 space-y-6">
                {STEPS.map((s) => (
                  <li key={s.k}>
                    <p className="font-mono text-xs text-muted-foreground">{s.k}</p>
                    <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">{s.title}</h2>
                    <p className="mt-2 text-muted-foreground">{s.body}</p>
                  </li>
                ))}
              </ol>
            ) : (
            <div className="relative mt-4 min-h-[19rem] sm:min-h-[17rem]">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s.k}
                  initial={false}
                  animate={{
                    opacity: step === i ? 1 : 0,
                    y: step === i ? 0 : step > i ? -24 : 24,
                    filter: step === i ? 'blur(0px)' : 'blur(6px)',
                  }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                  aria-hidden={step !== i}
                >
                  <p className="font-mono text-xs text-muted-foreground">{s.k}</p>
                  <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
                    {s.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{s.body}</p>
                </motion.div>
              ))}
            </div>
            )}
          </div>

          {/* progress rail */}
          {!reduce && (
            <div className="mt-8 flex max-w-md items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span>scroll</span>
              <div className="h-px flex-1 bg-white/10">
                <motion.div className="h-px bg-lime" style={{ width: bar }} />
              </div>
              <span>{['scattered', 'validated', 'one source'][step]}</span>
            </div>
          )}
          <p className="absolute right-4 bottom-4 font-mono text-[10px] text-muted-foreground/70 sm:right-6">
            illustration · sample data
          </p>
        </div>
      </div>
    </section>
  )
}
