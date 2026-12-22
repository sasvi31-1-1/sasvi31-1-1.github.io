import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { games, type Game } from '../data/studioConfig'
import { CoverArt } from './CoverArt'
import { LinkButton } from './LinkButton'
import { ProjectModal } from './ProjectModal'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'
import { NordlineShowcase } from './NordlineShowcase'
import { StatusBadge } from './StatusBadge'

function FeaturedCard({ game, onOpen }: { game: Game; onOpen: () => void }) {
  return (
    <Reveal as="article" className="group grid min-w-0 grid-cols-1 border border-line bg-ink-900/60 lg:grid-cols-12">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${game.title} dossier`}
        className="relative block overflow-hidden text-left lg:col-span-7"
      >
        <CoverArt
          game={game}
          className="aspect-[16/11] transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.025] lg:aspect-auto lg:h-full lg:min-h-[28rem]"
        />
        <div className="absolute left-5 top-5">
          <StatusBadge status={game.status} />
        </div>
        <span className="label absolute bottom-5 left-5 flex items-center gap-2 text-bone opacity-80 transition-all duration-500 group-hover:gap-4 group-hover:opacity-100">
          Open dossier <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
        </span>
      </button>

      <div className="flex flex-col justify-between gap-12 border-t border-line p-6 sm:p-9 lg:col-span-5 lg:border-l lg:border-t-0">
        <div>
          <p className="label text-dust">Flagship — 01</p>
          <h3 className="display mt-6 text-[clamp(2.4rem,5vw,4.4rem)] text-bone">{game.title}</h3>
          {game.codename && (
            <p className="label mt-4 text-ash">
              {game.codename} <span className="mx-1 text-ember">→</span> {game.title}
            </p>
          )}
          <p className="mt-6 max-w-md text-lg leading-snug text-ash">{game.shortDescription}</p>

          <dl className="mt-10 grid grid-cols-2 gap-x-6">
            <div className="border-t border-line py-3.5">
              <dt className="label text-dust">Genre</dt>
              <dd className="mt-1 text-bone">{game.genre}</dd>
            </div>
            <div className="border-t border-line py-3.5">
              <dt className="label text-dust">Platform</dt>
              <dd className="mt-1 text-bone">{game.platforms.join(' · ')}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap gap-3">
          <LinkButton label="Steam" url={game.links.steam} />
          <LinkButton label="Trailer" url={game.links.trailer} />
          <button type="button" className="btn btn-solid" onClick={onOpen}>
            Details
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </div>
    </Reveal>
  )
}

function SlotCard({ game, onOpen, i }: { game: Game; onOpen: () => void; i: number }) {
  return (
    <Reveal as="article" delay={0.08 * i} className="group min-w-0 border border-line bg-ink-900/40">
      <button type="button" onClick={onOpen} className="block w-full text-left" aria-label={`Open ${game.title} (${game.codename}) dossier`}>
        <div className="relative overflow-hidden">
          <CoverArt
            game={game}
            className="aspect-[16/8] transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
          />
          <div className="absolute left-5 top-5">
            <StatusBadge status={game.status} />
          </div>
        </div>
        <div className="flex items-end justify-between gap-6 border-t border-line p-6">
          <div>
            <p className="label text-dust">{game.codename}</p>
            <h3 className="display mt-3 text-3xl text-bone">{game.title}</h3>
            <p className="mt-3 max-w-sm text-ash">{game.shortDescription}</p>
          </div>
          <ArrowUpRight
            size={20}
            strokeWidth={1.25}
            aria-hidden
            className="shrink-0 text-dust transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ember"
          />
        </div>
      </button>
    </Reveal>
  )
}

export function Projects() {
  const [active, setActive] = useState<Game | null>(null)
  const close = useCallback(() => setActive(null), [])

  const featured = games.find((g) => g.featured) ?? games[0]
  const others = games.filter((g) => g.id !== featured?.id)

  if (!featured) return null

  return (
    <section id="projects" className="relative bg-ink-950">
      <NordlineShowcase game={featured} onOpen={() => setActive(featured)} />
      <div className="container-flint py-28 md:py-40">
        <SectionHeading
          index="01"
          label="Projects"
          title="Current work."
          aside={`${String(games.length).padStart(2, '0')} slots`}
        />

        <div className="mt-14 space-y-5 md:mt-20 md:space-y-6">
          <FeaturedCard game={featured} onOpen={() => setActive(featured)} />
          {others.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
              {others.map((g, i) => (
                <SlotCard key={g.id} game={g} i={i} onOpen={() => setActive(g)} />
              ))}
            </div>
          )}
        </div>

        <Reveal className="label mt-10 flex items-center gap-3 text-dust">
          <span className="h-px w-8 bg-line-strong" />
          More projects will follow. Genre is not a constraint.
        </Reveal>
      </div>

      <AnimatePresence>
        {active && (
          <ProjectModal key={active.id} game={active} onClose={close} />
        )}
      </AnimatePresence>

      <motion.span className="sr-only" aria-live="polite">
        {active ? `${active.title} dossier opened` : ''}
      </motion.span>
    </section>
  )
}
