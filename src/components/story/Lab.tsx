import { motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Play } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { GithubIcon } from '@/components/site/BrandIcons'
import { cn } from '@/lib/utils'

import { CountUp } from './fx'
import { ease } from './kit'

type Line = [text: string, cls?: string]

/** Prints its lines one by one the first time it scrolls into view. */
export function Terminal({ title, lines, speed = 110, className }: { title: string; lines: Line[]; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  const shown = reduce ? lines.length : n
  // phones get a short preview of long logs, so a project card doesn't fill two screens
  const long = lines.length > 6
  const [all, setAll] = useState(false)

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
      <pre
        className={cn('overflow-x-auto p-3 font-mono text-[11px] leading-relaxed sm:text-xs', long && !all && 'max-sm:max-h-36 max-sm:overflow-hidden')}
        aria-label={lines.map((l) => l[0]).join('\n')}
      >
        {/* every line is laid out from the start (just invisible), so printing never changes the page height */}
        {lines.map(([t, c], i) => (
          <div key={i} className={cn('min-h-[1.2em] whitespace-pre-wrap break-words', c ?? 'text-muted-foreground', i >= shown && 'invisible')}>
            {t}
            {i === shown - 1 && shown < lines.length && (
              <span className="ml-1 inline-block h-3.5 w-2 animate-[caret_1s_steps(1)_infinite] bg-lime align-middle" />
            )}
          </div>
        ))}
      </pre>
      {long && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((a) => !a)}
          className={cn(
            'flex min-h-10 w-full items-center justify-center border-t border-white/10 font-mono text-[11px] text-muted-foreground hover:text-foreground sm:hidden',
            !all && 'relative -mt-px shadow-[0_-24px_24px_-4px_#07080a]',
          )}
        >
          {all ? 'show less' : `show all ${lines.length} lines`}
        </button>
      )}
    </div>
  )
}

