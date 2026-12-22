import { motion, useScroll as useFramerScroll, useTransform } from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'
import { useRef } from 'react'
import { games, studioInfo } from '../data/studioConfig'
import { HeroBackdrop } from './HeroBackdrop'
import { useScroll } from './SmoothScroll'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'

const EASE = [0.16, 1, 0.3, 1] as const

function Line({ children, delay }: { children: string; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className="block"
        initial={{ y: '112%' }}
        animate={{ y: 0 }}
        transition={{ duration: 1.25, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Hero() {
  const { scrollTo } = useScroll()
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useFramerScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '-8%'])

  const flagship = games.find((g) => g.id === studioInfo.status.gameId)
  const live = flagship?.status === 'In Development' || flagship?.status === 'Released'

  return (
    <section ref={ref} id="top" className="relative isolate min-h-[100svh] overflow-hidden">
      {/* depth: cold light from the upper right, quiet vignette */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(60% 55% at 78% 30%, rgb(52 60 66 / 0.55) 0%, transparent 70%), radial-gradient(90% 70% at 10% 100%, rgb(23 25 28 / 1) 0%, transparent 70%), linear-gradient(180deg, #0a0b0c 0%, #0c0e10 100%)',
        }}
      />

      {/* architectural hairlines */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="container-flint relative h-full">
          {[25, 50, 75].map((p) => (
            <span key={p} className="absolute bottom-0 top-0 w-px bg-line opacity-60" style={{ left: `${p}%` }} />
          ))}
        </div>
      </div>

      <HeroBackdrop className="pointer-events-none absolute inset-0 -z-[5] h-full w-full" />

      <div className="container-flint relative flex min-h-[100svh] flex-col pt-16">
        {/* headline */}
        <motion.div style={{ y: textY }} className="mt-auto pb-10 pt-24 md:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.9, ease: EASE }}
          >
            {flagship && (
              <button
                type="button"
                onClick={() => scrollTo('#nordline')}
                className="label group mb-8 inline-flex items-center gap-3 border border-line px-3.5 py-2 text-ash transition-colors hover:border-line-strong hover:text-bone"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${live ? 'pulse-dot bg-ember' : 'bg-dust'}`}
                  aria-hidden
                />
                {studioInfo.status.label}
              </button>
            )}
          </motion.div>

          <h1
            className="display text-bone"
            style={{ fontSize: 'clamp(2.7rem, 10.6vw, 10.5rem)' }}
            aria-label={studioInfo.name}
          >
            <Line delay={0.15}>Flint</Line>
            <Line delay={0.27}>Interactive</Line>
          </h1>

          <div className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 1, ease: EASE }}
              className="flex flex-col gap-7"
            >
              <p className="max-w-[26rem] text-xl leading-snug text-bone md:text-2xl">
                {studioInfo.tagline}
              </p>
              <div>
                <button type="button" className="btn btn-solid" onClick={() => scrollTo('#nordline')}>
                  See the game
                  <ArrowDownRight size={16} strokeWidth={1.5} aria-hidden />
                </button>
              </div>
            </motion.div>

            <motion.button
              type="button"
              onClick={() => scrollTo('#origin')}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4, duration: 1 }}
              className="label hidden items-center gap-4 text-dust transition-colors hover:text-bone md:flex"
              aria-label="Scroll to the origin story"
            >
              Scroll
              <span className="relative block h-10 w-px overflow-hidden bg-line-strong">
                <motion.span
                  className="absolute inset-x-0 top-0 h-4 bg-ember"
                  animate={reduced ? undefined : { y: ['-100%', '260%'] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
