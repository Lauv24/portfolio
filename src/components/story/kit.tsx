import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { Scramble } from './fx'

export const ease = [0.22, 1, 0.36, 1] as const

/** In view right now (not once): loops use it to stop when you scroll away. */
export function useLive<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null)
  const live = useInView(ref, { margin: margin as `${number}px` })
  const reduce = useReducedMotion()
  return [ref, live && !reduce, !!reduce] as const
}

/** Each word rises out of its own clipped line. Short headlines only. */
export function SplitTitle({ text, className, as = 'h2' }: { text: string; className?: string; as?: 'h2' | 'h3' }) {
  const words = text.split(' ')
  const Tag = as === 'h2' ? motion.h2 : motion.h3
  const ref = useRef<HTMLHeadingElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  // the trigger sits on the heading: each word starts clipped by its line, so it never counts as in view itself
  return (
    <Tag
      ref={ref}
      className={cn('font-display font-semibold tracking-tight', className)}
      aria-label={text}
      initial="off"
      whileInView="on"
      viewport={{ once: true, amount: 0.4 }}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{ off: { y: '105%' }, on: { y: 0, transition: { duration: 0.8, ease, delay: i * 0.05 } } }}
          >
            <Scramble text={w} start={seen} delay={150 + i * 70} />
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

export function Kicker({ n, children, color = 'var(--lime)' }: { n?: string; children: ReactNode; color?: string }) {
  return (
    <motion.p
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease }}
      className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase"
      style={{ color }}
    >
      {n && <span className="opacity-60">{n}</span>}
      <span className="h-px w-8 bg-current opacity-50" />
      {children}
    </motion.p>
  )
}

export function FadeUp({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  )
}
