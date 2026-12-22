/**
 * FLINT INTERACTIVE — single source of truth.
 * Everything dynamic on the site is read from this file.
 * Edit values here; no UI component needs to be touched.
 */

/* ────────────────────────────────────────────────────────────── types ── */

export type GameStatus = 'In Development' | 'Released' | 'Concept' | 'Unannounced'

export interface StudioInfo {
  name: string
  shortName: string
  tagline: string
  /** Business email (copy-to-clipboard in the footer). */
  email: string
  /** Short live status line shown in the hero. Set `gameId` to a game in `games`. */
  status: { gameId: string; label: string }
}

export interface Social {
  name: 'Steam' | 'TikTok' | 'Instagram' | 'X / Twitter' | 'YouTube' | 'Discord' | 'LinkedIn'
  handle: string
  url: string
}

export interface GameLinks {
  steam: string
  website: string
  trailer: string
  pressKit: string
}

export interface Game {
  id: string
  title: string
  status: GameStatus
  genre: string
  platforms: string[]
  shortDescription: string
  fullDescription: string[]
  /** Path or URL (e.g. '/covers/nordline.jpg' placed in /public). '' → no image. */
  coverImage: string
  links: GameLinks
  featured?: boolean
  /** One-line hook shown big in the cinematic showcase. */
  tagline?: string
  /** Engine / tech line shown as a badge. */
  engine?: string
}

/* ─────────────────────────────────────────────────────────── studio ── */

export const studioInfo: StudioInfo = {
  name: 'Flint Interactive',
  shortName: 'FLINT',
  tagline: 'Built to ignite.',
  email: 'hello.flintinteractive@outlook.com',
  status: { gameId: 'nordline', label: 'NORDLINE — IN DEVELOPMENT' },
}

/* ─────────────────────────────────────────────────────────── socials ── */
// Fill `url` and the link appears in the footer. Empty ones are not shown.

export const socials: Social[] = [
  { name: 'Steam', handle: 'Flint Interactive', url: '' },
  { name: 'TikTok', handle: '@flintinteractive', url: '' },
  { name: 'Instagram', handle: '@flintinteractive', url: '' },
  { name: 'X / Twitter', handle: '@flintinteractive', url: '' },
  { name: 'YouTube', handle: 'Flint Interactive', url: '' },
  { name: 'Discord', handle: 'Flint Interactive', url: '' },
  { name: 'LinkedIn', handle: 'Flint Interactive', url: '' },
]

/* ───────────────────────────────────────────────────────────── games ── */

export const games: Game[] = [
  {
    id: 'nordline',
    title: 'NORDLINE',
    status: 'In Development',
    genre: 'Alpine Ski Simulation',
    platforms: ['PC'],
    shortDescription: 'A first-person alpine ski simulator. Feel the mountain. Live the descent.',
    fullDescription: [
      'NORDLINE is a first-person alpine ski simulator. It should feel like wearing an action cam and actually skiing down a mountain.',
      'The mountains are inspired by the Dolomites: rock walls, pistes through the forest, open valleys and high ridges. Explore, choose your line and ski it.',
    ],
    coverImage: '',
    featured: true,
    tagline: 'Feel the mountain. Live the descent.',
    engine: 'Unreal Engine 5',
    links: {
      steam: '',
      website: '',
      trailer: '',
      pressKit: '',
    },
  },
]

export const navLinks = [
  { label: 'ORIGIN', href: '#origin' },
  { label: 'NORDLINE', href: '#nordline' },
  { label: 'CONTACT', href: '#contact' },
]