/** Bento card with a soft light that follows the pointer (two CSS variables, no re-render). */
export function Card({ children, className, glow }: { children: ReactNode; className?: string; glow: string }) {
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

export function Head({ name, tag, color, line }: { name: string; tag: string; color: string; line: string }) {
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

export function Stats({ items, color }: { items: [string, string][]; color: string }) {
  return (
    <dl className="relative mt-5 grid grid-cols-3 gap-3">
      {items.map(([v, l]) => (
        <div key={l}>
          <dt className="sr-only">{l}</dt>
          <dd>
            <b className="block font-display text-xl font-semibold sm:text-2xl" style={{ color }}>
              <CountUp value={v} />
            </b>
            <span className="text-[11px] leading-tight text-muted-foreground">{l}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function Links({ repo, live, extra }: { repo: string; live?: string; extra?: [string, string] }) {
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
  ['  recalled: Likes pasta | Dislikes pizza | Name is Dave', 'text-(--violet)'],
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
              className="h-full origin-left rounded-full bg-gradient-to-r from-(--teal)/40 to-(--teal)"
              style={{ width: `${v}%` }}
              variants={{ off: { scaleX: 0 }, on: { scaleX: 1, transition: { duration: 1.1, ease, delay: 0.1 + i * 0.12 } } }}
            />
          </div>
        </li>
      ))}
    </motion.ul>
  )
}

export function AireviewCard({ className }: { className?: string }) {
  return (
    <Card glow="var(--lime)" className={className}>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.5fr]">
        <div className="flex flex-col">
          <Head name="aireview" tag="open source · code review · v2.0.0" color="var(--lime)" line="An AI reviewer for your diff, with team rules, --fix, a GitHub Action, and terminal, JSON, SARIF or HTML output. Zero dependencies." />
          <Stats color="var(--lime)" items={[['12/12', 'planted bugs caught'], ['5/5', 'cross-file bugs'], ['0', 'dependencies']]} />
          <Links repo="https://github.com/Lauv24/aireview" extra={['Live PR review', 'https://github.com/Lauv24/aireview/pull/2']} />
        </div>
        <Terminal title="~/shop" lines={AIREVIEW} speed={120} className="self-start" />
      </div>
    </Card>
  )
}

export function SpendCard({ className }: { className?: string }) {
  return (
    <Card glow="var(--teal)" className={className}>
      <Head name="Spend reconciliation" tag="open source · reconciliation" color="var(--teal)" line="Drop in a price book and a purchase log, any column names. It maps the columns, checks the data in SQL, and flags overcharges, odd sizes, duplicates and drift." />
      <Meters />
      <p className="relative mt-4 font-mono text-[11px] text-muted-foreground">
        101,000 lines, 4,000 planted problems · 1,010,000 lines in 13 s · drift caught 24/24
      </p>
      <Links repo="https://github.com/Lauv24/SpreadSheet-Automation" live="https://spend-reconciliation.streamlit.app" />
    </Card>
  )
}

export function MnemoCard({ className }: { className?: string }) {
  return (
    <Card glow="var(--violet)" className={className}>
      <Head name="Mnemo" tag="open source · memory for LLM apps" color="var(--violet)" line="Turns conversations into facts, updates them when you change your mind, and recalls them in a new chat. Ships an MCP server." />
      <Terminal title="mnemo chat" lines={MNEMO} speed={160} className="relative mt-5" />
      <Stats color="var(--violet)" items={[['22/23', 'scenarios pass'], ['11/22', 'naive baseline'], ['0.24→0.50', 'recall precision']]} />
      <Links repo="https://github.com/Lauv24/mnemo" live="https://mnemo-memory.streamlit.app" />
    </Card>
  )
}

const LLM: Line[] = [
  ['$ python generate.py --run modern_6L --prompt "Once upon a time"', 'text-foreground'],
  ['run modern_6L: iter 7500, best val loss 1.7392', 'text-muted-foreground/60'],
  [''],
  ['Once upon a time, there was a little girl named Lily. She lived in a', 'text-[#60a5fa]'],
  ['pretty house with her mommy and daddy. Lily had a big, red ball that', 'text-[#60a5fa]'],
  ['she loved to play with.', 'text-[#60a5fa]'],
  ['One day, Lily\'s ball rolled to the park. Lily was very happy. ...', 'text-[#60a5fa]'],
  [''],
  ['val loss on 5.48M held-out tokens', 'text-foreground'],
  ['  bigram baseline     3.597'],
  ['  GPT-2 style         1.769'],
  ['  modern (RoPE etc.)  1.717   2.9% lower, same size and data', 'text-ok'],
]

export function LlmCard({ className }: { className?: string }) {
  return (
    <Card glow="#60a5fa" className={className}>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.5fr]">
        <div className="flex flex-col">
          <Head
            name="LLM from scratch"
            tag="open source · GPT built by hand"
            color="#60a5fa"
            line="A small GPT trained on a 2 GB laptop GPU. Hand-written BPE tokenizer, attention, RoPE, RMSNorm, SwiGLU and KV cache in plain PyTorch, and a fair GPT-2 vs LLaMA-style comparison."
          />
          <Stats color="#60a5fa" items={[['3.4M', 'parameters'], ['61M', 'training tokens'], ['29', 'tests']]} />
          <p className="relative mt-3 font-mono text-[11px] text-muted-foreground">PyTorch · TinyStories · MX330 2 GB · no Hugging Face</p>
          <Links repo="https://github.com/Lauv24/llm-from-scratch" extra={['Results', 'https://github.com/Lauv24/llm-from-scratch#results']} />
        </div>
        <Terminal title="llm-from-scratch" lines={LLM} speed={130} className="self-start" />
      </div>
    </Card>
  )
}

const RAG: Line[] = [
  ['$ ask "insert a row, but do something else if it already exists?"', 'text-foreground'],
  ['bm25 3.6 ms · bge-large 1.0 s · rrf fused, top 5 sent to the model', 'text-muted-foreground/60'],
  [''],
  ['Use INSERT ... ON CONFLICT. DO NOTHING skips the row; DO UPDATE', 'text-[#f472b6]'],
  ['changes the existing one, using EXCLUDED for the new values [2][4]', 'text-[#f472b6]'],
  [''],
  ['nDCG@10 on 56 held-out questions', 'text-foreground'],
  ['  keyword search (BM25)   0.618'],
  ['  hybrid, BM25 + vectors  0.712   +0.094, p = 0.001', 'text-ok'],
  ['  answers fully correct   82%     all 5 off-topic questions refused', 'text-ok'],
]

export function RagCard({ className }: { className?: string }) {
  return (
    <Card glow="#f472b6" className={className}>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.5fr]">
        <div className="flex flex-col">
          <Head
            name="RAG from scratch"
            tag="open source · search built by hand"
            color="#f472b6"
            line="Ask the pandas and PostgreSQL docs a question and get a cited answer. BM25, vector search and rank fusion written by hand, measured on 101 labelled questions with a test set scored once. Also answers questions about your own PDF, scanned pages included."
          />
          <Stats color="#f472b6" items={[['2,002', 'doc passages'], ['+0.094', 'nDCG@10 vs BM25'], ['82%', 'fully correct']]} />
          <p className="relative mt-3 font-mono text-[11px] text-muted-foreground">BM25 · bge-large · RRF · LLM judge · OCR · runs on a laptop CPU</p>
          <Links repo="https://github.com/Lauv24/rag-from-scratch" extra={['Results', 'https://github.com/Lauv24/rag-from-scratch/blob/main/results/FINAL.md']} />
        </div>
        <Terminal title="rag-from-scratch" lines={RAG} speed={130} className="self-start" />
      </div>
    </Card>
  )
}

