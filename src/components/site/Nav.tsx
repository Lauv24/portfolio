import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Download, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { openCommands } from '@/components/site/CommandBar'
import { Button } from '@/components/ui/button'
import { openResume } from '@/lib/resume'
import { RESUME_URL, SECTIONS } from '@/lib/site'
import { getTheme, onTheme, toggleTheme, type Theme } from '@/lib/theme'
import { cn } from '@/lib/utils'

export function Nav() {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
      <motion.nav
        aria-label="Main"
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'flex w-full max-w-7xl items-center gap-2 rounded-2xl border px-2.5 py-2 transition-[background-color,border-color,box-shadow] duration-300',
          scrolled
            ? 'border-white/10 bg-background/70 shadow-[0_10px_40px_-15px_rgb(0_0_0/0.8)] backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <a href="#top" className="flex min-h-10 items-center gap-2.5 rounded-xl pr-2 font-medium">
          <span className="grid size-9 place-items-center rounded-[10px] bg-lime font-mono text-[13px] font-bold text-background">
            MG
          </span>
          <span className="hidden sm:inline">Manav Gandhi</span>
        </a>

        <ul className="mx-auto hidden items-center gap-1 md:flex">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <JumpButton />
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden h-10 sm:inline-flex">
            <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" onClick={openResume}>
              <Download aria-hidden /> Resume
            </a>
          </Button>
          <Button asChild size="sm" className="h-10 rounded-xl px-4 font-medium">
            <a href="#contact">Get in touch</a>
          </Button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-white/5 hover:text-foreground md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-3 top-[4.6rem] rounded-2xl border bg-background/95 p-2 backdrop-blur-xl md:hidden"
          >
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-xl px-4 text-base hover:bg-white/5"
              >
                {s.label}
              </a>
            ))}
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-2 rounded-xl px-4 text-base text-lime hover:bg-white/5"
            >
              <Download className="size-4" aria-hidden /> Resume (PDF)
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

const HINT_KEY = 'mg-jump-hint-seen'

/** The search / jump button. Its "/" key glows now and then so it never goes unnoticed, and once per visit a small card points at it. */
function JumpButton() {
  const [hint, setHint] = useState(false)
  // a keyboard and mouse, so "/" is worth mentioning
  const [keys] = useState(() => matchMedia('(pointer: fine)').matches)

  const done = () => {
    sessionStorage.setItem(HINT_KEY, '1')
    setHint(false)
  }
  const open = () => {
    done()
    openCommands()
  }

  useEffect(() => {
    if (sessionStorage.getItem(HINT_KEY)) return
    const show = window.setTimeout(() => setHint(true), 2200)
    const hide = window.setTimeout(done, 2200 + 9000)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) done()
    }
    addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
      removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={open}
        aria-label="Search and jump to any section (press /)"
        title="Search and jump anywhere (/ or Ctrl+K)"
        className={cn(
          'relative inline-flex h-10 items-center gap-2 rounded-xl border text-xs transition-colors hover:border-lime/50 hover:text-lime max-md:w-10 max-md:justify-center md:px-3',
          hint ? 'border-lime/60 text-lime' : 'border-lime/25 text-foreground/80',
        )}
      >
        {hint && <span aria-hidden className="absolute -inset-1 animate-ping rounded-2xl border border-lime/50 motion-reduce:hidden" />}
        <Search className="size-4 text-lime md:size-3.5" aria-hidden />
        {/* phones: a small live dot says "this does something" */}
        <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-lime motion-safe:animate-pulse md:hidden" />
        <span className="hidden md:inline">Jump to</span>
        <kbd className="hidden rounded border border-lime/40 px-1.5 font-mono leading-5 text-lime motion-safe:animate-[keyglow_4s_ease-in-out_infinite] md:inline">/</kbd>
      </button>
      <AnimatePresence>
        {hint && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 top-[4.6rem] rounded-2xl md:absolute md:inset-x-auto md:top-full md:right-0 md:mt-3 md:w-72 border border-lime/40 bg-background/95 p-4 text-left shadow-[0_20px_50px_-15px_rgb(0_0_0/0.9)] backdrop-blur-xl md:right-0"
          >
            <span aria-hidden className="absolute -top-[6px] right-10 hidden size-3 rotate-45 border-t border-l border-lime/40 bg-background md:block" />
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="inline-grid size-7 shrink-0 place-items-center rounded-lg border border-white/20 bg-white/5 font-mono text-sm text-lime shadow-[0_3px_0_rgba(255,255,255,.12)] motion-safe:animate-[keytap_1.4s_ease-in-out_infinite]">
                {keys ? '/' : <Search className="size-3.5" aria-hidden />}
              </span>
              Short on time? Jump straight there.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {keys ? (
                <>
                  Press <b className="font-mono text-foreground">/</b> anytime, or click this button,
                </>
              ) : (
                'Tap this button'
              )}{' '}
              to search my work, jump to a role, open a demo or copy my email.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button type="button" onClick={open} className="rounded-lg bg-lime px-3 py-1.5 text-xs font-semibold text-background">
                Try it
              </button>
              <button type="button" onClick={done} className="rounded-lg px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">
                Got it
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Sun / moon switch. Shows the theme you would switch to. */
function ThemeToggle() {
  const [theme, setThemeState] = useState<Theme>(getTheme)
  useEffect(() => onTheme(setThemeState), [])
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="relative grid size-10 place-items-center overflow-hidden rounded-xl border border-white/10 text-muted-foreground transition-colors hover:border-lime/50 hover:text-lime"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 14, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="grid place-items-center"
        >
          {theme === 'dark' ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
