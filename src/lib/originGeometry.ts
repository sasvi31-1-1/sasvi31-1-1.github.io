/**
 * Geometry for the "From Spark to Build" sequence.
 * Everything lives in a 1600 × 900 scene space. Contact point of the two flints
 * is the scene centre (800, 450).
 */

export const SCENE = { w: 1600, h: 900, cx: 800, cy: 450 } as const

type Pt = readonly [number, number]
const pts = (list: readonly Pt[]) => list.map(([x, y]) => `${x},${y}`).join(' ')

/* ── Act 1 · flint & steel ─────────────────────────────────────────────── */
// A raw flint nodule: glassy black core, chalky cortex on the back,
// a sharp knapped edge on the right whose tip sits on the contact point (0,0).
export const FLINT_BODY = pts([
  [4, -6],
  [-26, -84],
  [-104, -132],
  [-214, -118],
  [-300, -46],
  [-306, 52],
  [-236, 126],
  [-120, 142],
  [-40, 92],
  [-6, 34],
])
// cortex: the pale crust that wraps the back of the nodule
export const FLINT_CORTEX =
  'M-104 -132 Q-160 -140 -214 -118 Q-246 -110 -262 -84 Q-298 -70 -300 -46 Q-318 0 -306 52 ' +
  'Q-296 92 -262 106 Q-250 128 -236 126 Q-180 150 -120 142 ' +
  'L-136 114 Q-176 118 -206 96 Q-248 84 -258 46 Q-276 10 -262 -24 Q-256 -62 -222 -78 Q-188 -104 -150 -104 Q-120 -108 -104 -132 Z'
export const FLINT_PITS: [number, number, number][] = [
  [-280, 10, 2.2], [-262, -60, 1.6], [-230, 112, 2], [-196, -116, 1.4], [-292, 40, 1.3], [-170, 132, 1.8], [-244, -94, 1.2],
]
// knapping facets near the edge
export const FLINT_FACETS = [
  'M4 -6 L-58 -30 L-104 -132',
  'M-6 34 L-70 20 L-58 -30',
  'M-40 92 L-96 64 L-70 20',
  'M-96 64 L-150 40 L-180 -98',
]
// conchoidal ripples — the signature of struck flint
export const FLINT_RIPPLES = [
  'M-22 -60 C-40 -40 -42 -10 -30 12',
  'M-46 -74 C-70 -46 -72 -6 -56 26',
  'M-74 -92 C-104 -54 -106 2 -86 46',
  'M-24 58 C-44 70 -62 84 -76 108',
]
// glassy highlight
export const FLINT_GLINT = pts([
  [-30, -82],
  [-96, -118],
  [-120, -104],
  [-48, -64],
])

// Fire steel (striker): flat bar with a curled grip; the striking edge is y = 0.
export const STEEL_PATH =
  'M-14 0 L214 0 C262 0 282 -40 264 -72 C250 -98 222 -104 196 -104 L64 -104 C50 -104 44 -94 48 -86 L58 -74 L194 -74 ' +
  'C214 -74 230 -66 234 -52 C238 -38 228 -28 210 -28 L-14 -28 C-26 -28 -30 -18 -26 -10 Z'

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
