import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Play, X } from 'lucide-react'
import type { Game } from '../data/studioConfig'
import { CoverArt } from './CoverArt'
import { LinkButton } from './LinkButton'
import { StatusBadge } from './StatusBadge'
import { useScroll } from './SmoothScroll'

const EASE = [0.16, 1, 0.3, 1] as const

function Spec({ k, v }: { k: string; v: string }) {
  return (
    <div className="border-t border-line py-4">
      <dt className="label text-dust">{k}</dt>
      <dd className="mt-1.5 text-bone">{v}</dd>
    </div>
  )
}

export function ProjectModal({ game, onClose }: { game: Game; onClose: () => void }) {
  const { stop, start } = useScroll()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // lock page scroll, restore focus on close
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    stop()
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.documentElement.style.overflow = prevOverflow
      start()
      previouslyFocused?.focus?.()
    }
  }, [stop, start])

  // Esc to close + focus trap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const titleId = `dossier-${game.id}`

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <button
        type="button"
        aria-label="Close dossier"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink-950/80 backdrop-blur-md"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="relative max-h-[94svh] w-full max-w-5xl overflow-y-auto overscroll-contain border border-line-strong bg-ink-900 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] sm:max-h-[90svh]"
        initial={{ opacity: 0, y: 40, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.99 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ink-900/90 px-5 py-3.5 backdrop-blur-md sm:px-8">
          <p className="label text-dust">
            Project dossier <span className="mx-2 text-line-strong">/</span>
            <span className="text-ash">{game.codename || game.id.toUpperCase()}</span>
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="label -mr-2 flex items-center gap-2 p-2 text-ash transition-colors hover:text-bone"
          >
            Close <X size={16} strokeWidth={1.5} aria-hidden />
          </button>
        </div>

        {/* media slot */}
        <div className="relative">
          <CoverArt game={game} className="aspect-[16/8]" />
          {game.links.trailer && (
            <a
              href={game.links.trailer}
              target="_blank"
              rel="noopener noreferrer"
              className="group absolute inset-0 flex items-center justify-center"
              aria-label={`Watch the ${game.title} trailer`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-bone/60 bg-ink-950/50 backdrop-blur transition-transform duration-500 group-hover:scale-110">
                <Play size={20} strokeWidth={1.5} className="translate-x-px" />
              </span>
            </a>
          )}
          {!game.links.trailer && (
            <span className="label absolute bottom-4 left-5 text-dust sm:left-8">Media — coming soon</span>
          )}
        </div>

        <div className="grid gap-10 p-5 sm:p-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <StatusBadge status={game.status} />
            <h3 id={titleId} className="display mt-6 text-[clamp(2.4rem,6vw,5rem)] text-bone">
              {game.title}
            </h3>
            {game.codename && game.title !== 'UNANNOUNCED' && (
              <p className="label mt-4 text-dust">
                {game.codename} <span className="mx-1 text-ember">→</span> {game.title}
              </p>
            )}
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-ash">
              {game.fullDescription.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {game.pillars.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {game.pillars.map((p) => (
                  <li key={p} className="label border border-line px-3 py-2 text-ash">
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-5">
            <dl>
              <Spec k="Status" v={game.status} />
              <Spec k="Genre" v={game.genre} />
              <Spec k="Platforms" v={game.platforms.join(' · ')} />
              {game.codename && <Spec k="Codename" v={game.codename} />}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton label="Steam" url={game.links.steam} />
              <LinkButton label="Website" url={game.links.website} />
              <LinkButton label="Trailer" url={game.links.trailer} />
              <LinkButton label="Press kit" url={game.links.pressKit} />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
