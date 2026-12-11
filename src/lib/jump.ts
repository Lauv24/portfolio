/**
 * Smooth jump to a section that lands exactly on its label.
 *
 * The browser's own smooth scroll picks its end point once, at the start. On this page
 * sections above the target keep changing height while you scroll past them (scroll-driven
 * scenes, count-ups, content fading in), so that end point drifts and the jump overshoots,
 * hiding the heading under the nav. Here the target is measured again on every frame,
 * then checked for a short while after arriving in case anything above it is still settling.
 */

let run = 0

/** Where the page must scroll to so the element sits just below the fixed nav. */
function targetY(el: HTMLElement) {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  const max = document.documentElement.scrollHeight - window.innerHeight
  return Math.max(0, Math.min(max, window.scrollY + el.getBoundingClientRect().top - pad - margin))
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const set = (y: number) => window.scrollTo({ top: y, behavior: 'instant' })

export function jumpTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const me = ++run
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // stop if the reader takes over the scroll themselves
  let stopped = false
  const stop = () => {
    stopped = true
  }
  const opts = { passive: true, once: true } as const
  window.addEventListener('wheel', stop, opts)
  window.addEventListener('touchstart', stop, opts)
  window.addEventListener('keydown', stop, opts)
  window.addEventListener('pointerdown', stop, opts)
  const done = () => {
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    window.removeEventListener('keydown', stop)
    window.removeEventListener('pointerdown', stop)
  }
  const live = () => !stopped && me === run

  // after arriving, keep the label in place while the layout above settles
  const settle = (until: number) => {
    if (!live() || performance.now() > until) return done()
    const y = targetY(el)
    if (Math.abs(window.scrollY - y) > 1) set(y)
    requestAnimationFrame(() => settle(until))
  }

  const from = window.scrollY
  const distance = Math.abs(targetY(el) - from)
  if (reduce || distance < 2) {
    set(targetY(el))
    return settle(performance.now() + 800)
  }

  const duration = Math.min(1100, 450 + distance * 0.06)
  const start = performance.now()
  const step = (now: number) => {
    if (!live()) return done()
    const t = Math.min(1, (now - start) / duration)
    set(from + (targetY(el) - from) * ease(t))
    if (t < 1) requestAnimationFrame(step)
    else settle(performance.now() + 800)
  }
  requestAnimationFrame(step)
}

/** Send every in-page "#section" link through jumpTo (the skip link keeps its default focus behaviour). */
export function handleHashLinks() {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]')
    if (!a) return
    const id = decodeURIComponent(a.getAttribute('href')!.slice(1))
    if (!id || id === 'main' || !document.getElementById(id)) return
    e.preventDefault()
    history.pushState(null, '', `#${id}`)
    jumpTo(id)
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
