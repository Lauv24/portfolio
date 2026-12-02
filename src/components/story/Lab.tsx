import { motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Play } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { GithubIcon } from '@/components/site/BrandIcons'
import { cn } from '@/lib/utils'

import { ease, Kicker, SplitTitle } from './kit'

type Line = [text: string, cls?: string]

/** Prints its lines one by one the first time it scrolls into view. */
function Terminal({ title, lines, speed = 110, className }: { title: string; lines: Line[]; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  const shown = reduce ? lines.length : n

  useEffect(() => {
    if (!seen || reduce) return
    const id = window.setInterval(() => setN((x) => (x >= lines.length ? (window.clearInterval(id), x) : x + 1)), speed)
    return () => window.clearInterval(id)
  }, [seen, reduce, lines.length, speed])

  return (
    <div ref={ref} className={cn('overflow-hidden rounded-xl border border-white/10 bg-[#07080a]', className)}>
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="size-2.5 rounded-full bg-bad/70" />
        <span className="size-2.5 rounded-full bg-warn/70" />
        <span className="size-2.5 rounded-full bg-ok/70" />
        <span className="ml-2 font-mono text-[11px] text-muted-foreground">{title}</span>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed sm:text-xs" aria-label={lines.map((l) => l[0]).join('\n')}>
        {lines.slice(0, shown).map(([t, c], i) => (
          <div key={i} className={cn('min-h-[1.2em] whitespace-pre-wrap break-words', c ?? 'text-muted-foreground')}>
            {t}
          </div>
        ))}
        {shown < lines.length && <span className="inline-block h-3.5 w-2 animate-[caret_1s_steps(1)_infinite] bg-lime align-middle" />}
      </pre>
    </div>
  )
}

/** Bento card with a soft light that follows the pointer (two CSS variables, no re-render). */
function Card({ children, className, glow }: { children: ReactNode; className?: string; glow: string }) {
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease }}
      onPointerMove={move}
      className={cn('group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-panel p-5 sm:p-7', className)}
      style={{ ['--glow' as string]: glow }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx) var(--my), color-mix(in srgb, var(--glow) 14%, transparent), transparent 60%)' }}
      />
      {children}
    </motion.article>
  )
}

function Head({ name, tag, color, line }: { name: string; tag: string; color: string; line: string }) {
  return (
    <div className="relative">
      <p className="font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color }}>
        {tag}
      </p>
      <h3 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{name}</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{line}</p>
    </div>
  )
}

