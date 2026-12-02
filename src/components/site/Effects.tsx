import Lenis from 'lenis'
import { lazy, Suspense, useEffect, useState } from 'react'

// WebGL fluid trail from React Bits. Loaded on its own, only where it makes sense.
const SplashCursor = lazy(() => import('@/components/fx/SplashCursor'))

function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}

/** Site-wide feel: Lenis smooth scrolling and, on desktop, the lime fluid cursor trail. */
export function Effects() {
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  const desktop = useMedia('(pointer: fine) and (min-width: 1024px)')

  useEffect(() => {
    if (reduce) return
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } })
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [reduce])

  if (reduce || !desktop) return null
  return (
    <Suspense fallback={null}>
      <SplashCursor
        colors={['#c6f432', '#2dd4bf', '#a3e635']}
        rainbow={false}
        intensity={0.55}
        size={0.9}
        trail={0.8}
        quality="medium"
        zIndex={30}
        style={{ mixBlendMode: 'screen' }}
        intro
      />
    </Suspense>
  )
}