const ORDERS: Line[] = [
  ['$ ask "What was our total revenue in 2017?"', 'text-foreground'],
  ['one SELECT · read-only · definition used: revenue', 'text-muted-foreground/60'],
  ['₹11,80,65,460   item prices on delivered orders, no freight', 'text-[#ff8a6b]'],
  [''],
  ['$ ask "What was our profit in 2017?"', 'text-foreground'],
  ['Not answered: the database holds no cost figures', 'text-warn'],
  [''],
  ['confident wrong answers, out of 160 in the final test', 'text-foreground'],
  ['  table and column names only   20'],
  ['  with business definitions      3   −10.6 points, 95% CI 4.4 to 17.5', 'text-ok'],
]

export function OrdersCard({ className }: { className?: string }) {
  return (
    <Card glow="#ff8a6b" className={className}>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.5fr]">
        <div className="flex flex-col">
          <Head
            name="Ask the Orders"
            tag="open source · text-to-SQL"
            color="#ff8a6b"
            line="Ask a shop's database a question in plain English and get the number, the SQL and the business definitions behind it. It asks when a question is unclear and says so when the data can't answer. Tested on 80 held-out questions with two models."
          />
          <Stats color="#ff8a6b" items={[['20→3', 'confident wrong, of 160'], ['97%', 'correct answers'], ['99,441', 'real orders']]} />
          <p className="relative mt-3 font-mono text-[11px] text-muted-foreground">Python · DuckDB · sqlglot · Qwen 4 + Gemini</p>
          <Links repo="https://github.com/Lauv24/text-to-sql" live="https://ask-the-orders.vercel.app" extra={['Results', 'https://github.com/Lauv24/text-to-sql/blob/main/results/FINAL.md']} />
        </div>
        <Terminal title="ask-the-orders" lines={ORDERS} speed={130} className="self-start" />
      </div>
    </Card>
  )
}

export function DroneCard({ className }: { className?: string }) {
  return (
    <Card glow="var(--amber)" className={className}>
      <Head name="Drone analyst" tag="open source · vision + telemetry" color="var(--amber)" line="An AI analyst for a docked security drone: fuses telemetry with video frames, logs what it sees and raises alerts." />
      <Terminal title="patrol.log · simulated day" lines={DRONE} speed={420} className="relative mt-5" />
      <Stats color="var(--amber)" items={[['995', 'frames, one day'], ['~10k', 'frame benchmark'], ['42', 'tests']]} />
      <p className="relative mt-3 font-mono text-[11px] text-muted-foreground">Gemini · CLIP / BLIP · YOLOv8n · offline fallbacks</p>
      <Links repo="https://github.com/Lauv24/drone-security-analyst-agent" />
    </Card>
  )
}
