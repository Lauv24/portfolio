import { MotionConfig } from 'motion/react'

import { DataCube } from '@/components/cube/DataCube'
import { Hero } from '@/components/hero/Hero'
import { Backdrop } from '@/components/site/Backdrop'
import { Nav } from '@/components/site/Nav'
import { ResumeDialog } from '@/components/site/ResumeDialog'
import { Capabilities } from '@/components/story/Capabilities'
import { BigFooter, Finale } from '@/components/story/Finale'
import { Journey } from '@/components/story/Journey'
import { Lab } from '@/components/story/Lab'
import { Rules } from '@/components/story/Rules'
import { WorkReel } from '@/components/story/WorkReel'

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
        <Capabilities />
        <WorkReel />
        <Lab />
        <Rules />
        <Journey />
        <Finale />
      </main>
      <BigFooter />
      <ResumeDialog />
    </MotionConfig>
  )
}

export default App
