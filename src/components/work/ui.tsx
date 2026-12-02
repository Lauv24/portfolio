import { motion, useInView } from 'motion/react'
import { useRef, type ReactNode } from 'react'

import { NumberTicker } from '@/components/ui/number-ticker'
import { cn } from '@/lib/utils'

export const ease = [0.22, 1, 0.36, 1] as const

/** Runs once, the first time the element is well inside the viewport. */
export function useSeen<T extends Element>(amount = 0.35) {
  const ref = useRef<T>(null)
  const seen = useInView(ref, { once: true, amount })
  return [ref, seen] as const
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

export function SectionHead({
  eyebrow,
  title,
  sub,
  index,
  className,
}: {
  eyebrow: string
  title: ReactNode
  sub?: ReactNode
  index?: string
  className?: string
}) {
  return (
    <div className={cn('relative max-w-3xl', className)}>
      {index && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-10 -left-2 font-display text-[7rem] leading-none font-bold text-white/[0.035] select-none sm:-top-14 sm:text-[10rem]"
        >
          {index}
        </span>
      )}
      <Reveal>
        <p className="font-mono text-xs tracking-wider text-lime uppercase">// {eyebrow}</p>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
          {title}
        </h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.1}>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{sub}</p>
        </Reveal>
      )}
    </div>
  )
}

export function Panel({ children, className, ...rest }: React.ComponentProps<'div'>) {
  return (
    <div className={cn('rounded-2xl border border-white/10 bg-panel', className)} {...rest}>
      {children}
    </div>
  )
}

export function PanelHead({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
        <span className="text-lime [&_svg]:size-4.5">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  )
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** A segmented control: one choice of a few, with a sliding lime pill. */
export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
  id,
  className,
}: {
  options: readonly (readonly [T, string])[]
  value: T
  onChange: (v: T) => void
  label: string
  id: string
  className?: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex flex-wrap rounded-xl border border-white/10 bg-black/30 p-1', className)}>
      {options.map(([v, text]) => {
        const on = v === value
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={cn(
              'relative min-h-9 rounded-lg px-3 text-sm transition-colors',
              on ? 'text-background' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-lg bg-lime"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{text}</span>
          </button>
        )
      })}
    </div>
  )
}

export interface Stat {
  k: string
  value: number
  prefix?: string
  suffix?: string
  t: string
}

export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <div className="mt-10 grid gap-3 sm:grid-cols-3">
      {stats.map((s, i) => (
        <Reveal key={s.k} delay={i * 0.06}>
          <Panel className="group relative h-full overflow-hidden p-5 transition-colors hover:border-lime/30">
            <span
              aria-hidden
              className="absolute -top-16 -right-16 size-40 rounded-full bg-lime/0 blur-2xl transition-colors duration-500 group-hover:bg-lime/10"
            />
            <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{s.k}</p>
            <p className="mt-2 font-display text-4xl font-semibold tracking-tight">
              {s.prefix}
              <NumberTicker value={s.value} className="tabular text-foreground" />
              <span className="text-lime">{s.suffix}</span>
            </p>
            <p className="mt-2 text-sm leading-snug text-muted-foreground">{s.t}</p>
          </Panel>
        </Reveal>
      ))}
    </div>
  )
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: readonly (readonly [string, string])[]
}) {
  return (
    <label className="grid gap-1.5 text-xs text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-foreground outline-none focus-visible:border-lime"
      >
        {options.map(([v, t]) => (
          <option key={v} value={v} className="bg-panel">
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}
