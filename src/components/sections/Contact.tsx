import { ArrowUpRight, Check, Copy, FileDown, Mail, Phone } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { GithubIcon, LinkedinIcon } from '@/components/site/BrandIcons'
import { BorderBeam } from '@/components/ui/border-beam'
import { ShimmerLink } from '@/components/ui/shimmer-link'
import { Reveal } from '@/components/work/ui'
import { CONTACT, RESUME_URL } from '@/lib/site'
import { openResume } from '@/lib/resume'

function Row({ icon, label, value, href, copy }: { icon: ReactNode; label: string; value: string; href: string; copy?: string }) {
  const [done, setDone] = useState(false)
  const external = href.startsWith('http')
  return (
    <div className="group flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 transition-colors hover:border-lime/40">
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-4"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lime/10 text-lime [&_svg]:size-4.5">{icon}</span>
        <span className="min-w-0">
          <span className="block text-[11px] text-muted-foreground">{label}</span>
          <span className="block truncate text-sm font-medium">{value}</span>
        </span>
        <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lime" aria-hidden />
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
          aria-label={done ? `${label} copied` : `Copy ${label.toLowerCase()}`}
          className="mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-white/10 hover:text-foreground"
        >
          {done ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
        </button>
      )}
    </div>
  )
}

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-panel p-6 sm:p-10">
          <div aria-hidden className="absolute -top-40 -left-20 size-[28rem] rounded-full bg-lime/10 blur-3xl" />
          <BorderBeam size={160} duration={9} colorFrom="#c6f432" colorTo="#2dd4bf" borderWidth={1.5} />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p className="font-mono text-xs tracking-wider text-lime uppercase">// contact</p>
              <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
                Got a process that still runs on copy and paste?
              </h2>
              <p className="mt-4 max-w-lg text-lg text-muted-foreground">
                Or numbers nobody trusts? Tell me what is slow, manual or unclear. I will tell you what I would build, and what I would
                test before trusting it.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ShimmerLink
                  href={`mailto:${CONTACT.email}?subject=Hello%20Manav`}
                  background="var(--lime)"
                  shimmerColor="#ffffff"
                  borderRadius="14px"
                  className="h-12 gap-2 px-6 text-base font-semibold text-background"
                >
                  <Mail className="size-4" aria-hidden /> Email me
                </ShimmerLink>
                <a
                  href={RESUME_URL}
                  onClick={openResume}
                  className="inline-flex h-12 items-center gap-2 rounded-[14px] border border-white/15 bg-black/30 px-6 text-base transition-colors hover:border-lime/50 hover:text-lime"
                >
                  <FileDown className="size-4" aria-hidden /> Resume
                </a>
              </div>
            </div>
            <div className="grid gap-2.5">
              <Row icon={<Mail />} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} copy={CONTACT.email} />
              <Row icon={<Phone />} label="Phone" value={CONTACT.phoneDisplay} href={`tel:${CONTACT.phone}`} copy={CONTACT.phone} />
              <Row icon={<LinkedinIcon />} label="LinkedIn" value="manav-gandhi" href={CONTACT.linkedin} />
              <Row icon={<GithubIcon />} label="GitHub" value="Lauv24" href={CONTACT.github} />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:px-6">
        <p>Manav Gandhi · Mumbai, India</p>
        <p className="font-mono text-xs">All demo data on this page is sample data.</p>
      </div>
    </footer>
  )
}
