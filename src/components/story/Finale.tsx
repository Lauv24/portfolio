import { motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, FileText, Mail, Phone } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { GithubIcon, LinkedinIcon } from '@/components/site/BrandIcons'
import { openResume } from '@/lib/resume'
import { CONTACT, RESUME_URL } from '@/lib/site'

import { ease, Kicker, useLive } from './kit'

function Marquee() {
  const [ref, live] = useLive<HTMLDivElement>()
  const phrase = (
    <span className="flex shrink-0 items-center gap-8 pr-8">
      <span>Let's build something that runs itself</span>
      <span className="text-lime">✦</span>
      <span className="text-transparent [-webkit-text-stroke:1.5px_rgba(236,238,241,.5)]">data that answers back</span>
      <span className="text-lime">✦</span>
    </span>
  )
  return (
    <div ref={ref} aria-hidden className="-rotate-2 overflow-hidden border-y border-lime/30 bg-lime/[0.04] py-5 sm:py-7">
      <div
        className="flex w-max animate-[marquee-x_28s_linear_infinite] font-display text-4xl font-semibold whitespace-nowrap sm:text-7xl"
        style={{ animationPlayState: live ? 'running' : 'paused' }}
      >
        {phrase}
        {phrase}
        {phrase}
        {phrase}
      </div>
    </div>
  )
}

function Row({ icon, label, value, href, copy, onClick, i }: { icon: ReactNode; label: string; value: string; href: string; copy?: string; onClick?: (e: React.MouseEvent) => void; i: number }) {
  const [done, setDone] = useState(false)
  const ext = href.startsWith('http')
  return (
    <motion.li
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.6, ease, delay: i * 0.06 }}
      className="group relative border-b border-white/10"
    >
      <a
        href={href}
        onClick={onClick}
        target={ext ? '_blank' : undefined}
        rel={ext ? 'noreferrer' : undefined}
        className={`relative flex min-h-20 items-center gap-3 overflow-hidden px-2 py-5 sm:min-h-28 sm:gap-8 sm:px-4 ${copy ? 'pr-14 sm:pr-24' : ''}`}
      >
        {/* fill wipes in from the left on hover */}
        <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-lime transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100" />
        <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-lime transition-colors group-hover:border-background/30 group-hover:text-background [&_svg]:size-4">
          {icon}
        </span>
        <span className="relative hidden w-32 shrink-0 font-mono text-xs tracking-wider text-muted-foreground uppercase transition-colors group-hover:text-background/70 sm:block">
          {label}
        </span>
        <span className="relative min-w-0 flex-1 truncate font-display text-base font-semibold min-[400px]:text-lg transition-colors group-hover:text-background sm:text-4xl">
          {value}
        </span>
        {!copy && <ArrowUpRight className="relative size-6 shrink-0 text-muted-foreground transition-all group-hover:rotate-45 group-hover:text-background sm:size-8" aria-hidden />}
      </a>
      {copy && (
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(copy).then(() => {
              setDone(true)
              window.setTimeout(() => setDone(false), 1600)
            })
          }}
          aria-label={done ? `${label} copied` : `Copy ${label}`}
          className="absolute top-1/2 right-2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-background/60 text-muted-foreground transition-colors hover:text-lime sm:right-4"
        >
          {done ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
        </button>
      )}
    </motion.li>
  )
}

export function Finale() {
  return (
    <section className="relative overflow-hidden pt-14 sm:pt-32">
      <Marquee />
      <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <span id="contact" className="block scroll-mt-6" />
        <Kicker n="08">output: contact</Kicker>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease }}
          className="mt-5 max-w-4xl font-display text-5xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-7xl lg:text-8xl"
        >
          Got messy data? <span className="text-lime">Send it over.</span>
        </motion.h2>
        <p className="mt-6 max-w-xl text-muted-foreground">
          Open to analytics, BI and AI-automation roles. Based in Mumbai.
        </p>

        <ul className="mt-12 border-t border-white/10">
          <Row i={0} icon={<Mail />} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} copy={CONTACT.email} />
          <Row i={1} icon={<Phone />} label="Phone" value={CONTACT.phoneDisplay} href={`tel:${CONTACT.phone}`} copy={CONTACT.phone} />
          <Row i={2} icon={<LinkedinIcon />} label="LinkedIn" value="manav-gandhi" href={CONTACT.linkedin} />
          <Row i={3} icon={<GithubIcon />} label="GitHub" value="Lauv24" href={CONTACT.github} />
          <Row i={4} icon={<FileText />} label="Resume" value="Read the one-pager" href={RESUME_URL} onClick={openResume} />
        </ul>
      </div>
    </section>
  )
}

export function BigFooter() {
  return (
    <footer className="relative overflow-hidden pt-20">
      <motion.p
        aria-hidden
        initial={{ y: '40%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease }}
        className="text-center font-display text-[13.5vw] leading-[0.8] font-bold tracking-tighter whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1px_rgba(198,244,50,.35)]"
      >
        Manav Gandhi
      </motion.p>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-6 text-sm text-muted-foreground sm:px-6">
        <p>© 2026 Manav Gandhi · Mumbai, India</p>
        <p className="font-mono text-xs">Visuals with made-up numbers are marked sample or illustrative.</p>
        <a href="#main" className="font-mono text-xs hover:text-lime">
          back to top ↑
        </a>
      </div>
    </footer>
  )
}
