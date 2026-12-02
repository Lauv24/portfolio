import { motion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { Marquee } from '@/components/ui/marquee'

const projects = ['aireview', 'mnemo', 'SpreadSheet-Automation', 'drone-security-analyst-agent']

// Starter page for the setup phase. The real portfolio is built later.
function App() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-6 text-foreground">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-xl text-center"
      >
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Manav Gandhi</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          AI-native analytics and BI engineer, Mumbai. A new portfolio is on the way.
        </p>
      </motion.div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <a href="mailto:manavhdgandhi@gmail.com">Email me</a>
        </Button>
        <Button asChild variant="outline">
          <a href="https://github.com/Lauv24" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href="https://www.linkedin.com/in/manav-gandhi-083a96284" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </Button>
      </div>

      <Marquee pauseOnHover className="max-w-xl [--duration:25s]">
        {projects.map((name) => (
          <span key={name} className="rounded-full border px-4 py-1 text-sm text-muted-foreground">
            {name}
          </span>
        ))}
      </Marquee>
    </main>
  )
}

export default App
