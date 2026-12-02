import { MotionConfig } from 'motion/react'

import { DataCube } from '@/components/cube/DataCube'
import { Hero } from '@/components/hero/Hero'
import { Backdrop } from '@/components/site/Backdrop'
import { Contact, Footer } from '@/components/sections/Contact'
import { Experience } from '@/components/sections/Experience'
import { Projects } from '@/components/sections/Projects'
import { Rules } from '@/components/sections/Rules'
import { Nav } from '@/components/site/Nav'
import { ResumeDialog } from '@/components/site/ResumeDialog'
import { Work } from '@/components/work/Work'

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
      <Nav />
      <main id="main">
        <Hero />
        <DataCube />
        <Work />
        <Projects />
        <Rules />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <ResumeDialog />
    </MotionConfig>
  )
}

export default App
