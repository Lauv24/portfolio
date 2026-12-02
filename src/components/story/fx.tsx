import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*$@<>/=+'

/**
 * Text that arrives as random characters and resolves left to right.
 * The real word keeps its own space in the layout (invisible), and the
 * scrambled copy sits on top of it, so nothing reflows while it runs.
 */
export function Scramble({ text, start, delay = 0, duration = 700 }: { text: string; start: boolean; delay?: number; duration?: number }) {
  const reduce = useReducedMotion()
  const [out, setOut] = useState(text)

  useEffect(() => {
    if (!start || reduce) return
    let raf = 0
    let last = 0
    const t0 = performance.now() + delay
    const tick = (now: number) => {
      const p = (now - t0) / duration
      if (p < 0) {
        raf = requestAnimationFrame(tick)
        return
      }
      if (now - last > 45 || p >= 1) {
        last = now
        setOut(
          [...text]
            .map((ch, i) => (ch === ' ' || i / text.length < p ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
            .join(''),
        )
      }
      if (p < 1) raf = requestAnimationFrame(tick)
      else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [start, reduce, text, delay, duration])

  return (
    <span className="relative inline-block">
      <span className="invisible">{text}</span>
      <span aria-hidden className="absolute inset-0 whitespace-nowrap">
        {out}
      </span>
    </span>
  )
}

const NUM = /\d[\d,]*(?:\.\d+)?/g

/**
 * Counts every number inside a string up from zero the first time it is seen,
 * keeping the rest of the text ("INR 144M", "22/23", "1.5–2M") as it is.
 * Writes straight to the DOM, so it costs no React renders while it runs.
 */
export function CountUp({ value, duration = 1.4 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const animated = !reduce && NUM.test(value)
  NUM.lastIndex = 0

  useEffect(() => {
    const el = ref.current
    if (!el || !animated) return
    const nums = [...value.matchAll(NUM)].map((m) => {
      const raw = m[0]
      return { raw, n: parseFloat(raw.replace(/,/g, '')), dp: raw.split('.')[1]?.length ?? 0, comma: raw.includes(',') }
    })
    const render = (p: number) => {
      let k = 0
      el.textContent = value.replace(NUM, () => {
        const x = nums[k++]
        const v = x.n * p
        const s = v.toFixed(x.dp)
        return x.comma ? Number(s).toLocaleString('en-US', { minimumFractionDigits: x.dp }) : s
      })
    }
    if (!seen) {
      render(0)
      return
    }
    const c = animate(0, 1, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: render })
    return () => c.stop()
  }, [seen, animated, value, duration])

  // The invisible copy holds the final width, so the count-up never re-wraps text
  // and shifts the page while someone is scrolling to a section below.
  return (
    <span className="inline-grid tabular-nums">
      <span aria-hidden className="invisible [grid-area:1/1]">
        {value}
      </span>
      <span ref={ref} className="[grid-area:1/1]">
        {value}
      </span>
    </span>
  )
}
