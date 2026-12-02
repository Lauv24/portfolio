import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FileText, Mail } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { Chip, Panel, PanelHead, Seg, useSeen } from './ui'

const PS = ['Client', 'Scope', 'Pricing', 'PDF']

export function ProposalEngine() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const [ref, seen] = useSeen<HTMLDivElement>(0.4)

  useEffect(() => {
    if (!seen || reduce) return
    let k = 0
    timer.current = window.setInterval(() => {
      k++
      if (k >= PS.length) return window.clearInterval(timer.current)
      setI(k)
    }, 1900)
    return () => window.clearInterval(timer.current)
  }, [seen, reduce])

  const pick = (k: number) => {
    window.clearInterval(timer.current)
    setI(k)
  }

  const block = (key: string, children: React.ReactNode) => (
    <motion.div key={key} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-t border-black/10 py-2.5">
      {children}
    </motion.div>
  )

  return (
    <Panel ref={ref} className="flex flex-col p-5 sm:p-6">
      <PanelHead icon={<FileText />} title="Proposal engine">
        <button
          type="button"
          onClick={() => pick(i >= PS.length - 1 ? 0 : i + 1)}
          className="inline-flex min-h-9 items-center rounded-lg border border-white/15 px-3 text-sm hover:border-lime/50"
        >
          Next step
        </button>
      </PanelHead>
      <div className="mt-4 grid flex-1 gap-4 sm:grid-cols-[8.5rem_1fr]">
        <ol className="flex gap-1.5 sm:flex-col">
          {PS.map((s, k) => (
            <li key={s} className="flex-1 sm:flex-none">
              <button
                type="button"
                onClick={() => pick(k)}
                aria-current={k === i ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition-colors',
                  k === i ? 'border-lime/60 bg-lime/10' : k < i ? 'border-white/10 text-ok' : 'border-white/10 text-muted-foreground',
                )}
              >
                <i className={cn('grid size-5 shrink-0 place-items-center rounded-full text-[10px] not-italic', k <= i ? 'bg-lime text-background' : 'bg-white/10')}>{k + 1}</i>
                <span className="max-sm:hidden">{s}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* the PDF being assembled */}
        <motion.div layout className="rounded-xl bg-[#f6f7f2] p-4 font-mono text-[12px] text-[#16181d] shadow-[0_20px_60px_-20px_rgba(198,244,50,.35)]">
          <div className="flex justify-between pb-2 font-semibold">
            <span>PROPOSAL P-0142</span>
            <span className="text-black/50">Entity A</span>
          </div>
          <AnimatePresence initial={false}>
            {block(
              'client',
              <p>
                <span className="text-black/50">Prepared for</span>
                <br />
                <b>Sample Traders Pvt Ltd</b>, Mumbai
                <br />
                <span className="text-black/50">Contact: Priya</span>
              </p>,
            )}
            {i >= 1 &&
              block(
                'scope',
                <table className="w-full">
                  <tbody>
                    {[
                      ['Setup and onboarding', '1,20,000'],
                      ['Annual licence, 3 modules', '2,40,000'],
                      ['Training', '60,000'],
                    ].map(([a, b]) => (
                      <tr key={a}>
                        <td>{a}</td>
                        <td className="text-right">{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>,
              )}
            {i >= 2 &&
              block(
                'price',
                <table className="w-full">
                  <tbody>
                    <tr>
                      <td>Subtotal</td>
                      <td className="text-right">4,20,000</td>
                    </tr>
                    <tr>
                      <td>GST 18%</td>
                      <td className="text-right">75,600</td>
                    </tr>
                    <tr className="font-bold">
                      <td>Total</td>
                      <td className="text-right">4,95,600</td>
                    </tr>
                  </tbody>
                </table>,
              )}
            {i >= 3 &&
              block(
                'pdf',
                <>
                  <span className="rounded bg-[#4b6410] px-1.5 py-0.5 text-[11px] font-semibold text-[#eaffb0]">PDF ready</span>
                  <p className="mt-2 text-black/55">Saved to Drive: /Clients/Sample Traders/Proposals</p>
                </>,
              )}
          </AnimatePresence>
        </motion.div>
      </div>
    </Panel>
  )
}

const SG = [
  { n: 'Lead', subj: 'Thanks for getting in touch', body: 'Hi Priya,\n\nThanks for your interest in the billing module. A member of our team will reach out within one working day to understand what you need.\n\nRegards,\nSample Sales Team' },
  { n: 'Proposal sent', subj: 'Your proposal is ready', body: 'Hi Priya,\n\nYour proposal P-0142 is attached. It covers setup, three modules and training. The pricing page is on top so you can review it quickly.\n\nTell me which part you would like to walk through and I will set up a call.\n\nRegards,\nSample Sales Team' },
  { n: 'Negotiation', subj: 'Following up on your pricing questions', body: 'Hi Priya,\n\nThanks for the feedback on pricing. I have noted your two points about the licence term and training. We will send a revised proposal shortly.\n\nRegards,\nSample Sales Team' },
  { n: 'Won', subj: 'Welcome aboard', body: 'Hi Priya,\n\nGreat to have Sample Traders with us. Onboarding starts next week, and your account manager will send the schedule today.\n\nRegards,\nSample Sales Team' },
]
const SG_OPTS = SG.map((s, i) => [String(i), s.n] as const)

export function StageEmail() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(1)
  const [prev, setPrev] = useState(0)
  const [n, setN] = useState(SG[1].body.length)
  const [ref, seen] = useSeen<HTMLDivElement>(0.4)

  const change = (k: number) => {
    setPrev(i)
    setI(k)
    setN(reduce ? SG[k].body.length : 0)
  }
  // replay the "type it out" once when it scrolls into view
  useEffect(() => {
    if (seen && !reduce) setN(0)
  }, [seen, reduce])
  useEffect(() => {
    if (n >= SG[i].body.length) return
    const t = window.setTimeout(() => setN((x) => x + 3), 16)
    return () => window.clearTimeout(t)
  }, [n, i])

  const s = SG[i]
  return (
    <Panel ref={ref} className="flex flex-col p-5 sm:p-6">
      <PanelHead icon={<Mail />} title="Stage change to email">
        <Chip>sample</Chip>
      </PanelHead>
      <p className="mt-2 text-muted-foreground">Move the deal to a new stage. The workflow notices the change and writes the client email from the deal record.</p>
      <Seg id="sg" label="Deal stage" options={SG_OPTS} value={String(i)} onChange={(v) => change(+v)} className="mt-4 self-start" />
      <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-white/10 bg-black/30">
        <div className="border-b border-white/10 px-4 py-3 font-mono text-[11.5px] leading-relaxed text-muted-foreground">
          <div>
            <b className="text-lime">event</b> stage changed: {SG[prev].n} → {s.n}
          </div>
          <div>
            <b className="text-foreground/80">to</b> priya@sample-traders.example
          </div>
          <div>
            <b className="text-foreground/80">subject</b> {s.subj}
          </div>
        </div>
        <p className="sr-only">{s.body}</p>
        <p aria-hidden className="min-h-48 px-4 py-3 text-sm leading-relaxed whitespace-pre-line">
          {s.body.slice(0, n)}
          {n < s.body.length && <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-lime" />}
        </p>
      </div>
    </Panel>
  )
}
