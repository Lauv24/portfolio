import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Download, Menu, X } from 'lucide-react'
import { useState } from 'react'

import { openCommands } from '@/components/site/CommandBar'
import { Button } from '@/components/ui/button'
import { openResume } from '@/lib/resume'
import { RESUME_URL, SECTIONS } from '@/lib/site'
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
          <button
            type="button"
            onClick={openCommands}
            aria-label="Open command bar"
            title="Command bar (/ or Ctrl+K)"
            className="hidden h-10 items-center gap-2 rounded-xl border border-white/10 px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-lime/40 hover:text-lime lg:inline-flex"
          >
            <kbd className="rounded border border-white/15 px-1.5 leading-5">/</kbd> jump
          </button>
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
