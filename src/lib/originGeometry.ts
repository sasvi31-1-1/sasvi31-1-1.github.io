/**
 * Geometry for the "From Spark to Build" sequence.
 * Everything lives in a 1600 × 900 scene space. Contact point of the two flints
 * is the scene centre (800, 450).
 */

export const SCENE = { w: 1600, h: 900, cx: 800, cy: 450 } as const

type Pt = readonly [number, number]
const pts = (list: readonly Pt[]) => list.map(([x, y]) => `${x},${y}`).join(' ')

/* ── Act 1 · the two flints ─────────────────────────────────────────────── */

// Left slab: striking edge on its right side (x ≈ -8…-14).
export const FLINT_LEFT = pts([
  [-8, -92],
  [-96, -170],
  [-252, -152],
  [-402, -62],
  [-424, 52],
  [-300, 144],
  [-120, 154],
  [-14, 88],
])
export const FLINT_LEFT_FACETS = [
  'M-96 -170 L-150 -20 L-14 88',
  'M-252 -152 L-206 40 L-300 144',
  'M-402 -62 L-250 -6',
]

// Right slab: asymmetrical on purpose.
export const FLINT_RIGHT = pts([
  [8, -80],
  [112, -152],
  [292, -160],
  [412, -42],
  [394, 82],
  [250, 152],
  [70, 140],
  [12, 72],
])
export const FLINT_RIGHT_FACETS = [
  'M112 -152 L150 -10 L12 72',
  'M292 -160 L240 30 L250 152',
  'M412 -42 L262 18',
]

/* ── Act 2 · the sheet (360 × 480, centred on 0,0) ──────────────────────── */

export const SHEET = { w: 360, h: 480 } as const

/* ── Act 3 · the fold ───────────────────────────────────────────────────── */
// Fold units are 240 × 320 (half-sheet is 120 × 320); the fold group is
// rendered at scale 1.5 so the folding sheet matches the 360 × 480 paper.
// Left half only; the right half is its mirror. Every polygon in a morph pair
// has the same number of points so GSAP can interpolate them.

export const FOLD_SCALE = 1.5

// Wing panel
export const W0 = pts([[0, -160], [-60, -160], [-120, -160], [-120, 160], [-60, 160], [0, 160]])
export const W1 = pts([[0, -160], [-60, -100], [-120, -40], [-120, 160], [-60, 160], [0, 160]])
export const W3 = pts([[0, -160], [-33, -62], [-66, 36], [-100, 132], [-30, 92], [0, 150]])

// Folded-over flap / inner facet
export const F0 = pts([[0, -160], [-60, -160], [-120, -160], [-120, -100], [-120, -40], [-60, -100]])
export const F1 = pts([[0, -160], [0, -100], [0, -40], [-60, -40], [-120, -40], [-60, -100]])
export const F3 = pts([[0, -160], [0, -40], [0, 60], [0, 150], [-30, 92], [-15, -34]])

export const PAPER = {
  sheet: '#e9e4d8',
  lit: '#ece7dd',
  underside: '#f7f3ea',
  shade: '#c4beaf',
  edge: 'rgba(16, 18, 20, 0.35)',
  ink: '#1d2023',
} as const

/* ── Act 4 · flight, window, room ───────────────────────────────────────── */

export const FLIGHT_PATH = 'M800 450 C 880 330 960 285 1050 330 S 1170 450 1232 474'

export const WINDOW = { x: 1020, y: 250, w: 360, h: 400 } as const

/** Camera end state: push in on the window. */
export const CAMERA_END = { s: 2.0, cx: 1200, cy: 452 } as const
export const CAMERA_END_MOBILE = { s: 1.75, cx: 1200, cy: 452 } as const

/* ── helpers ────────────────────────────────────────────────────────────── */

/** Tiny deterministic PRNG so the spark burst is identical on every load. */
export function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface SparkSpec {
  vx: number
  vy: number
  len: number
  width: number
  delay: number
}

export function makeSparks(count: number): SparkSpec[] {
  const rnd = mulberry32(7)
  return Array.from({ length: count }, () => {
    // Mostly a fan upwards/outwards, a few kicked down.
    const down = rnd() > 0.86
    const ang = down ? Math.PI * (0.05 + rnd() * 0.9) : -Math.PI * (0.03 + rnd() * 0.94)
    const spd = 200 + Math.pow(rnd(), 1.6) * 640
    return {
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      len: 14 + rnd() * 46,
      width: 0.9 + rnd() * 1.7,
      delay: rnd() * 0.12,
    }
  })
}
