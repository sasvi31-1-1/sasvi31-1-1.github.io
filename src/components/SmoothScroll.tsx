import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'
import { registerGsap } from '../lib/gsap'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'

interface ScrollApi {
  scrollTo: (target: string | number | HTMLElement, opts?: { offset?: number; immediate?: boolean }) => void
  stop: () => void
  start: () => void
}

const ScrollContext = createContext<ScrollApi | null>(null)

export function useScroll(): ScrollApi {
  const ctx = useContext(ScrollContext)
  if (!ctx) throw new Error('useScroll must be used inside <SmoothScroll>')
  return ctx
}

/**
 * Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis
 * share the exact same frame. Falls back to native scrolling when the user
 * prefers reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (reduced) return
    const { gsap, ScrollTrigger } = registerGsap()

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reduced])

  const api = useMemo<ScrollApi>(
    () => ({
      scrollTo(target, opts) {
        const lenis = lenisRef.current
        if (lenis) {
          lenis.scrollTo(target, { offset: opts?.offset ?? 0, immediate: opts?.immediate, duration: 1.4 })
          return
        }
        // native fallback
        const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
        if (typeof el === 'number') {
          window.scrollTo({ top: el, behavior: 'auto' })
        } else if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + (opts?.offset ?? 0)
          window.scrollTo({ top, behavior: 'auto' })
        } else if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' })
        }
      },
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  )

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}
