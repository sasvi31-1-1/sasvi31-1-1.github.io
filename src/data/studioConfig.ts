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
  location: string
  /** One-line origin used in the Studio section. */
  foundingContext: string
  /** Short live status line shown in the hero. Set `gameId` to a game in `games`. */
  status: { gameId: string; label: string }
}

export interface Social {
  name: 'Steam' | 'TikTok' | 'Instagram' | 'X / Twitter' | 'YouTube' | 'Discord' | 'LinkedIn'
  handle: string
  url: string
  /** Set to true once `url` is filled in. Disabled entries are shown dimmed. */
  enabled: boolean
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
  /** Previous / internal name. Shown as `codename → title`. Leave '' to hide. */
  codename: string
  status: GameStatus
  genre: string
  platforms: string[]
  shortDescription: string
  fullDescription: string[]
  /** Path or URL (e.g. '/covers/nordline.jpg' placed in /public). '' → generated placeholder art. */
  coverImage: string
  /** Short bullet list shown in the dossier. */
  pillars: string[]
  links: GameLinks
  featured?: boolean
  /** One-line hook shown big in the cinematic showcase. */
  tagline?: string
  /** Engine / tech line shown as a badge. */
  engine?: string
}

export interface TeamMember {
  name: string
  role: string
  line: string
}

/* ─────────────────────────────────────────────────────────── studio ── */

export const studioInfo: StudioInfo = {
  name: 'Flint Interactive',
  shortName: 'FLINT',
  tagline: 'Built to ignite.',
  email: 'hello.flintinteractive@outlook.com',
  // PLACEHOLDER — replace with the real location.
  location: 'Italy',
  foundingContext:
    'Founded by a group of school friends who stopped treating game development as a hobby and started building a studio.',
  status: { gameId: 'nordline', label: 'NORDLINE — IN DEVELOPMENT' },
}

/* ─────────────────────────────────────────────────────────── socials ── */
// Fill `url` + `handle`, then flip `enabled` to true.

export const socials: Social[] = [
  { name: 'Steam', handle: 'Flint Interactive', url: '', enabled: false },
  { name: 'TikTok', handle: '@flintinteractive', url: '', enabled: false },
  { name: 'Instagram', handle: '@flintinteractive', url: '', enabled: false },
  { name: 'X / Twitter', handle: '@flintinteractive', url: '', enabled: false },
  { name: 'YouTube', handle: 'Flint Interactive', url: '', enabled: false },
  { name: 'Discord', handle: 'Flint Interactive', url: '', enabled: false },
  { name: 'LinkedIn', handle: 'Flint Interactive', url: '', enabled: false },
]

/** Show not-yet-enabled socials dimmed (true) or hide them completely (false). */
export const showDisabledSocials = true

/* ───────────────────────────────────────────────────────────── games ── */

export const games: Game[] = [
  {
    id: 'nordline',
    title: 'NORDLINE',
    codename: 'ALPINE POV',
    status: 'In Development',
    genre: 'Alpine Ski Simulation',
    platforms: ['PC'],
    shortDescription: 'A first-person alpine ski simulator. Feel the mountain. Live the descent.',
    fullDescription: [
      'NORDLINE — originally ALPINE POV — is a first-person alpine skiing simulation for PC, designed from day one around a strong visual identity. The aim is a believable feel of skiing, and an immersion that makes every run feel lived, not just watched.',
      'The target is the photorealism of the most immersive productions, applied to the Alps: natural light, convincing materials, atmospheric depth, and a camera that delivers movement with immediacy. The feeling we chase is wearing an action cam and genuinely skiing down a mountain.',
      'The starting imagery is the Dolomites: rock walls, pistes cutting through forest, open valleys, ridges and high-altitude panoramas. Freedom of descent is central — explore, choose your own line, and focus on the pleasure and challenge of the run.',
      'Built in Unreal Engine 5. Development is phased: first a playable section that proves the quality of the descent and the visual identity, then the expansion of environment, content and simulation systems. Long-term goal: a PC release, with Steam as the intended platform.',
    ],
    coverImage: '',
    pillars: ['Simulation', 'Visual immersion', 'Sound presence', 'Unreal Engine 5'],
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
  {
    id: 'project-02',
    title: 'UNANNOUNCED',
    codename: 'PROJECT 02',
    status: 'Concept',
    genre: 'Undisclosed',
    platforms: ['TBA'],
    shortDescription: 'In early concept. Different genre, same standard.',
    fullDescription: [
      'A second project is in early concept. Genre, platform and scope are not public yet.',
      'Flint is built to make the right game, whatever genre it turns out to be.',
    ],
    coverImage: '',
    pillars: ['Genre: undisclosed', 'Status: concept'],
    links: { steam: '', website: '', trailer: '', pressKit: '' },
  },
  {
    id: 'project-03',
    title: 'UNANNOUNCED',
    codename: 'PROJECT 03',
    status: 'Unannounced',
    genre: 'Undisclosed',
    platforms: ['TBA'],
    shortDescription: 'Reserved. Nothing to show yet.',
    fullDescription: ['Reserved slot for a future project. Nothing to show yet.'],
    coverImage: '',
    pillars: [],
    links: { steam: '', website: '', trailer: '', pressKit: '' },
  },
]

/* ────────────────────────────────────────────────────────────── team ── */
// PLACEHOLDERS — replace names, roles and lines with the real founders.

export const team: TeamMember[] = [
  { name: 'Founder 01', role: 'Creative Direction', line: 'Owns the vision. Cuts what does not serve it.' },
  { name: 'Founder 02', role: 'Technical Direction', line: 'Owns the engine, the tools and the frame rate.' },
  { name: 'Founder 03', role: 'Production', line: 'Owns the schedule. Keeps the plan honest.' },
]

/* ─────────────────────────────────────────────────────────────── copy ── */

export const ethos = [
  {
    index: '01',
    title: 'Pragmatic Craft',
    body: 'We ship what works and cut what does not. Every system earns its place by making the game better — not by sounding good in a pitch.',
  },
  {
    index: '02',
    title: 'Team First',
    body: 'We started as friends at school and we still work like it: blunt feedback, shared ownership, no ego between us and the build.',
  },
  {
    index: '03',
    title: 'Genre Agnostic',
    body: 'NORDLINE is the first strike, not the identity. Flint exists to make the right game, in whatever genre it happens to be.',
  },
]

export const navLinks = [
  { label: 'PROJECTS', href: '#projects' },
  { label: 'ORIGIN', href: '#origin' },
  { label: 'STUDIO', href: '#studio' },
  { label: 'CONTACT', href: '#contact' },
]
