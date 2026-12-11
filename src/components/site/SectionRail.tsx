import { AnimatePresence, motion } from 'motion/react'
import { ChevronUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { jumpTo, onStageChanged, STAGE_IDS } from '@/lib/jump'
import { cn } from '@/lib/utils'

/** Where you are, always on screen, and one click to anywhere else. Dots on the right on laptops, a pill at the bottom on phones. */

const ITEMS = [
  { id: 'top', label: 'Intro', color: '#eceef1' },
  { id: 'analyst', label: 'Data Analyst', color: '#2dd4bf' },
  { id: 'ba', label: 'Business Analyst', color: '#a78bfa' },
  { id: 'bi', label: 'BI Developer', color: '#ffb454' },
  { id: 'ai', label: 'AI Engineer', color: '#c6f432' },
  { id: 'toolbox', label: 'Toolbox', color: '#eceef1' },
  { id: 'experience', label: 'Experience', color: '#eceef1' },
  { id: 'contact', label: 'Contact', color: '#c6f432' },
] as const

// the page landmarks, in order; the pipeline maps to whichever stage is showing
const MARKS = ['top', 'pipeline', 'toolbox', 'experience', 'contact']
const PILL_HINT_KEY = 'mg-jump-pill-hint-seen'

function useCurrent() {
  const [mark, setMark] = useState('top')
  const [stage, setStage] = useState(0)
  const [past, setPast] = useState(false)
  useEffect(() => onStageChanged(setStage), [])
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const line = window.innerHeight * 0.45
      let m = 'top'
      for (const id of MARKS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) m = id
      }
      // the contact anchor sits low on the last screen, so the page bottom counts as contact
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) m = 'contact'
      setMark(m)
      setPast(window.scrollY > window.innerHeight * 0.6)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])
  const id = mark === 'pipeline' ? STAGE_IDS[stage] : mark
  return { index: Math.max(0, ITEMS.findIndex((x) => x.id === id)), past }
}

export function SectionRail() {
  const { index, past } = useCurrent()
  const [menu, setMenu] = useState(false)
  const [hint, setHint] = useState(false)
  const hintTimer = useRef(0)
  const cur = ITEMS[index]

  // first visit on a phone: point at the pill once, the first time it appears (laptops get the note on the nav button)
  useEffect(() => {
    if (!past) return
    if (matchMedia('(min-width: 1024px)').matches || localStorage.getItem(PILL_HINT_KEY)) return
    localStorage.setItem(PILL_HINT_KEY, '1')
    setHint(true)
    hintTimer.current = window.setTimeout(() => setHint(false), 5000)
    return () => window.clearTimeout(hintTimer.current)
  }, [past])

  const go = (id: string) => {
    setMenu(false)
    setHint(false)
    jumpTo(id)
  }

  return (
    <>
      {/* laptops: labelled dots on the right edge */}
      <motion.nav
        aria-label="Sections"
        initial={false}
        animate={{ opacity: past ? 1 : 0, x: past ? 0 : 12 }}
        transition={{ duration: 0.4 }}
        className={cn('group/rail fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 lg:block', !past && 'pointer-events-none')}
      >
        <ul className="flex flex-col items-end gap-1 rounded-2xl py-2 pr-1 pl-3 transition-colors group-hover/rail:bg-background/70 group-hover/rail:backdrop-blur-xl">
          {ITEMS.map((it, i) => {
            const on = i === index
            return (
              <li key={it.id}>
                <button
                  type="button"
                  onClick={() => go(it.id)}
                  aria-current={on ? 'location' : undefined}
                  className="flex min-h-7 items-center gap-3 rounded-lg py-0.5 pr-1 pl-2 text-right"
                >
                  <span
                    className={cn(
                      'text-xs whitespace-nowrap transition-all duration-300',
                      on ? 'opacity-100' : 'translate-x-1 opacity-0 group-hover/rail:translate-x-0 group-hover/rail:opacity-100',
                    )}
                    style={{ color: on ? it.color : 'var(--muted-foreground)' }}
                  >
                    {it.label}
                  </span>
                  <span
                    className="block rounded-full transition-all duration-300"
                    style={{
                      width: on ? 10 : 6,
                      height: on ? 10 : 6,
                      background: on ? it.color : 'rgba(255,255,255,.25)',
                      boxShadow: on ? `0 0 12px 2px ${it.color}66` : 'none',
                    }}
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </motion.nav>

      {/* phones and tablets: a pill that says where you are and opens the list */}
      <motion.div
        initial={false}
        animate={{ opacity: past ? 1 : 0, y: past ? 0 : 20 }}
        transition={{ duration: 0.35 }}
        className={cn('fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:hidden', !past && 'pointer-events-none')}
      >
        <div className="relative">
          <AnimatePresence>
            {hint && !menu && (
              <motion.button
                type="button"
                onClick={() => {
                  setHint(false)
                  setMenu(true)
                }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute bottom-full left-1/2 mb-3 w-60 -translate-x-1/2 rounded-xl border border-lime/40 bg-background/95 px-3 py-2.5 text-center text-xs leading-relaxed text-muted-foreground shadow-xl backdrop-blur-xl"
              >
                <b className="block text-sm font-medium text-foreground">Short on time?</b>
                Tap <span className="text-lime">Jump</span> to skip to any section.
                <span aria-hidden className="absolute -bottom-[6px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-r border-b border-lime/40 bg-background" />
              </motion.button>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {menu && (
              <motion.ul
                id="section-menu"
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className="absolute bottom-full left-1/2 mb-2 w-64 -translate-x-1/2 rounded-2xl border border-white/10 bg-background/95 p-1.5 shadow-2xl backdrop-blur-xl"
              >
                {ITEMS.map((it, i) => (
                  <li key={it.id}>
                    <button
                      type="button"
                      onClick={() => go(it.id)}
                      className={cn('flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm', i === index ? 'bg-white/5' : 'hover:bg-white/5')}
                    >
                      <span className="size-2 rounded-full" style={{ background: it.color }} />
                      <span className={i === index ? 'text-foreground' : 'text-muted-foreground'}>{it.label}</span>
                      {i === index && <span className="ml-auto font-mono text-[10px] text-muted-foreground">you are here</span>}
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => {
              setHint(false)
              setMenu((m) => !m)
            }}
            aria-expanded={menu}
            aria-controls="section-menu"
            className="flex min-h-11 items-center gap-2.5 rounded-full border border-white/10 bg-background/85 py-2 pr-3 pl-4 text-sm shadow-[0_10px_30px_-10px_rgb(0_0_0/0.9)] backdrop-blur-xl"
          >
            <span className="size-2 rounded-full" style={{ background: cur.color, boxShadow: `0 0 10px ${cur.color}` }} />
            <span className="font-medium">{cur.label}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {index + 1}/{ITEMS.length}
            </span>
            <span className="ml-1 flex items-center gap-1 border-l border-white/10 pl-2.5 text-xs text-lime">
              Jump <ChevronUp className={cn('size-3.5 transition-transform', menu && 'rotate-180')} aria-hidden />
            </span>
          </button>
        </div>
      </motion.div>
    </>
  )
}
