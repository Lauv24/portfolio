/** Light / dark theme. Dark is the default; a visitor's choice is remembered. index.html applies it before first paint. */

export type Theme = 'dark' | 'light'
const KEY = 'mg-theme'
const EVT = 'mg:theme'

export const getTheme = (): Theme => (document.documentElement.classList.contains('light') ? 'light' : 'dark')

type Point = { x: number; y: number }

function apply(t: Theme) {
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  root.classList.add(t)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f5f6f1' : '#0a0b0d')
  try {
    localStorage.setItem(KEY, t)
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  window.dispatchEvent(new CustomEvent(EVT, { detail: t }))
}

/** Switch theme. The new theme grows out of `from` (the button you clicked) as a circle, one smooth GPU animation. */
export function setTheme(t: Theme, from?: Point) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduce) return apply(t)
  const x = from?.x ?? window.innerWidth - 40
  const y = from?.y ?? 40
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const vt = document.startViewTransition(() => apply(t))
  vt.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {})
}

export const toggleTheme = (from?: Point) => setTheme(getTheme() === 'dark' ? 'light' : 'dark', from)

export function onTheme(fn: (t: Theme) => void) {
  const h = (e: Event) => fn((e as CustomEvent<Theme>).detail)
  window.addEventListener(EVT, h)
  return () => window.removeEventListener(EVT, h)
}
