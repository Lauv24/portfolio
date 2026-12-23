import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, Copy, CornerDownLeft, ExternalLink, FileText, Phone, Search, SunMoon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { GithubIcon, LinkedinIcon } from '@/components/site/BrandIcons'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { jumpTo } from '@/lib/jump'
import { openResume } from '@/lib/resume'
import { CONTACT } from '@/lib/site'
import { toggleTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

const EVT = 'mg:open-commands'
export const openCommands = () => window.dispatchEvent(new Event(EVT))

type Cmd = { id: string; group: string; label: string; hint?: string; keys: string; icon: ReactNode; run: () => void | string }

// the open dialog locks page scrolling until its close animation ends, so wait for that first
const go = (id: string) => () => {
  const start = performance.now()
  const wait = () => {
    const locked = document.querySelector('[role="dialog"]') || getComputedStyle(document.body).overflow === 'hidden'
    if (locked && performance.now() - start < 1500) requestAnimationFrame(wait)
    else jumpTo(id)
  }
  requestAnimationFrame(wait)
}
const copy = (text: string, done: string) => () => {
  void navigator.clipboard?.writeText(text)
  return done
}
const open = (url: string) => () => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

const dot = (c: string) => <span className="size-2 rounded-full" style={{ background: c }} />

const CMDS: Cmd[] = [
  { id: 'analyst', group: 'Jump to', label: 'Data Analyst', hint: 'stage 01', keys: 'analyst data sql fraud npci', icon: dot('var(--teal)'), run: go('analyst') },
  { id: 'ba', group: 'Jump to', label: 'Business Analyst', hint: 'stage 02', keys: 'ba business spec requirements', icon: dot('var(--violet)'), run: go('ba') },
  { id: 'bi', group: 'Jump to', label: 'BI Developer', hint: 'stage 03', keys: 'bi dashboards power looker', icon: dot('var(--amber)'), run: go('bi') },
  { id: 'ai', group: 'Jump to', label: 'AI Engineer', hint: 'stage 04', keys: 'ai agents llm claude open source', icon: dot('var(--lime)'), run: go('ai') },
  { id: 'toolbox', group: 'Jump to', label: 'Toolbox', hint: 'skills', keys: 'skills tools stack', icon: <ArrowRight />, run: go('toolbox') },
  { id: 'experience', group: 'Jump to', label: 'Experience', hint: 'timeline', keys: 'experience jobs education', icon: <ArrowRight />, run: go('experience') },
  { id: 'contact', group: 'Jump to', label: 'Contact', keys: 'contact hire', icon: <ArrowRight />, run: go('contact') },
  { id: 'theme', group: 'Do', label: 'Switch light / dark theme', keys: 'theme light dark mode colour color', icon: <SunMoon />, run: () => toggleTheme() },
  { id: 'resume', group: 'Do', label: 'Open resume', keys: 'resume cv pdf', icon: <FileText />, run: () => openResume() },
  { id: 'email', group: 'Do', label: 'Copy email', hint: CONTACT.email, keys: 'email mail copy', icon: <Copy />, run: copy(CONTACT.email, 'Email copied') },
  { id: 'phone', group: 'Do', label: 'Copy phone', hint: CONTACT.phoneDisplay, keys: 'phone call number copy', icon: <Phone />, run: copy(CONTACT.phone, 'Phone copied') },
  { id: 'github', group: 'Do', label: 'Open GitHub', hint: 'Lauv24', keys: 'github code repos', icon: <GithubIcon />, run: open(CONTACT.github) },
  { id: 'linkedin', group: 'Do', label: 'Open LinkedIn', keys: 'linkedin', icon: <LinkedinIcon />, run: open(CONTACT.linkedin) },
  { id: 'mnemo', group: 'Live demos', label: 'Mnemo', hint: 'memory for LLM apps', keys: 'mnemo demo memory', icon: <ExternalLink />, run: open('https://mnemo-memory.streamlit.app') },
  { id: 'spend', group: 'Live demos', label: 'Spend reconciliation', hint: 'streamlit', keys: 'spend reconciliation demo', icon: <ExternalLink />, run: open('https://spend-reconciliation.streamlit.app') },
  { id: 'aireview', group: 'Live demos', label: 'aireview on a real PR', keys: 'aireview review pr demo', icon: <ExternalLink />, run: open('https://github.com/Lauv24/aireview/pull/2') },
  { id: 'orders', group: 'Live demos', label: 'Ask the Orders', hint: 'questions to SQL', keys: 'ask orders sql text demo', icon: <ExternalLink />, run: open('https://ask-the-orders.vercel.app') },
]

export function CommandBar() {
  const [isOpen, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [toast, setToast] = useState('')
  const list = useRef<HTMLUListElement>(null)

  // "/" or Ctrl/Cmd+K opens it, unless you are typing in a field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
      if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault()
        setOpen(true)
      }
    }
    const onEvt = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(EVT, onEvt)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(EVT, onEvt)
    }
  }, [])

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? CMDS.filter((c) => (c.label + ' ' + c.keys).toLowerCase().includes(s)) : CMDS
  }, [q])

  const run = (c: Cmd) => {
    const msg = c.run()
    if (typeof msg === 'string') {
      setToast(msg)
      window.setTimeout(() => setToast(''), 1400)
      return
    }
    setOpen(false)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const n = hits.length
      if (!n) return
      const next = (sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n
      setSel(next)
      list.current?.querySelector<HTMLElement>(`[data-i="${next}"]`)?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter' && hits[sel]) {
      e.preventDefault()
      run(hits[sel])
    }
  }

  let lastGroup = ''
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setQ('')
          setSel(0)
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-[18%] w-[min(36rem,calc(100vw-1.5rem))] max-w-none translate-y-0 gap-0 overflow-hidden border-white/10 bg-[#0f1115] p-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">Command bar</DialogTitle>
        <DialogDescription className="sr-only">Jump to a section, copy contact details or open a live demo.</DialogDescription>
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setSel(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Try skills, resume, fraud, demo…"
            aria-label="Search commands"
            role="combobox"
            aria-expanded
            aria-controls="cmd-list"
            aria-activedescendant={hits[sel] ? `cmd-${hits[sel].id}` : undefined}
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
          />
          <kbd className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">esc</kbd>
        </div>
        <ul id="cmd-list" ref={list} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {hits.map((c, i) => {
            const head = c.group !== lastGroup
            lastGroup = c.group
            return (
              <li key={c.id} role="presentation">
                {head && <p className="px-3 pt-3 pb-1.5 font-mono text-[10px] tracking-[0.2em] text-muted-foreground/70 uppercase">{c.group}</p>}
                <button
                  type="button"
                  id={`cmd-${c.id}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === sel}
                  onMouseMove={() => setSel(i)}
                  onClick={() => run(c)}
                  className={cn(
                    'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors [&_svg]:size-4',
                    i === sel ? 'bg-lime/10 text-foreground' : 'text-muted-foreground',
                  )}
                >
                  <span className={cn('grid size-5 place-items-center', i === sel && 'text-lime')}>{c.icon}</span>
                  <span className="flex-1">{c.label}</span>
                  {c.hint && <span className="truncate font-mono text-[11px] text-muted-foreground/70">{c.hint}</span>}
                  {i === sel && <CornerDownLeft className="text-lime" aria-hidden />}
                </button>
              </li>
            )
          })}
          {!hits.length && <li className="px-3 py-8 text-center text-sm text-muted-foreground">No match. Try "skills", "resume" or "demo".</li>}
        </ul>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[10px] text-muted-foreground">
          <span>↑↓ move · ↵ open</span>
          <AnimatePresence>
            {toast && (
              <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1 text-ok">
                <Check className="size-3" /> {toast}
              </motion.span>
            )}
          </AnimatePresence>
          <span>
            open anytime with <b className="text-foreground">/</b>
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
