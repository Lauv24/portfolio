/** Light / dark theme. Dark is the default; a visitor's choice is remembered. index.html applies it before first paint. */

export type Theme = 'dark' | 'light'
const KEY = 'mg-theme'
const EVT = 'mg:theme'

export const getTheme = (): Theme => (document.documentElement.classList.contains('light') ? 'light' : 'dark')

export function setTheme(t: Theme) {
  const root = document.documentElement
  // glide the colours for this one switch only
  root.classList.add('theme-anim')
  root.classList.remove('dark', 'light')
  root.classList.add(t)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f5f6f1' : '#0a0b0d')
  try {
    localStorage.setItem(KEY, t)
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  window.setTimeout(() => root.classList.remove('theme-anim'), 400)
  window.dispatchEvent(new CustomEvent(EVT, { detail: t }))
}

export const toggleTheme = () => setTheme(getTheme() === 'dark' ? 'light' : 'dark')

export function onTheme(fn: (t: Theme) => void) {
  const h = (e: Event) => fn((e as CustomEvent<Theme>).detail)
  window.addEventListener(EVT, h)
  return () => window.removeEventListener(EVT, h)
}
