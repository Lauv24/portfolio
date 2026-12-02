import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { ease, useLive } from './kit'

/** Ticks while `on`; stops the moment the visual leaves the screen. */
function useTick(on: boolean, ms: number) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!on) return
    const id = window.setInterval(() => setT((x) => x + 1), ms)
    return () => window.clearInterval(id)
  }, [on, ms])
  return t
}

const play = (on: boolean) => ({ animationPlayState: on ? 'running' : 'paused' }) as const

/* ---------------- 02 Automate: documents through a scanner into rows ---------------- */

const DOCS = [
  { id: 'PO-4471', who: 'Acme Infra', amt: '₹4,20,000' },
  { id: 'INV-0932', who: 'Northwind', amt: '₹68,500' },
  { id: 'PO-4471', who: 'Acme Infra', amt: '₹4,20,000', dup: true },
  { id: 'INV-0933', who: 'Blue Fern', amt: '₹1,12,800' },
  { id: 'PO-4480', who: 'Orbit Labs', amt: '₹2,75,000' },
]

export function AutomateViz() {
  const [ref, live] = useLive<HTMLDivElement>()
  const t = useTick(live, 1600)
  const cur = DOCS[t % DOCS.length]
  const done = Array.from({ length: Math.min(t, 8) }, (_, k) => DOCS[(t - 1 - k + DOCS.length * 4) % DOCS.length]).filter((d) => !d.dup).slice(0, 3)
  return (
    <div ref={ref} className="grid h-full grid-cols-[1fr_1.4fr] gap-3 font-mono text-[11px]">
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/40">
        <span className="absolute top-2 left-3 text-muted-foreground">inbox</span>
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#2dd4bf] shadow-[0_0_18px_4px_rgba(45,212,191,.5)]" />
        <AnimatePresence mode="popLayout">
          <motion.div
            key={t}
            initial={{ y: -90, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.7, ease }}
            className="absolute inset-x-5 top-[calc(50%-2.6rem)] rounded-lg border border-white/15 bg-panel-2 p-2.5"
          >
            <b className="block text-foreground">{cur.id}</b>
            <span className="block text-muted-foreground">{cur.who}</span>
            <span className="mt-1 block h-1 w-3/4 rounded bg-white/10" />
            <span className="mt-1 block h-1 w-1/2 rounded bg-white/10" />
            {cur.dup && (
              <motion.span
                initial={{ scale: 1.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 400, damping: 18 }}
                className="absolute top-2 right-2 -rotate-12 rounded border border-bad px-1 text-[10px] font-semibold text-bad"
              >
                DUPLICATE
              </motion.span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="rounded-xl border border-white/10 bg-black/40 p-3">
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 border-b border-white/10 pb-1.5 text-muted-foreground">
          <span>doc</span>
          <span>client</span>
          <span>amount</span>
        </div>
        <ul>
          <AnimatePresence initial={false}>
            {done.map((d, k) => (
              <motion.li
                key={`${t}-${k}-${d.id}`}
                layout
                initial={{ opacity: 0, x: -16, backgroundColor: 'rgba(45,212,191,.25)' }}
                animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(45,212,191,0)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-[1fr_1fr_auto] gap-2 border-b border-white/5 py-1.5"
              >
                <span className="text-[#2dd4bf]">{d.id}</span>
                <span className="truncate text-muted-foreground">{d.who}</span>
                <span>{d.amt}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p className="mt-2 text-[10px] text-muted-foreground/70">sample documents · FY split + duplicate block</p>
      </div>
    </div>
  )
}

/* ---------------- 03 Build: tiles that assemble into a dashboard ---------------- */

const TILES = [
  { c: 'col-span-2', k: 'kpi', v: '₹144M', l: 'active POs' },
  { c: '', k: 'kpi', v: '30+', l: 'clients' },
  { c: '', k: 'spark' },
  { c: 'col-span-2', k: 'bars' },
  { c: 'col-span-3', k: 'line' },
] as const

const SCATTER = [
  [-60, -40, -14],
  [70, -50, 18],
  [-80, 30, 10],
  [60, 50, -12],
  [0, 80, 6],
]

export function BuildViz() {
  const [ref, live] = useLive<HTMLDivElement>()
  const t = useTick(live, 2600)
  const built = t % 3 !== 2
  return (
    <div ref={ref} className="grid h-full grid-cols-3 grid-rows-[1fr_1fr_1.2fr] gap-2 font-mono text-[11px]">
      {TILES.map((tile, i) => (
        <motion.div
          key={i}
          className={`${tile.c} relative overflow-hidden rounded-xl border border-white/10 bg-black/40 p-2.5`}
          animate={
            built
              ? { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
              : { x: SCATTER[i][0], y: SCATTER[i][1], rotate: SCATTER[i][2], opacity: 0.25, scale: 0.85 }
          }
          transition={{ type: 'spring', stiffness: 160, damping: 18, delay: built ? i * 0.07 : 0 }}
        >
          {tile.k === 'kpi' && (
            <>
              <b className="block font-display text-xl text-warn sm:text-2xl">{tile.v}</b>
              <span className="text-muted-foreground">{tile.l}</span>
            </>
          )}
          {tile.k === 'spark' && (
            <svg viewBox="0 0 60 30" className="h-full w-full" aria-hidden>
              <path d="M0 24 L10 20 L20 22 L30 12 L40 15 L50 6 L60 8" fill="none" stroke="var(--warn)" strokeWidth="2" />
            </svg>
          )}
          {tile.k === 'bars' && (
            <div className="flex h-full items-end gap-1">
              {[40, 65, 50, 80, 58, 92, 70].map((h, j) => (
                <span key={j} className="flex-1 rounded-t bg-warn/70" style={{ height: `${h}%` }} />
              ))}
            </div>
          )}
          {tile.k === 'line' && (
            <svg viewBox="0 0 200 50" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
              <path d="M0 40 C30 38 40 20 70 24 S120 10 140 16 S180 4 200 6 L200 50 L0 50Z" fill="rgba(255,180,84,.15)" />
              <path d="M0 40 C30 38 40 20 70 24 S120 10 140 16 S180 4 200 6" fill="none" stroke="var(--warn)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  )
}

/* ---------------- 04 Detect: a radar sweep over transactions ---------------- */

// angle in degrees (0 = 12 o'clock, clockwise), radius 0..1
const DOTS = Array.from({ length: 26 }, (_, i) => {
  const a = (i * 137.5) % 360
  const r = 0.25 + ((i * 53) % 70) / 100
  return { a, r, bad: i % 9 === 4 }
})
const SWEEP = 4 // seconds per turn

export function DetectViz() {
  const [ref, live] = useLive<HTMLDivElement>()
  return (
    <div ref={ref} className="grid h-full grid-cols-[1.3fr_1fr] items-center gap-3 font-mono text-[11px]">
      <div className="relative mx-auto aspect-square w-full max-w-64">
        <div className="absolute inset-0 rounded-full border border-bad/25 bg-[radial-gradient(circle,rgba(255,107,107,.08),transparent_70%)]" />
        <div className="absolute inset-[18%] rounded-full border border-bad/15" />
        <div className="absolute inset-[36%] rounded-full border border-bad/15" />
        <div className="absolute inset-x-1/2 inset-y-0 w-px bg-bad/10" />
        <div className="absolute inset-y-1/2 inset-x-0 h-px bg-bad/10" />
        <div
          className="absolute inset-0 animate-[spin_4s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_75%,rgba(255,107,107,.5))]"
          style={play(live)}
        />
        {DOTS.map((d, i) => {
          const rad = (d.a * Math.PI) / 180
          const x = 50 + Math.sin(rad) * d.r * 46
          const y = 50 - Math.cos(rad) * d.r * 46
          return (
            <span
              key={i}
              className={`absolute size-1.5 -translate-1/2 rounded-full ${d.bad ? 'size-2.5 bg-bad' : 'bg-foreground/70'} animate-[blip_4s_linear_infinite]`}
              style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(d.a / 360) * SWEEP}s`, ...play(live) }}
            />
          )
        })}
      </div>
      <div className="grid gap-2">
        <div className="rounded-lg border border-white/10 bg-black/40 p-2.5">
          <b className="block font-display text-xl text-foreground">1.5–2M</b>
          <span className="text-muted-foreground">transactions a day</span>
        </div>
        <div className="rounded-lg border border-bad/30 bg-bad/10 p-2.5 text-bad">
          <b className="block">3 flagged</b>
          <span className="opacity-80">velocity · new device · odd hour</span>
        </div>
        <p className="text-[10px] text-muted-foreground/70">illustrative, not NPCI data</p>
      </div>
    </div>
  )
}

/* ---------------- Spec: a vague ask becomes a spec a developer can build ---------------- */

const SPEC: [string, string][] = [
  ['metric', 'Weekly active sites'],
  ['event', 'asset_scanned'],
  ['logic', 'distinct site_id, last 7 days'],
  ['chart', 'line, split by product'],
  ['owner', 'dev → UAT → prod'],
]

export function SpecViz() {
  const [ref, live] = useLive<HTMLDivElement>()
  const t = useTick(live, 900)
  const step = t % (SPEC.length + 4) // fill five rows, hold, restart
  const filled = Math.min(step, SPEC.length)
  const signed = step >= SPEC.length + 1
  return (
    <div ref={ref} className="grid h-full content-center items-center gap-3 font-mono text-[11px] sm:grid-cols-[0.8fr_1.4fr] sm:gap-4">
      <motion.div
        animate={{ rotate: signed ? -2 : -6, opacity: signed ? 0.45 : 1 }}
        transition={{ duration: 0.6, ease }}
        className="rounded-xl border border-white/15 bg-panel-2 p-2.5 text-muted-foreground sm:p-3"
      >
        <span className="text-[10px] tracking-wider text-[#a78bfa] uppercase">the ask</span>
        <p className="mt-1 font-sans text-xs leading-snug text-foreground sm:mt-2 sm:text-sm">"Can we see how much people use the app?"</p>
      </motion.div>
      <div className="relative rounded-xl border border-white/10 bg-black/40 p-3">
        <div className="flex justify-between text-muted-foreground">
          <span>spec · usage v1</span>
          <AnimatePresence>
            {signed && (
              <motion.span
                initial={{ scale: 1.8, opacity: 0, rotate: -12 }}
                animate={{ scale: 1, opacity: 1, rotate: -6 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                className="rounded border border-ok px-1 text-[10px] font-semibold text-ok"
              >
                SIGNED OFF
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <ul className="mt-2 grid gap-1 sm:gap-1.5">
          {SPEC.map(([k, v], i) => (
            <li key={k} className="grid grid-cols-[3.5rem_1fr] gap-2 border-b border-white/5 pb-1.5">
              <span className="text-muted-foreground">{k}</span>
              <motion.span
                className="truncate text-[#a78bfa]"
                animate={{ opacity: i < filled ? 1 : 0, x: i < filled ? 0 : -8 }}
                transition={{ duration: 0.4, ease }}
              >
                {v}
              </motion.span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] text-muted-foreground/70">sample spec</p>
      </div>
    </div>
  )
}