function Stats({ items, color }: { items: [string, string][]; color: string }) {
  return (
    <dl className="relative mt-5 grid grid-cols-3 gap-3">
      {items.map(([v, l]) => (
        <div key={l}>
          <dt className="sr-only">{l}</dt>
          <dd>
            <b className="block font-display text-xl font-semibold sm:text-2xl" style={{ color }}>
              {v}
            </b>
            <span className="text-[11px] leading-tight text-muted-foreground">{l}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Links({ repo, live, extra }: { repo: string; live?: string; extra?: [string, string] }) {
  const cls =
    'inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-sm transition-colors hover:border-lime hover:text-lime'
  return (
    <div className="relative mt-auto flex flex-wrap gap-2 pt-5">
      {live && (
        <a href={live} target="_blank" rel="noreferrer" className={cn(cls, 'border-lime/40 bg-lime/10 text-lime')}>
          <Play className="size-3.5" aria-hidden /> Live demo
        </a>
      )}
      <a href={repo} target="_blank" rel="noreferrer" className={cls}>
        <GithubIcon className="size-4" /> Code
      </a>
      {extra && (
        <a href={extra[1]} target="_blank" rel="noreferrer" className={cls}>
          {extra[0]} <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      )}
    </div>
  )
}

const AIREVIEW: Line[] = [
  ['$ aireview --staged', 'text-foreground'],
  ['using .aireview.toml (2 team rule(s))'],
  ['[1/3] reviewing shop/cart.py ...'],
  ['[2/3] reviewing shop/discount.py ...'],
  ['[3/3] reviewing shop/orders.py ...'],
  [''],
  ['shop/cart.py', 'text-foreground'],
  ['  [x HIGH] line 2  Money is stored as integer cents, never as floats', 'text-bad'],
  ['  [! MEDIUM] line 5  Use the logging module, never print()', 'text-warn'],
  [''],
  ['shop/orders.py', 'text-foreground'],
  ['  [x HIGH] line 6  SQL Injection vulnerability', 'text-bad'],
  ['      Fix: conn.execute("... WHERE customer = ?", (customer,))', 'text-ok'],
]

const MNEMO: Line[] = [
  ['you> My name is Dave and I love pizza.', 'text-foreground'],
  ['  [ADD] Name is Dave', 'text-ok'],
  ['  [ADD] Likes pizza', 'text-ok'],
  ['/new', 'text-muted-foreground/60'],
  ["you> I don't like pizza anymore. Pasta is my thing.", 'text-foreground'],
  ['  [DELETE] Likes pizza', 'text-bad'],
  ['  [ADD] Likes pasta', 'text-ok'],
  ['/new', 'text-muted-foreground/60'],
  ['you> What should I cook tonight?', 'text-foreground'],
  ['  recalled: Likes pasta | Dislikes pizza | Name is Dave', 'text-[#a78bfa]'],
  ['bot> One-pot creamy tomato basil pasta...', 'text-lime'],
]

const DRONE: Line[] = [
  ['00:01  Person in dark hoodie loitering at main gate (on site 30 min)', 'text-warn'],
  ['04:02  ALERT HIGH  Drone battery low (19.8%) - returning to dock', 'text-bad'],
  ['12:01  Blue Ford F150 spotted at main gate (visit #2)', 'text-foreground'],
]

const SPEND: [string, number, string][] = [
  ['precision', 99.1, '%'],
  ['recall', 99.3, '%'],
  ['categorisation', 92, '%'],
  ['AI column mapping, fully right', 85, '%'],
]

function Meters() {
  return (
    <motion.ul initial="off" whileInView="on" viewport={{ once: true, amount: 0.5 }} className="relative mt-5 grid gap-3 font-mono text-xs">
      {SPEND.map(([l, v, u], i) => (
        <li key={l}>
          <div className="flex justify-between text-muted-foreground">
            <span>{l}</span>
            <span className="text-foreground">
              {v}
              {u}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#2dd4bf]/40 to-[#2dd4bf]"
              style={{ width: `${v}%` }}
              variants={{ off: { scaleX: 0 }, on: { scaleX: 1, transition: { duration: 1.1, ease, delay: 0.1 + i * 0.12 } } }}
            />
          </div>
        </li>
      ))}
    </motion.ul>
  )
}

export function Lab() {
  return (
    <section id="lab" className="relative mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32">
      <Kicker n="03" color="#a78bfa">
        the lab
      </Kicker>
      <SplitTitle text="Open source, measured, and live." className="mt-5 max-w-4xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl" />
      <p className="mt-5 max-w-xl text-muted-foreground">
        Four tools on my GitHub. Every number below comes from the project's own benchmark in its README, not from a slide.
      </p>

      <div className="mt-12 grid gap-4 lg:grid-cols-6">
        <Card glow="#c6f432" className="lg:col-span-4">
          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.5fr]">
            <div className="flex flex-col">
              <Head name="aireview" tag="code review · v2.0.0" color="#c6f432" line="An AI reviewer for your diff, with team rules, --fix, a GitHub Action, and terminal, JSON, SARIF or HTML output. Zero dependencies." />
              <Stats color="#c6f432" items={[['12/12', 'planted bugs caught'], ['5/5', 'cross-file bugs'], ['0', 'dependencies']]} />
              <Links repo="https://github.com/Lauv24/aireview" extra={['Live PR review', 'https://github.com/Lauv24/aireview/pull/2']} />
            </div>
            <Terminal title="~/shop" lines={AIREVIEW} speed={120} className="self-start" />
          </div>
        </Card>

        <Card glow="#2dd4bf" className="lg:col-span-2">
          <Head name="Spend reconciliation" tag="reconciliation" color="#2dd4bf" line="Drop in a price book and a purchase log, any column names. It flags overcharges, odd sizes, duplicates and drift." />
          <Meters />
          <p className="relative mt-4 font-mono text-[11px] text-muted-foreground">
            101,000 lines, 4,000 planted problems · 1,010,000 lines in 13 s · drift caught 24/24
          </p>
          <Links repo="https://github.com/Lauv24/SpreadSheet-Automation" live="https://spend-reconciliation.streamlit.app" />
        </Card>

        <Card glow="#a78bfa" className="lg:col-span-3">
          <Head name="Mnemo" tag="memory for LLM apps" color="#a78bfa" line="Turns conversations into facts, updates them when you change your mind, and recalls them in a new chat. Ships an MCP server." />
          <Terminal title="mnemo chat" lines={MNEMO} speed={160} className="relative mt-5" />
          <Stats color="#a78bfa" items={[['22/23', 'scenarios pass'], ['11/22', 'naive baseline'], ['0.24→0.50', 'recall precision']]} />
          <Links repo="https://github.com/Lauv24/mnemo" live="https://mnemo-memory.streamlit.app" />
        </Card>

        <Card glow="#ffb454" className="lg:col-span-3">
          <Head name="Drone analyst" tag="vision + telemetry" color="#ffb454" line="An AI analyst for a docked security drone: fuses telemetry with video frames, logs what it sees and raises alerts." />
          <Terminal title="patrol.log · simulated day" lines={DRONE} speed={420} className="relative mt-5" />
          <Stats color="#ffb454" items={[['995', 'frames, one day'], ['~10k', 'frame benchmark'], ['42', 'tests']]} />
          <p className="relative mt-3 font-mono text-[11px] text-muted-foreground">Gemini · CLIP / BLIP · YOLOv8n · offline fallbacks</p>
          <Links repo="https://github.com/Lauv24/drone-security-analyst-agent" />
        </Card>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-6 rounded-2xl border border-dashed border-white/15 px-5 py-4 text-center font-mono text-xs text-muted-foreground"
      >
        All four fall back through <span className="text-foreground">FreeLLMAPI</span> and <span className="text-foreground">OmniRoute</span> when a
        model provider runs out, so the demos keep answering.
      </motion.p>
    </section>
  )
}
