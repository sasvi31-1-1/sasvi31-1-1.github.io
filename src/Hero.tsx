import { useEffect, useRef, useState } from 'react'
import { game } from './data/studioConfig'

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const speed = useRef<HTMLSpanElement>(null)
  const alt = useRef<HTMLSpanElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cancelled = false
    let cleanup = () => {}

    // The page is usable at once with the still image; the 3D run loads after it.
    void (async () => {
      try {
        const [{ createDescent }] = await Promise.all([import('./scene/descent'), document.fonts.ready])
        if (cancelled) return
        const run = createDescent(el, {
          still,
          onTelemetry: (v, a) => {
            if (speed.current) speed.current.textContent = String(Math.round(v))
            if (alt.current) alt.current.textContent = String(Math.round(a))
          },
        })
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? run.start() : run.stop()))
        io.observe(el)
        cleanup = () => {
          io.disconnect()
          run.dispose()
        }
        setReady(true)
      } catch {
        // No WebGL: the still image stays.
      }
    })()

    return () => {
      cancelled = true
      cleanup()
    }
  }, [])

  return (
    <section
      className="relative isolate flex h-[100svh] min-h-[34rem] flex-col justify-between overflow-hidden bg-[#8fb6d3] bg-cover bg-center text-white"
      style={{ backgroundImage: 'url(./descent.jpg)' }}
    >
      <canvas
        ref={canvas}
        aria-hidden
        className={`absolute inset-0 -z-20 h-full w-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[55%] bg-gradient-to-b from-[#0a2a48]/80 via-[#0a2a48]/45 to-transparent" />

      <div className="wrap pt-6 md:pt-8">
        <h1 className="title wide">{game.title}</h1>
        <p className="mt-3 text-lg font-medium md:mt-5 md:text-2xl">{game.tagline}</p>
        <p className="mt-1 md:hidden">
          {game.status} for {game.platform}
        </p>
      </div>

      <div className="wrap flex items-end justify-end gap-6 pb-6 md:justify-between text-ink md:pb-8">
        <p className="hidden font-medium leading-snug md:block">
          {game.status}
          <br />
          {game.platform}, {game.engine}
        </p>
        <p aria-hidden className="text-right font-medium leading-snug tabular-nums">
          <span ref={speed}>62</span> km/h
          <br />
          <span ref={alt}>2700</span> m
        </p>
      </div>
    </section>
  )
}
