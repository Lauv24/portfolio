import { MotionConfig } from 'motion/react'

import { DataCube } from '@/components/cube/DataCube'
import { Hero } from '@/components/hero/Hero'
import { Backdrop } from '@/components/site/Backdrop'
import { Nav } from '@/components/site/Nav'
import { CommandBar } from '@/components/site/CommandBar'
import { ResumeDialog } from '@/components/site/ResumeDialog'
import { SectionRail } from '@/components/site/SectionRail'
import { BigFooter, Finale } from '@/components/story/Finale'
import { Journey } from '@/components/story/Journey'
import { Pipeline } from '@/components/story/Pipeline'
import { Rules } from '@/components/story/Rules'
import { Toolbox } from '@/components/story/Toolbox'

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
        <Pipeline />
        <Toolbox />
        <Rules />
        <Journey />
        <Finale />
      </main>
      <BigFooter />
      <ResumeDialog />
      <CommandBar />
      <SectionRail />
    </MotionConfig>
  )
}

export default App
