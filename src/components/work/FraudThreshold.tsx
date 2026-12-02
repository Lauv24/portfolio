import { useReducedMotion } from 'motion/react'
import { ShieldCheck } from 'lucide-react'
import { useEffect, useId, useState } from 'react'

import { cn } from '@/lib/utils'

import { rng } from './studio-data'
import { Panel, PanelHead, useSeen } from './ui'

// Illustrative data, not NPCI data: 280 genuine customers and 24 fraud cases,
// each with a risk score before (b) and after (p) behavioural profiling features.
const NF = 24
function buildPoints() {
  const R = rng(20261123)
  const gauss = () => {
    let u = 0
    let v = 0
    while (u === 0) u = R()
    while (v === 0) v = R()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const clamp = (v: number) => Math.max(1, Math.min(99, v))
  const pts: { f: boolean; jy: number; b: number; p: number }[] = []
  for (let i = 0; i < 280; i++) {
    const z = gauss()
    pts.push({ f: false, jy: R(), b: clamp(40 + 17 * z), p: clamp(31 + 12 * z) })
  }
  for (let i = 0; i < NF; i++) {
    const z = gauss()
    pts.push({ f: true, jy: R(), b: clamp(66 + 17 * z), p: clamp(73 + 14 * z) })
  }
  return pts
}

const PTS = buildPoints()
const fx = (s: number) => 24 + s * 7.5
const COLOR = { good: '#7c8594', fp: 'var(--warn)', caught: 'var(--lime)', missed: 'var(--bad)' }

export function FraudThreshold() {
  const reduce = useReducedMotion()
  const pts = PTS
  const [th, setTh] = useState(55)
  const [prof, setProf] = useState(false)
  const [ref, seen] = useSeen<HTMLDivElement>(0.4)
  const sliderId = useId()

  // on first view the threshold sweeps down from 80 to 55, so you see the trade-off move
  useEffect(() => {
    if (!seen || reduce) return
    let v = 81
    const t = window.setInterval(() => {
      v -= 1
      setTh(v)
      if (v <= 55) window.clearInterval(t)
    }, 28)
    return () => window.clearInterval(t)
  }, [seen, reduce])

  const mode = prof ? 'p' : 'b'
  const calc = (m: 'b' | 'p') => {
    let caught = 0
    let fp = 0
    pts.forEach((p) => {
      if (p[m] > th) {
        if (p.f) caught++
        else fp++
      }
    })
    return { caught, fp }
  }
  const c = calc(mode)
  const base = calc('b')
  const flagged = c.caught + c.fp
  const caughtPct = Math.round((c.caught / NF) * 100)
  const cut = base.fp ? Math.round(((base.fp - c.fp) / base.fp) * 100) : 0

  return (
    <Panel ref={ref} className="mt-8 p-5 sm:p-6">
      <PanelHead icon={<ShieldCheck />} title="Fraud threshold">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <span className="relative inline-flex">
            <input type="checkbox" checked={prof} onChange={(e) => setProf(e.target.checked)} className="peer sr-only" />
            <span className="h-6 w-11 rounded-full bg-white/15 transition-colors peer-checked:bg-lime peer-focus-visible:outline-2 peer-focus-visible:outline-lime" />
            <span className="absolute top-1 left-1 size-4 rounded-full bg-white transition-transform peer-checked:translate-x-5 peer-checked:bg-background" />
          </span>
          Add behavioural profiling features
        </label>
      </PanelHead>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <label htmlFor={sliderId} className="text-sm text-muted-foreground">
          Flag anything scoring above
        </label>
        <input
          id={sliderId}
          type="range"
          min={10}
          max={95}
          value={th}
          onChange={(e) => setTh(+e.target.value)}
          className="h-2 flex-1 cursor-pointer accent-[var(--lime)]"
        />
        <b className="w-10 font-display text-2xl text-lime tabular">{th}</b>
      </div>

      <div className="mt-4 overflow-x-auto">
        <svg viewBox="0 0 800 270" role="img" aria-label="Scatter of good customers and fraud by risk score" className="h-auto w-full min-w-[34rem]">
          <text x={24} y={18} className="fill-muted-foreground text-[12px]">
            low risk score
          </text>
          <text x={776} y={18} textAnchor="end" className="fill-muted-foreground text-[12px]">
            high risk score
          </text>
          <text x={24} y={166} className="fill-muted-foreground font-mono text-[11px]">
            GENUINE ↑ · FRAUD ↓
          </text>
          <line x1={24} x2={776} y1={172} y2={172} stroke="rgba(255,255,255,.1)" />
          <rect x={fx(th)} y={26} width={Math.max(0, 776 - fx(th))} height={236} fill="rgba(198,244,50,.05)" />
          <line x1={fx(th)} x2={fx(th)} y1={26} y2={262} stroke="var(--lime)" strokeWidth={2} strokeDasharray="4 4" />
          {pts.map((p, k) => {
            const s = p[mode]
            const above = s > th
            const cls = p.f ? (above ? 'caught' : 'missed') : above ? 'fp' : 'good'
            const y = p.f ? 190 + p.jy * 62 : 32 + p.jy * 128
            return (
              <circle
                key={k}
                r={p.f ? 5.2 : 3.6}
                cx={0}
                cy={0}
                fill={COLOR[cls]}
                opacity={cls === 'good' ? 0.55 : 1}
                style={{ transform: `translate(${fx(s)}px, ${y}px)`, transition: reduce ? undefined : 'transform .6s cubic-bezier(.22,1,.36,1), fill .25s' }}
              />
            )
          })}
        </svg>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        {[
          [COLOR.good, 'good customer'],
          [COLOR.fp, 'good customer flagged (false positive)'],
          [COLOR.caught, 'fraud caught'],
          [COLOR.missed, 'fraud missed'],
        ].map(([col, l]) => (
          <li key={l} className="flex items-center gap-1.5">
            <i className="size-2.5 rounded-full" style={{ background: col }} />
            {l}
          </li>
        ))}
      </ul>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          [caughtPct + '%', 'of fraud caught', 'text-lime'],
          [String(c.fp), 'good customers flagged', 'text-warn'],
          [String(flagged), 'cases to review', ''],
          [(flagged ? Math.round((c.caught / flagged) * 100) : 0) + '%', 'of flags are real fraud', ''],
        ].map(([v, l, tone]) => (
          <div key={l} className="rounded-xl border border-white/10 bg-black/25 px-4 py-3">
            <b className={cn('block font-display text-2xl font-semibold tabular', tone)}>{v}</b>
            <span className="text-xs text-muted-foreground">{l}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-muted-foreground">
        At <b className="text-foreground">{th}</b> you catch <b className="text-foreground">{caughtPct}%</b> of fraud and flag{' '}
        <b className="text-foreground">{c.fp}</b> good customers.{' '}
        {prof ? (
          <>
            Profiling features move genuine customers away from the threshold:{' '}
            <b className="text-lime">{cut > 0 ? `${cut}% fewer` : 'no change in'}</b> false positives than without them at this setting.
          </>
        ) : (
          'Raise the threshold and fewer good customers are flagged, but more fraud gets through. Then switch on the profiling features.'
        )}
      </p>
    </Panel>
  )
}
