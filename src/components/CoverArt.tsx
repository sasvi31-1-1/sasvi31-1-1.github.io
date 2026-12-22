import { useMemo } from 'react'
import { mulberry32 } from '../lib/originGeometry'
import type { Game } from '../data/studioConfig'

function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * Cover for a game. Uses `coverImage` when set; otherwise draws a quiet
 * placeholder from the game's id so the grid never looks broken.
 */
export function CoverArt({ game, className }: { game: Game; className?: string }) {
  const unannounced = game.status === 'Unannounced' || game.status === 'Concept'

  const lines = useMemo(() => {
    const rnd = mulberry32(hash(game.id))
    const n = 26
    const a1 = 20 + rnd() * 40
    const a2 = 8 + rnd() * 18
    const p1 = rnd() * 6.28
    const p2 = rnd() * 6.28
    return Array.from({ length: n }, (_, i) => {
      const base = 40 + (i / (n - 1)) * 320
      const pts: string[] = []
      for (let x = 0; x <= 800; x += 20) {
        const k = x / 800
        const y =
          base +
          Math.sin(k * 4.2 + p1 + i * 0.16) * a1 * (0.35 + k) +
          Math.sin(k * 9.5 + p2 - i * 0.1) * a2 * (1.1 - k)
        pts.push(`${x},${y.toFixed(1)}`)
      }
      return pts.join(' ')
    })
  }, [game.id])

  if (game.coverImage) {
    return (
      <div className={`relative overflow-hidden bg-ink-850 ${className ?? ''}`}>
        <img src={game.coverImage} alt={`${game.title} key art`} className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-ink-850 ${className ?? ''}`} role="img" aria-label={`${game.title} — placeholder art`}>
      {!unannounced ? (
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id={`cv-${game.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#20262b" />
              <stop offset="1" stopColor="#0d0f11" />
            </linearGradient>
          </defs>
          <rect width="800" height="400" fill={`url(#cv-${game.id})`} />
          {lines.map((pts, i) => (
            <polyline
              key={i}
              points={pts}
              fill="none"
              stroke="#ece7dd"
              strokeOpacity={0.05 + (i / lines.length) * 0.16}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {/* the one line */}
          <polyline points={lines[Math.floor(lines.length * 0.58)]} fill="none" stroke="#e8672a" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      ) : (
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <rect width="800" height="400" fill="#101214" />
          <g stroke="#ece7dd" strokeOpacity="0.07" vectorEffect="non-scaling-stroke">
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`v${i}`} x1={i * 57} y1="0" x2={i * 57} y2="400" vectorEffect="non-scaling-stroke" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 57} x2="800" y2={i * 57} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <g stroke="#ece7dd" strokeOpacity="0.4" fill="none" vectorEffect="non-scaling-stroke">
            <path d="M360 160 V140 H380 M440 140 H460 V160 M460 240 V260 H440 M380 260 H360 V240" vectorEffect="non-scaling-stroke" />
          </g>
          <path d="M392 200 H408 M400 192 V208" stroke="#e8672a" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
    </div>
  )
}
