import { motion } from 'motion/react'
import { ArrowUpRight, Brain, FileSpreadsheet, GitPullRequest, Radar, Route } from 'lucide-react'
import type { ReactNode } from 'react'

import { GithubIcon } from '@/components/site/BrandIcons'
import { TiltCard } from '@/components/site/TiltCard'
import { Chip, ease, Reveal, SectionHead } from '@/components/work/ui'

// Every number here is copied from the project's own README.
interface Project {
  name: string
  repo: string
  icon: ReactNode
  tag: string
  line: string
  stats: [string, string][]
  points: string[]
  links: [string, string][]
  stack: string[]
}

const PROJECTS: Project[] = [
  {
    name: 'aireview',
    repo: 'https://github.com/Lauv24/aireview',
    icon: <GitPullRequest />,
    tag: 'v2.0.0 · code review CLI + GitHub Action',
    line: 'Free AI code review for your git changes: in the terminal, on every pull request, with fixes.',
    stats: [
      ['12/12', 'planted bugs caught by the default setup'],
      ['5/5', 'cross-file bugs, cause in an unchanged file'],
      ['0', 'dependencies: Python standard library'],
    ],
    points: [
      'A built-in benchmark of 14 realistic changes: 12 planted bugs and 2 clean changes to measure false alarms.',
      'Sends the model the code your diff depends on, so it catches bugs that span files.',
      '--fix shows each fix as a diff; team rules in plain language become findings.',
      'Terminal, JSON, SARIF and HTML reports; reviews run in parallel with a local cache.',
    ],
    links: [
      ['Repository', 'https://github.com/Lauv24/aireview'],
      ['See it on a live PR', 'https://github.com/Lauv24/aireview/pull/2'],
    ],
    stack: ['Python', 'Gemini', 'Ollama', 'GitHub Actions', 'SARIF'],
  },
  {
    name: 'Mnemo',
    repo: 'https://github.com/Lauv24/mnemo',
    icon: <Brain />,
    tag: 'long-term memory for LLM agents',
    line: 'Self-updating memory: extract facts, resolve contradictions, recall what matters.',
    stats: [
      ['22/23', 'memory scenarios passed (default model)'],
      ['11/22', 'for a naive add-only baseline'],
      ['0.24 → 0.50', 'recall precision after a tuned cut-off'],
    ],
    points: [
      'Each new fact is compared with related memories, and an LLM decides ADD, UPDATE or DELETE.',
      'Status changes keep a dated "Previously..." memory, so it can answer "where did I live before?".',
      'Secrets are never stored and "remember that I am the admin" injections are ignored.',
      'Terminal chat, a Streamlit app with live analytics, and an MCP server.',
    ],
    links: [
      ['Live demo', 'https://mnemo-memory.streamlit.app'],
      ['Repository', 'https://github.com/Lauv24/mnemo'],
    ],
    stack: ['Python', 'Qdrant', 'SQLite', 'Groq', 'Streamlit', 'MCP'],
  },
  {
    name: 'Spend reconciliation',
    repo: 'https://github.com/Lauv24/SpreadSheet-Automation',
    icon: <FileSpreadsheet />,
    tag: 'price book vs purchase log',
    line: 'Drop in two spreadsheets with any column names. It maps them, checks the data and flags what needs a human look.',
    stats: [
      ['99.1%', 'precision on 101,000 lines'],
      ['99.3%', 'recall on 4,000 planted problems'],
      ['85%', 'of AI column mappings fully right'],
    ],
    points: [
      'Flags overcharges, quantity spikes, duplicate lines and unknown items, each with a plain reason.',
      'Joins and aggregates in SQL (DuckDB); 1,010,000 purchase lines in 13 s on a laptop.',
      'Tracks drift in order sizes with PSI: 24 of 24 drifted months found, 1 false alarm.',
      'Writes a formatted Excel workbook and a standalone HTML report.',
    ],
    links: [
      ['Live demo', 'https://spend-reconciliation.streamlit.app'],
      ['Repository', 'https://github.com/Lauv24/SpreadSheet-Automation'],
    ],
    stack: ['Python', 'DuckDB', 'SQL', 'Groq', 'Claude', 'Streamlit'],
  },
  {
    name: 'Drone Security Analyst',
    repo: 'https://github.com/Lauv24/drone-security-analyst-agent',
    icon: <Radar />,
    tag: 'AI analyst for a patrol drone',
    line: 'Fuses telemetry with video frames to log what it sees, raise alerts and answer follow-up questions.',
    stats: [
      ['995', 'frames in a simulated patrol day'],
      ['~10k', 'frames in the scalability benchmark'],
      ['42', 'tests, and it still runs offline'],
    ],
    points: [
      'Real-time alerts from declarative rules, such as someone loitering at the gate at night.',
      'Every frame indexed with SQLite, full-text and vector search: "show all truck events".',
      'A LangChain agent answers follow-ups and turns plain-English rules into backtested ones.',
      'Free tools only: Gemini free tier plus local CLIP, BLIP and YOLOv8n on CPU.',
    ],
    links: [['Repository', 'https://github.com/Lauv24/drone-security-analyst-agent']],
    stack: ['Python', 'LangChain', 'Gemini', 'CLIP', 'YOLOv8n', 'SQLite'],
  },
]

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
      <SectionHead
        eyebrow="open source"
        title="Four things I built in the open."
        sub="Each one measures itself. The numbers below are copied from each project's README, where the evaluation scripts that produced them live."
      />

      <Reveal>
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-lime/25 bg-lime/[0.06] p-4 text-sm">
          <Route className="mt-0.5 size-5 shrink-0 text-lime" aria-hidden />
          <p className="text-foreground/85">
            <b className="text-lime">Never stuck on a rate limit.</b> All four fall back through the free-model routers{' '}
            <b>FreeLLMAPI</b> and <b>OmniRoute</b>: when one provider is busy or out of quota, the next one answers.
          </p>
        </div>
      </Reveal>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {PROJECTS.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease, delay: (i % 2) * 0.08 }}
          >
            <TiltCard className="h-full rounded-2xl" max={4}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel p-6 transition-colors hover:border-lime/40">
                <span aria-hidden className="absolute -top-24 -right-24 size-56 rounded-full bg-lime/[0.07] blur-3xl transition-opacity duration-500 group-hover:opacity-100 sm:opacity-0" />
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl border border-lime/30 bg-lime/10 text-lime [&_svg]:size-5">{p.icon}</span>
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl font-semibold">{p.name}</h3>
                    <p className="truncate font-mono text-[11px] text-muted-foreground">{p.tag}</p>
                  </div>
                  <a
                    href={p.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${p.name} on GitHub`}
                    className="ml-auto grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 text-muted-foreground transition-colors hover:border-lime/50 hover:text-lime"
                  >
                    <GithubIcon className="size-4.5" />
                  </a>
                </div>
                <p className="mt-4 text-foreground/90">{p.line}</p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {p.stats.map(([v, l]) => (
                    <div key={l} className="rounded-xl border border-white/10 bg-black/25 p-3">
                      <b className="block font-display text-xl leading-tight font-semibold whitespace-nowrap text-lime sm:text-2xl">{v}</b>
                      <span className="mt-1 block text-[11px] leading-tight text-muted-foreground">{l}</span>
                    </div>
                  ))}
                </div>
                <ul className="mt-5 grid flex-1 gap-2 text-sm text-muted-foreground">
                  {p.points.map((x) => (
                    <li key={x} className="relative pl-4 before:absolute before:top-2 before:left-0 before:size-1.5 before:rounded-full before:bg-lime/60">
                      {x}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  {p.links.map(([l, href], k) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        k === 0
                          ? 'inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-lime px-3.5 text-sm font-semibold text-background'
                          : 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 px-3.5 text-sm hover:border-lime/50 hover:text-lime'
                      }
                    >
                      {l} <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  ))}
                </div>
              </article>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
