import { motion } from 'motion/react'

export type ChartType = 'bars' | 'line' | 'donut' | 'funnel'

export function nf(v: number) {
  const a = Math.abs(v)
  if (a >= 100000) return (v / 100000).toFixed(1) + 'L'
  if (a >= 1000) return (v / 1000).toFixed(1) + 'K'
  return (Math.round(v * 10) / 10).toString()
}

const W = 420
const H = 220
const PL = 12
const PR = 12
const PT = 18
const PB = 30
const IW = W - PL - PR
const IH = H - PT - PB
const DONUT = ['var(--lime)', 'var(--ok)', 'var(--warn)', '#7c8594', 'var(--bad)']
const grow = { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const }

/** Small SVG charts drawn from sample data. Bars grow, lines draw, donuts sweep. */
export function MiniChart({ type, labels, vals, title }: { type: ChartType; labels: string[]; vals: number[]; title: string }) {
  const mx = Math.max(...vals, 1) * 1.18
  const key = type + labels.join() + vals.join()

  return (
    <svg key={key} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${labels.map((l, i) => `${l} ${nf(vals[i])}`).join(', ')}`} className="mx-auto h-auto max-h-64 w-full">
      {type !== 'donut' &&
        type !== 'funnel' &&
        [0, 1, 2, 3].map((i) => (
          <line key={i} x1={PL} x2={W - PR} y1={PT + (IH * i) / 3} y2={PT + (IH * i) / 3} stroke="rgba(255,255,255,.07)" />
        ))}

      {type === 'bars' &&
        vals.map((v, k) => {
          const g = IW / vals.length
          const bw = g * 0.6
          const h = (v / mx) * IH
          const x = PL + g * k + (g - bw) / 2
          const y = PT + IH - h
          return (
            <g key={k}>
              <motion.rect
                x={x}
                width={bw}
                rx={4}
                fill={k % 2 ? 'var(--lime)' : '#a3c52a'}
                initial={{ y: PT + IH, height: 0 }}
                animate={{ y, height: h }}
                transition={{ ...grow, delay: k * 0.04 }}
              />
              <text x={x + bw / 2} y={y - 5} textAnchor="middle" className="fill-foreground text-[11px] font-medium">
                {nf(v)}
              </text>
              <text x={x + bw / 2} y={H - 10} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                {labels[k]}
              </text>
            </g>
          )
        })}

      {type === 'line' &&
        (() => {
          const pts = vals.map((v, k) => [PL + (IW * k) / Math.max(1, vals.length - 1), PT + IH - (v / mx) * IH])
          const d = 'M' + pts.map((p) => p.join(' ')).join(' L')
          const area = `${d} L${pts[pts.length - 1][0]} ${PT + IH} L${pts[0][0]} ${PT + IH}Z`
          return (
            <g>
              <defs>
                <linearGradient id="mc-area" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--lime)" stopOpacity=".28" />
                  <stop offset="1" stopColor="var(--lime)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path d={area} fill="url(#mc-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }} />
              <motion.path
                d={d}
                fill="none"
                stroke="var(--lime)"
                strokeWidth={2.5}
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
              />
              {pts.map((p, k) => (
                <circle key={k} cx={p[0]} cy={p[1]} r={3} className="fill-background" stroke="var(--lime)" strokeWidth={2} />
              ))}
              {labels.map((l, k) =>
                k % Math.ceil(labels.length / 6) === 0 ? (
                  <text key={k} x={pts[k][0]} y={H - 10} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                    {l}
                  </text>
                ) : null,
              )}
            </g>
          )
        })()}

      {type === 'donut' &&
        (() => {
          const tot = vals.reduce((a, b) => a + b, 0) || 1
          const C = 2 * Math.PI * 62
          let acc = 0
          return (
            <g>
              <g transform="translate(120 110) rotate(-90)">
                {vals.map((v, k) => {
                  const len = (v / tot) * C
                  const off = -acc
                  acc += len
                  return (
                    <motion.circle
                      key={k}
                      r={62}
                      fill="none"
                      strokeWidth={26}
                      stroke={DONUT[k % 5]}
                      strokeDashoffset={off}
                      initial={{ strokeDasharray: `0 ${C}` }}
                      animate={{ strokeDasharray: `${len} ${C - len}` }}
                      transition={{ ...grow, delay: k * 0.08 }}
                    />
                  )
                })}
              </g>
              {labels.map((l, k) => (
                <g key={k}>
                  <rect x={240} y={50 + k * 30} width={12} height={12} rx={3} fill={DONUT[k % 5]} />
                  <text x={260} y={61 + k * 30} className="fill-foreground text-[13px]">
                    {l} <tspan className="fill-muted-foreground">{Math.round((vals[k] / tot) * 100)}%</tspan>
                  </text>
                </g>
              ))}
            </g>
          )
        })()}

      {type === 'funnel' &&
        vals.map((v, k) => {
          const rowH = IH / vals.length
          const w = (v / vals[0]) * (IW - 70)
          const y = PT + k * rowH
          return (
            <g key={k}>
              <motion.rect
                x={PL}
                y={y}
                height={rowH - 10}
                rx={6}
                fill="var(--lime)"
                opacity={1 - k * 0.16}
                initial={{ width: 0 }}
                animate={{ width: w }}
                transition={{ ...grow, delay: k * 0.08 }}
              />
              <text x={PL + 10} y={y + (rowH - 10) / 2 + 4} className="fill-background text-[12px] font-semibold">
                {labels[k]}
              </text>
              <text x={PL + w + 8} y={y + (rowH - 10) / 2 + 4} className="fill-foreground text-[12px]">
                {v}
              </text>
            </g>
          )
        })}
    </svg>
  )
}
