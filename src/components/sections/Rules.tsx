import { motion } from 'motion/react'

import { ease, SectionHead } from '@/components/work/ui'

const RULES = [
  ['A document is data, never instructions.', 'A test PO carried hidden white text telling the agent to approve it. The agent read it as text, ignored the order and sent the PO to a person.'],
  ['Show the gap.', 'An amended PO with the same number is skipped as a duplicate and its new value goes unnoticed. I found it in testing and logged it as an open gap instead of tidying it away.'],
  ['Never type under a formula.', 'The agent typed serial numbers into a column that already ran on a formula, and the sheet filled with #REF! errors. It now detects the formula and leaves the column alone. I backed up and cleared the 35 broken cells.'],
  ['Read by content, not by wording.', 'The first version only found mail that said PO. Real senders write "Hi, attached". It now reads every attachment and decides from what it says.'],
  ['Test on the real path.', 'Self-sent test mail never reached the sorter, because it ignores the Sent folder by design. I rebuilt the tests around how mail really arrives.'],
]

export function Rules() {
  return (
    <section id="rules" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
      <SectionHead eyebrow="how I work" title="Five rules I build by. Each one broke something first." />
      <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-3">
        {RULES.map(([title, incident], i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease, delay: (i % 3) * 0.08 }}
            className="group relative bg-panel p-6 transition-colors hover:bg-[#161a20] lg:last:col-span-1"
          >
            <span className="font-display text-5xl font-bold text-transparent [-webkit-text-stroke:1px_rgba(198,244,50,.55)] transition-colors group-hover:text-lime/20">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-3 font-display text-xl font-semibold">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              <b className="mb-1 block font-mono text-[11px] tracking-wider text-warn">THE INCIDENT</b>
              {incident}
            </p>
          </motion.li>
        ))}
        <li className="hidden flex-col justify-end bg-panel p-6 lg:flex">
          <p className="font-display text-2xl leading-snug font-semibold text-balance text-muted-foreground">
            The rule comes <span className="text-lime">after</span> the break, never before.
          </p>
        </li>
      </ol>
    </section>
  )
}
