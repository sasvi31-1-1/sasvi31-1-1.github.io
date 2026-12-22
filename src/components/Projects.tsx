import { useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { games } from '../data/studioConfig'
import { NordlineShowcase } from './NordlineShowcase'
import { ProjectModal } from './ProjectModal'

export function Projects() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const game = games.find((g) => g.featured) ?? games[0]
  if (!game) return null

  return (
    <section id="nordline" className="relative bg-ink-950">
      <NordlineShowcase game={game} onOpen={() => setOpen(true)} />
      <AnimatePresence>{open && <ProjectModal key={game.id} game={game} onClose={close} />}</AnimatePresence>
    </section>
  )
}
