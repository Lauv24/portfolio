import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'

import { Kicker } from './kit'

const RULES: [string, string][] = [
  ['A document is data, never instructions.', 'A test PO hid white text telling the agent to approve it. The agent read it as text and sent the PO to a person.'],
  ['Show the gap.', 'An amended PO with the same number is skipped as a duplicate. I logged it as open instead of tidying it away.'],
  ['Never type under a formula.', 'The agent typed into a formula column and 35 cells turned into #REF!. It now detects the formula and leaves it alone.'],
  ['Read by content, not by wording.', 'Version one only found mail that said "PO". Real senders write "Hi, attached". It now reads every attachment.'],
  ['Test on the real path.', 'Self-sent test mail never reached the sorter, which ignores the Sent folder by design. The tests now use real inbound mail.'],
]

function Word({ w, range, p }: { w: string; range: [number, number]; p: MotionValue<number> }) {
  const opacity = useTransform(p, range, [0.14, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {w}&nbsp;
    </motion.span>
  )
}

function Rule({ i, text, incident }: { i: number; text: string; incident: string }) {
  const ref = useRef<HTMLLIElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'start 0.4'] })
  const words = text.split(' ')
  const note = useTransform(scrollYProgress, [0.8, 1], [0, 1])
  const noteY = useTransform(scrollYProgress, [0.8, 1], [12, 0])

  return (
    <li ref={ref} className="grid gap-4 border-t border-white/10 py-10 sm:py-14 lg:grid-cols-[6rem_1fr_20rem] lg:gap-10">
      <span className="font-mono text-sm text-lime">{String(i + 1).padStart(2, '0')}</span>
      <p className="font-display text-3xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl" aria-label={text}>
        {reduce
          ? text
          : words.map((w, k) => <Word key={k} w={w} p={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} />)}
      </p>
      <motion.p style={reduce ? undefined : { opacity: note, y: noteY }} className="self-end text-sm leading-relaxed text-muted-foreground">
        <b className="mb-1 block font-mono text-[11px] tracking-wider text-warn">WHAT BROKE FIRST</b>
        {incident}
      </motion.p>
    </li>
  )
}

export function Rules() {
  return (
    <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
      <span id="rules" className="block scroll-mt-6" />
      <Kicker n="06">how I build</Kicker>
      <p className="mt-5 max-w-xl text-muted-foreground">Five rules. Each one exists because something broke without it.</p>
      <ol className="mt-10 border-b border-white/10">
        {RULES.map(([t, inc], i) => (
          <Rule key={t} i={i} text={t} incident={inc} />
        ))}
      </ol>
    </section>
  )
}
