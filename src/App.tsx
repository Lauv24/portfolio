import { MotionConfig } from 'motion/react'

import { DataCube } from '@/components/cube/DataCube'
import { Hero } from '@/components/hero/Hero'
import { Backdrop } from '@/components/site/Backdrop'
import { Effects } from '@/components/site/Effects'
import { Nav } from '@/components/site/Nav'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-lime px-4 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Backdrop />
      <Effects />
      <Nav />
      <main id="main">
        <Hero />
        <DataCube />
        {/* Next: work demos, projects, rules, experience, contact. */}
        <section id="work" className="mx-auto max-w-7xl px-4 pb-32 sm:px-6">
          <div className="rounded-2xl border border-dashed p-10 text-center font-mono text-sm text-muted-foreground">
            preview build: the six demos, projects, rules, experience and contact come next
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default App
