import type { GameStatus } from '../data/studioConfig'

export function StatusBadge({ status }: { status: GameStatus }) {
  const live = status === 'In Development' || status === 'Released'
  return (
    <span className="label inline-flex items-center gap-2 border border-line-strong bg-ink-950/60 px-2.5 py-1.5 text-bone backdrop-blur-sm">
      <span className={`h-1.5 w-1.5 rounded-full ${live ? 'pulse-dot bg-ember' : 'bg-dust'}`} aria-hidden />
      {status}
    </span>
  )
}
