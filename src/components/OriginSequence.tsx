import { useLayoutEffect, useMemo, useRef } from 'react'
import { registerGsap } from '../lib/gsap'
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useMediaQuery'
import {
  CAMERA_END,
  CAMERA_END_MOBILE,
  F0,
  F1,
  F3,
  FLINT_BODY,
  FLINT_CORTEX,
  FLINT_FACETS,
  FLINT_GLINT,
  FLINT_PITS,
  FLINT_RIPPLES,
  STEEL_PATH,
  FLIGHT_PATH,
  FOLD_SCALE,
  PAPER,
  SHEET,
  W0,
  W1,
  W3,
  WINDOW,
  makeSparks,
} from '../lib/originGeometry'

/* ── content ───────────────────────────────────────────────────────────── */

const ACTS = [
  { n: '01', name: 'Strike', caption: 'It started with a spark.' },
  { n: '02', name: 'Blueprint', caption: 'Not a hobby. A blueprint.' },
  { n: '03', name: 'Fold', caption: 'Ideas mean nothing until they leave the page.' },
  { n: '04', name: 'Ignite', caption: 'Built to ignite.' },
] as const

interface Note {
  id: string
  text: string
  x: number
  y: number
  size: number
  w: number
  start: number
  dur: number
}

const NOTES: Note[] = [
  { id: 'n1', text: 'core physics', x: -150, y: -168, size: 40, w: 260, start: 27, dur: 4 },
  { id: 'n2', text: 'no shortcuts', x: -62, y: 118, size: 32, w: 230, start: 40, dur: 3.6 },
  { id: 'n3', text: 'make it real', x: -150, y: 206, size: 46, w: 300, start: 44.5, dur: 3.6 },
]

interface Ink {
  d?: string
  circle?: { cx: number; cy: number; r: number }
  accent?: boolean
  start: number
  dur: number
  w?: number
}

const INK: Ink[] = [
  { d: 'M-150 -156 C -108 -148 -50 -162 44 -154', accent: true, start: 30.5, dur: 1.8, w: 2.4 },
  // axes + arrow heads
  { d: 'M-150 42 L-150 -118 M-156 -106 L-150 -119 L-144 -106', start: 31, dur: 1.8 },
  { d: 'M-150 42 L32 42 M20 36 L33 42 L20 48 M-110 37 L-110 47 M-70 37 L-70 47 M-30 37 L-30 47', start: 32, dur: 2 },
  // the curve
  { d: 'M-146 32 C -122 -24 -102 -104 -62 -96 S -12 14 30 -4', start: 33.5, dur: 4, w: 2.6 },
  // force vectors
  { circle: { cx: 98, cy: -62, r: 22 }, start: 36, dur: 1.8 },
  { d: 'M112 -76 L152 -120 M152 -120 L136 -116 M152 -120 L148 -104', start: 37.2, dur: 1.6 },
  { d: 'M98 -38 L98 14 M98 14 L92 2 M98 14 L104 2', start: 38, dur: 1.6 },
  // wireframe volume
  {
    d: 'M-150 92 L-100 92 L-100 142 L-150 142 Z M-132 74 L-82 74 L-82 124 L-132 124 Z M-150 92 L-132 74 M-100 92 L-82 74 M-100 142 L-82 124 M-150 142 L-132 124',
    start: 38.5,
    dur: 3.4,
  },
  { d: 'M-62 130 C -20 138 40 124 110 132', accent: true, start: 43, dur: 1.6, w: 2.4 },
  { d: 'M-150 218 C -90 228 10 212 92 222', accent: true, start: 47, dur: 1.8, w: 2.8 },
  // spark glyph
  { d: 'M116 192 L116 222 M101 207 L131 207 M105 196 L127 218 M127 196 L105 218', accent: true, start: 48.2, dur: 1.2, w: 2.2 },
]

/* ── component ─────────────────────────────────────────────────────────── */

export function OriginSequence() {
  const rootRef = useRef<HTMLElement>(null)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reduced = usePrefersReducedMotion()
  const sparks = useMemo(() => makeSparks(isMobile ? 18 : 32), [isMobile])
  // viewBox stays centred on (800, 450); portrait gets a tall window onto the same scene
  const viewBox = isMobile ? '400 -100 800 1100' : '0 0 1600 900'

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const { gsap, ScrollTrigger } = registerGsap()
    ScrollTrigger.config({ ignoreMobileResize: true })

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root)
      const one = <T extends Element>(sel: string) => q(sel)[0] as unknown as T
      const all = <T extends Element>(sel: string) => q(sel) as unknown as T[]

      const svg = one<SVGSVGElement>('.scene')
      const camEl = one<SVGGElement>('.cam')
      const planeEl = one<SVGGElement>('.plane')
      const flightPath = one<SVGPathElement>('.flightPath')
      const sparkEls = all<SVGGElement>('.spark')
      const pathLen = flightPath.getTotalLength()
      const camEnd = isMobile ? CAMERA_END_MOBILE : CAMERA_END

      /* proxies — tweened by the timeline, applied to the DOM in render() */
      const cam = { s: 1, cx: 800, cy: 450 }
      const pl = { x: 800, y: 450, rot: -3, sc: 1, fp: 0 }
      const sp = { t: 0 }
      // act 1 actors: the flint nodule and the fire steel
      const fl = { x: -160, y: 0, rot: 0, op: 0 }
      const stl = { x: 470, y: -330, rot: -32, op: 0 }
      const flintEl = one<SVGGElement>('.shardL')
      const steelEl = one<SVGGElement>('.shardR')
      const fo = { k: 1 }
      const halfEls = all<SVGGElement>('.half')

      // launch angle = tangent of the flight path at its start
      const a = flightPath.getPointAtLength(0)
      const b = flightPath.getPointAtLength(2)
      const launchRot = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90

      const G = 420
      const render = () => {
        // camera
        const s = cam.s
        camEl.setAttribute('transform', `matrix(${s} 0 0 ${s} ${800 - s * cam.cx} ${450 - s * cam.cy})`)

        // plane / sheet
        let { x, y, rot, sc } = pl
        let op = 1
        if (pl.fp > 0) {
          const L = pl.fp * pathLen
          const p = flightPath.getPointAtLength(L)
          const p0 = flightPath.getPointAtLength(Math.max(0, L - 1.5))
          const p1 = flightPath.getPointAtLength(Math.min(pathLen, L + 1.5))
          x = p.x
          y = p.y
          rot = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI + 90 + Math.sin(pl.fp * Math.PI * 2.4) * 3
          sc = pl.sc + (0.3 - pl.sc) * Math.pow(pl.fp, 0.9)
          op = 1 - Math.min(1, Math.max(0, (pl.fp - 0.9) / 0.1))
        }
        planeEl.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(4)})`)
        planeEl.setAttribute('opacity', op.toFixed(3))

        // flint & steel
        flintEl.setAttribute('transform', `translate(${fl.x.toFixed(1)} ${fl.y.toFixed(1)}) rotate(${fl.rot.toFixed(2)})`)
        flintEl.setAttribute('opacity', fl.op.toFixed(3))
        steelEl.setAttribute('transform', `translate(${stl.x.toFixed(1)} ${stl.y.toFixed(1)}) rotate(${stl.rot.toFixed(2)})`)
        steelEl.setAttribute('opacity', stl.op.toFixed(3))

        // fold: close/open both halves around the keel
        for (const h of halfEls) h.setAttribute('transform', `scale(${fo.k.toFixed(4)} 1)`)

        // sparks
        const t = sp.t
        for (let i = 0; i < sparkEls.length; i++) {
          const g = sparkEls[i]
          const s2 = sparks[i]
          const tt = (t - s2.delay) / (1 - s2.delay)
          if (tt <= 0 || tt >= 1) {
            g.setAttribute('opacity', '0')
            continue
          }
          const f = 1 - (1 - tt) * (1 - tt)
          const df = 2 * (1 - tt)
          const px = s2.vx * 0.82 * f
          const py = s2.vy * 0.82 * f + G * tt * tt
          const dx = s2.vx * 0.82 * df
          const dy = s2.vy * 0.82 * df + 2 * G * tt
          const ang = (Math.atan2(dy, dx) * 180) / Math.PI
          const len = s2.len * (1 - tt * 0.65)
          g.setAttribute('opacity', Math.pow(1 - tt, 1.25).toFixed(3))
          g.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${ang.toFixed(1)})`)
          const lines = g.children
          lines[0].setAttribute('transform', `scale(${len.toFixed(1)} ${(s2.width * 3.4).toFixed(2)})`)
          lines[1].setAttribute('transform', `scale(${(len * 0.74).toFixed(1)} ${(s2.width * 1.6).toFixed(2)})`)
        }
      }

      /* ── initial state ─────────────────────────────────────────────── */
      // stroke-draw setup
      all<SVGGeometryElement>('.draw').forEach((el) => {
        const len = Math.ceil(el.getTotalLength()) + 2
        el.style.strokeDasharray = `${len}`
        el.style.strokeDashoffset = `${len}`
        el.dataset.len = String(len)
      })

      gsap.set(all('.fold'), { opacity: 0 })
      gsap.set(all('.room'), { opacity: 0 })
      gsap.set(all('.flash'), { opacity: 0 })
      gsap.set(all('.flare'), { opacity: 0 })
      gsap.set(all('.cap'), { opacity: 0 })
      gsap.set(all('.finalLine'), { yPercent: 115 })
      gsap.set(all('.finalRule'), { scaleX: 0 })
      gsap.set(all('.noteClip'), { attr: { width: 0 } })
      gsap.set(all('.scrimEnd'), { opacity: 0 })
      gsap.set(all('.ringReveal'), { attr: { r: 0 }, opacity: 0 })
      gsap.set(all('.maskCircle'), { attr: { r: 0 } })
      gsap.set(all('.fw'), { attr: { points: W0 }, fill: PAPER.sheet })
      gsap.set(all('.ff'), { attr: { points: F0 }, fill: PAPER.sheet })
      gsap.set(all('.crease'), { opacity: 0 })
      gsap.set(all('.screenLine'), { scaleX: 0, transformOrigin: '0 50%' })
      gsap.set(all('.screenGlow'), { opacity: 0 })
      gsap.set(all('.caretWrap'), { opacity: 0 })

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      tl.eventCallback('onUpdate', render)

      /* ── ACT 1 · STRIKE (0 → 22) ───────────────────────────────────── */
      // the flint settles into frame…
      tl.fromTo(fl, { x: -160, op: 0 }, { x: 0, op: 1, duration: 7, ease: 'power2.out' }, 0)
      tl.fromTo(stl, { op: 0 }, { op: 1, duration: 4 }, 1)
      // …the steel winds in from above and accelerates into the edge…
      tl.fromTo(stl, { x: 470, y: -330, rot: -32 }, { x: 10, y: -6, rot: -12, duration: 13, ease: 'power3.in' }, 0)
      // …and scrapes through, following through past the stone.
      tl.to(stl, { x: -170, y: 200, rot: -2, duration: 2.6, ease: 'power3.out' }, 13)
      tl.to(fl, { x: -10, rot: -2.5, duration: 1.2, ease: 'power3.out' }, 13)
      tl.fromTo(one('.steelEdge'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 12.8)
      tl.to(one('.steelEdge'), { opacity: 0, duration: 3 }, 13.4)
      tl.fromTo(one('.flash'), { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1.05, duration: 0.9, ease: 'power4.out' }, 13)
      tl.to(one('.flash'), { opacity: 0, scale: 1.9, duration: 3.4, ease: 'power2.out' }, 13.9)
      tl.fromTo(one('.flare'), { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power4.out' }, 13)
      tl.to(one('.flare'), { opacity: 0, duration: 2.4, ease: 'power1.in' }, 14.1)
      // …and the burst.
      tl.fromTo(sp, { t: 0 }, { t: 1, duration: 8.2, ease: 'none' }, 13.3)
      // recoil, then the stones leave the frame.
      tl.to(fl, { x: -60, op: 0, duration: 7, ease: 'power2.in' }, 19)
      tl.to(stl, { x: -260, y: 620, op: 0, duration: 7, ease: 'power2.in' }, 17)

      /* ── ACT 2 · BLUEPRINT (22 → 50) ───────────────────────────────── */
      // the paper grows out of the spark, radially
      tl.fromTo(one('.maskCircle'), { attr: { r: 0 } }, { attr: { r: 440 }, duration: 9, ease: 'power2.out' }, 20)
      tl.fromTo(
        one('.ringReveal'),
        { attr: { r: 0 }, opacity: 0.9 },
        { attr: { r: 440 }, opacity: 0, duration: 9, ease: 'power2.out' },
        20,
      )
      tl.fromTo(one('.paper'), { scale: 0.94 }, { scale: 1, duration: 9, ease: 'power2.out' }, 20)

      // ink: lines draw themselves, notes are written left → right
      all<SVGGeometryElement>('.ink').forEach((el, i) => {
        const spec = INK[i]
        tl.fromTo(el, { strokeDashoffset: Number(el.dataset.len) }, { strokeDashoffset: 0, duration: spec.dur, ease: 'power1.inOut' }, spec.start)
      })
      NOTES.forEach((n, i) => {
        const clip = all<SVGRectElement>('.noteClip')[i]
        tl.fromTo(clip, { attr: { width: 0 } }, { attr: { width: n.w }, duration: n.dur, ease: 'power1.inOut' }, n.start)
      })

      /* ── ACT 3 · THE FOLD (50 → 72) ────────────────────────────────── */
      tl.to(one('.paperInk'), { opacity: 0, duration: 1.4 }, 48.8)
      tl.set(one('.fold'), { opacity: 1 }, 50.2)
      tl.set(one('.paperTilt'), { opacity: 0 }, 50.2)
      tl.fromTo(one('.crease'), { opacity: 0 }, { opacity: 1, duration: 0.9 }, 50.4)

      // 1 · corners to the centre line
      tl.fromTo(all('.fw'), { attr: { points: W0 } }, { attr: { points: W1 }, duration: 5.6, ease: 'power2.inOut' }, 52)
      tl.fromTo(all('.ff'), { attr: { points: F0 } }, { attr: { points: F1 }, duration: 5.6, ease: 'power2.inOut' }, 52)
      tl.to(all('.ff'), { fill: PAPER.underside, duration: 2.5 }, 52.4)
      tl.to(all('.fw'), { fill: '#e1dccf', duration: 2.5 }, 52.4)
      tl.to(one('.crease'), { opacity: 0, duration: 1.2 }, 56.4)
      tl.fromTo(pl, { rot: -3 }, { rot: 0, duration: 6, ease: 'power2.inOut' }, 52)

      // 2 · close along the keel
      tl.fromTo(fo, { k: 1 }, { k: 0.13, duration: 4.6, ease: 'power3.inOut' }, 58)

      // 3 · open into wings
      tl.fromTo(all('.fw'), { attr: { points: W1 } }, { attr: { points: W3 }, duration: 4.2, ease: 'power2.inOut' }, 62.6)
      tl.fromTo(all('.ff'), { attr: { points: F1 } }, { attr: { points: F3 }, duration: 4.2, ease: 'power2.inOut' }, 62.6)
      tl.fromTo(fo, { k: 0.13 }, { k: 1, duration: 4.2, ease: 'power3.out' }, 62.6)
      tl.to(all('.fw'), { fill: PAPER.lit, duration: 3 }, 62.8)
      tl.to(all('.ff'), { fill: PAPER.shade, duration: 3 }, 62.8)

      // pose for take-off
      tl.fromTo(pl, { y: 450, sc: 1 }, { y: 440, sc: 0.86, duration: 5, ease: 'power2.inOut' }, 66)
      tl.fromTo(pl, { rot: 0 }, { rot: launchRot, duration: 5, ease: 'power2.inOut' }, 66)

      /* ── ACT 4 · WINDOW & MACHINE (72 → 100) ───────────────────────── */
      tl.fromTo(one('.room'), { opacity: 0 }, { opacity: 1, duration: 4 }, 67)
      all<SVGGeometryElement>('.winDraw').forEach((el, i) => {
        tl.fromTo(el, { strokeDashoffset: Number(el.dataset.len) }, { strokeDashoffset: 0, duration: 5, ease: 'power2.out' }, 68 + i * 0.6)
      })

      // flight through the window
      tl.fromTo(pl, { fp: 0 }, { fp: 1, duration: 16, ease: 'sine.inOut' }, 72)
      // the camera follows it in
      tl.fromTo(
        cam,
        { s: 1, cx: 800, cy: 450 },
        { s: camEnd.s, cx: camEnd.cx, cy: camEnd.cy, duration: 22, ease: 'power2.inOut' },
        72,
      )

      // the machine wakes up
      tl.fromTo(one('.screenRect'), { fill: '#0a0b0c' }, { fill: '#18242b', duration: 2.4 }, 81)
      tl.fromTo(one('.screenGlow'), { opacity: 0 }, { opacity: 1, duration: 3 }, 81)
      all<SVGLineElement>('.screenLine').forEach((el, i) => {
        tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: 'power2.out' }, 83.6 + i * 0.9)
      })
      tl.fromTo(one('.caretWrap'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 91.4)

      // final lock-in
      tl.to(svg, { opacity: 0.2, duration: 5 }, 91.5)
      tl.to(all('.scrimEnd'), { opacity: 1, duration: 4 }, 91.5)
      tl.to(all('.finalLine'), { yPercent: 0, duration: 3.4, ease: 'power3.out' }, 93.4)
      tl.to(all('.finalRule'), { scaleX: 1, duration: 3, ease: 'power3.out' }, 95)

      /* ── captions ──────────────────────────────────────────────────── */
      const caps = all('.cap')
      const capWindow: [number, number][] = [
        [15, 22.4],
        [27.5, 49.2],
        [53.5, 71],
      ]
      capWindow.forEach(([inAt, outAt], i) => {
        tl.fromTo(caps[i], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 2.4, ease: 'power2.out' }, inAt)
        tl.to(caps[i], { opacity: 0, y: -10, duration: 1.8, ease: 'power2.in' }, outAt)
      })
      tl.to(one('.hudTop'), { opacity: 0, duration: 2.5 }, 80)

      tl.set({}, {}, 100)
      render()

      /* ── scroll wiring ─────────────────────────────────────────────── */
      const items = all<HTMLElement>('.actItem')
      const bar = one<HTMLElement>('.actBar')
      const setActive = (progress: number) => {
        const p = progress * 100
        const idx = p < 22 ? 0 : p < 50 ? 1 : p < 72 ? 2 : 3
        items.forEach((el, i) => (el.dataset.active = String(i === idx)))
        bar.style.transform = `scaleX(${progress})`
      }
      setActive(0)

      if (reduced) {
        // no pin, no scrub: show the finished frame
        tl.progress(0.985)
        render()
        setActive(1)
        return
      }

      ScrollTrigger.create({
        animation: tl,
        trigger: root,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * (isMobile ? 4.6 : 6.2))}`,
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => setActive(self.progress),
      })

      const onLoad = () => ScrollTrigger.refresh()
      window.addEventListener('load', onLoad)
      const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
      fonts?.ready.then(() => ScrollTrigger.refresh())
      return () => window.removeEventListener('load', onLoad)
    }, root)

    return () => ctx.revert()
  }, [isMobile, reduced, sparks])

  const { x: wx, y: wy, w: ww, h: wh } = WINDOW

  return (
    <section
      id="origin"
      ref={rootRef}
      className="relative h-[100svh] w-full overflow-hidden bg-ink-950"
      aria-label="Origin — from spark to build"
    >
      <p className="sr-only">
        Origin story, in four acts. {ACTS.map((a) => a.caption).join(' ')}
      </p>

      <svg
        className="scene absolute inset-0 h-full w-full"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="oStoneL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a5863" />
            <stop offset="0.45" stopColor="#1a2229" />
            <stop offset="1" stopColor="#111315" />
          </linearGradient>
          <linearGradient id="oStoneR" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38424a" />
            <stop offset="0.6" stopColor="#191d20" />
            <stop offset="1" stopColor="#0e1012" />
          </linearGradient>
          <linearGradient id="oCortex" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d8d0c0" />
            <stop offset="1" stopColor="#a79f90" />
          </linearGradient>
          <linearGradient id="oSteel" x1="0" y1="-104" x2="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#e3e8ea" />
            <stop offset="0.3" stopColor="#8b959b" />
            <stop offset="0.55" stopColor="#3b4248" />
            <stop offset="0.78" stopColor="#a9b2b7" />
            <stop offset="1" stopColor="#5c656b" />
          </linearGradient>
          <linearGradient id="oEdgeHot" x1="-12" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff1d6" />
            <stop offset="0.4" stopColor="#ffb468" />
            <stop offset="1" stopColor="#e8672a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="oFlash">
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.16" stopColor="#fff1d6" stopOpacity="0.95" />
            <stop offset="0.45" stopColor="#ffb468" stopOpacity="0.2" />
            <stop offset="1" stopColor="#e8672a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="oFlare" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff1d6" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="oScreen" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0" stopColor="#cfe1e8" stopOpacity="0.22" />
            <stop offset="1" stopColor="#cfe1e8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="oSpill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfe1e8" stopOpacity="0.16" />
            <stop offset="1" stopColor="#cfe1e8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="oRoom" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#101214" />
            <stop offset="1" stopColor="#15181b" />
          </linearGradient>
          <pattern id="oGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0 H0 V24" fill="none" stroke="#3e5560" strokeOpacity="0.16" strokeWidth="0.8" />
          </pattern>

          <clipPath id="oOpening">
            <rect x={wx} y={wy} width={ww} height={wh} />
          </clipPath>
          {/* the plane may roam freely left of the wall, and enter only through the opening */}
          <clipPath id="oPlaneClip">
            <rect x="-2000" y="-2000" width={wx + 2000} height="5000" />
            <rect x={wx} y={wy} width={ww} height={wh} />
          </clipPath>
          <mask id="oPaperMask" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1200" height="1200">
            <circle className="maskCircle" cx="0" cy="0" r="0" fill="#fff" />
          </mask>

          {NOTES.map((n) => (
            <clipPath key={n.id} id={`oClip-${n.id}`}>
              <rect className="noteClip" x={n.x - 8} y={n.y - n.size} width="0" height={n.size * 1.5} />
            </clipPath>
          ))}
        </defs>

        <g className="cam">
          {/* ── window + room ─────────────────────────────────────── */}
          <g className="room">
            <rect x={wx} y={wy} width={ww} height={wh} fill="url(#oRoom)" />
            <g clipPath="url(#oOpening)">
              {/* back wall panelling, floor line */}
              <path d="M1020 598 H1380" stroke="#ece7dd" strokeOpacity="0.12" />
              <path d="M1100 250 V598 M1300 250 V598" stroke="#ece7dd" strokeOpacity="0.04" />
              {/* desk */}
              <rect x="1040" y="560" width="320" height="9" fill="#1c2024" stroke="#ece7dd" strokeOpacity="0.28" />
              <path d="M1056 569 V650 M1344 569 V650" stroke="#ece7dd" strokeOpacity="0.2" />
              {/* light spill from the screen */}
              <polygon className="screenGlow" points="1110,520 1290,520 1350,562 1050,562" fill="url(#oSpill)" />
              {/* monitor */}
              <rect x="1190" y="520" width="20" height="40" fill="#14171a" stroke="#ece7dd" strokeOpacity="0.3" />
              <path d="M1160 560 H1240" stroke="#ece7dd" strokeOpacity="0.45" strokeWidth="2" />
              <rect x="1110" y="395" width="180" height="125" rx="3" fill="#0b0c0d" stroke="#ece7dd" strokeOpacity="0.55" strokeWidth="1.4" />
              <rect className="screenRect" x="1118" y="403" width="164" height="109" fill="#0a0b0c" />
              <ellipse className="screenGlow" cx="1200" cy="458" rx="86" ry="60" fill="url(#oScreen)" />
              {[
                [1130, 1198, 422],
                [1130, 1254, 434],
                [1144, 1228, 446],
                [1144, 1266, 458],
                [1130, 1190, 470],
                [1130, 1240, 482],
              ].map(([x1, x2, y], i) => (
                <line
                  key={i}
                  className="screenLine"
                  x1={x1}
                  x2={x2}
                  y1={y}
                  y2={y}
                  stroke="#ece7dd"
                  strokeOpacity="0.5"
                  strokeWidth="2.2"
                />
              ))}
              <g className="caretWrap">
                <rect className="caret" x="1130" y="492" width="7" height="12" fill="#e8672a" />
              </g>
              {/* keyboard */}
              <rect x="1146" y="550" width="108" height="6" fill="#1c2024" stroke="#ece7dd" strokeOpacity="0.25" />
              {/* glass */}
              <path d="M1020 650 L1120 250 M1050 650 L1150 250" stroke="#ece7dd" strokeOpacity="0.035" strokeWidth="14" />
            </g>

            {/* frame, drawn on */}
            <g fill="none" stroke="#ece7dd" strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="miter">
              <path className="draw winDraw" d="M990 682 V220 H1410 V682" />
              <path className="draw winDraw" d={`M${wx} ${wy + wh} V${wy} H${wx + ww} V${wy + wh} Z`} strokeOpacity="0.3" strokeWidth="1.2" />
              <path className="draw winDraw" d="M960 694 H1440" strokeOpacity="0.4" />
            </g>
          </g>

          {/* ── paper (act 2) ─────────────────────────────────────── */}
          <g className="paperTilt" transform="translate(800 450) rotate(-3)">
            <g className="paper" mask="url(#oPaperMask)">
              {/* hard offset shadow */}
              <rect x={-SHEET.w / 2 + 10} y={-SHEET.h / 2 + 14} width={SHEET.w} height={SHEET.h} fill="#000" opacity="0.38" />
              <rect x={-SHEET.w / 2} y={-SHEET.h / 2} width={SHEET.w} height={SHEET.h} fill={PAPER.sheet} />
              <g className="paperInk">
                <rect x={-SHEET.w / 2} y={-SHEET.h / 2} width={SHEET.w} height={SHEET.h} fill="url(#oGrid)" />
                <path d={`M${-SHEET.w / 2 + 22} -216 H${SHEET.w / 2 - 22}`} stroke={PAPER.ink} strokeOpacity="0.2" />
                <text x={SHEET.w / 2 - 24} y="-222" textAnchor="end" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="2" fill={PAPER.ink} fillOpacity="0.45">
                  FI—BP/01
                </text>
                <g fill="none" stroke={PAPER.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  {INK.map((s, i) =>
                    s.circle ? (
                      <circle key={i} className="draw ink" cx={s.circle.cx} cy={s.circle.cy} r={s.circle.r} />
                    ) : (
                      <path
                        key={i}
                        className="draw ink"
                        d={s.d}
                        stroke={s.accent ? '#e8672a' : PAPER.ink}
                        strokeWidth={s.w ?? 2.2}
                      />
                    ),
                  )}
                </g>
                {NOTES.map((n) => (
                  <text
                    key={n.id}
                    x={n.x}
                    y={n.y}
                    fontFamily="var(--font-hand)"
                    fontSize={n.size}
                    fontWeight="700"
                    fill={PAPER.ink}
                    clipPath={`url(#oClip-${n.id})`}
                  >
                    {n.text}
                  </text>
                ))}
              </g>
            </g>
            <circle className="ringReveal" cx="0" cy="0" r="0" fill="none" stroke="#ffb468" strokeWidth="1.5" />
          </g>

          {/* ── the folding sheet / plane (act 3 → 4) ─────────────── */}
          <g clipPath="url(#oPlaneClip)">
            <g className="plane" transform="translate(800 450) rotate(-3)">
              <g className="fold">
                <g transform={`scale(${FOLD_SCALE})`}>
                  {[1, -1].map((side) => (
                    <g key={side} transform={side === -1 ? 'scale(-1 1)' : undefined}>
                      <g className="half">
                        <polygon className="fw" points={W0} fill={PAPER.sheet} stroke={PAPER.edge} strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                        <polygon className="ff" points={F0} fill={PAPER.sheet} stroke={PAPER.edge} strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                      </g>
                    </g>
                  ))}
                  <line className="crease" x1="0" y1="-160" x2="0" y2="160" stroke="#8d887c" strokeWidth="1" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
                </g>
              </g>
            </g>
          </g>
          {/* invisible path used to drive the flight */}
          <path className="flightPath" d={FLIGHT_PATH} fill="none" stroke="none" />

          {/* ── flints, sparks, flash (act 1) ─────────────────────── */}
          <g transform="translate(800 450)">
            <g className="shardL">
              <g transform="scale(1.25)">
                <polygon points={FLINT_BODY} fill="url(#oStoneL)" stroke="#ece7dd" strokeOpacity="0.28" strokeLinejoin="round" />
                <path d={FLINT_CORTEX} fill="url(#oCortex)" />
                {FLINT_PITS.map(([x, y, r], i) => (
                  <circle key={i} cx={x} cy={y} r={r} fill="#6e675b" opacity="0.5" />
                ))}
                {FLINT_FACETS.map((d, i) => (
                  <path key={i} d={d} fill="none" stroke="#ece7dd" strokeOpacity="0.14" />
                ))}
                {FLINT_RIPPLES.map((d, i) => (
                  <path key={i} d={d} fill="none" stroke="#a9c0cc" strokeOpacity={0.22 - i * 0.03} strokeWidth="1.1" />
                ))}
                <polygon points={FLINT_GLINT} fill="#e6eef0" opacity="0.1" />
                <path d="M4 -6 L-26 -84 M4 -6 L-6 34" stroke="#ece7dd" strokeOpacity="0.75" strokeWidth="1.2" />
              </g>
            </g>
            <g className="shardR">
              <g transform="scale(1.25)">
                <path d={STEEL_PATH} fill="url(#oSteel)" stroke="#0b0c0d" strokeOpacity="0.8" strokeWidth="1" />
                <path d="M64 -104 L196 -104 M-14 -28 L210 -28" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" />
                <line className="steelEdge" x1="-12" y1="0" x2="160" y2="0" stroke="url(#oEdgeHot)" strokeWidth="2.4" opacity="0" />
              </g>
            </g>

            {sparks.map((_, i) => (
              <g key={i} className="spark" opacity="0">
                <polygon points="0,-0.5 -1,0 0,0.5" fill="#e8672a" fillOpacity="0.6" />
                <polygon points="0,-0.5 -1,0 0,0.5" fill="#fff1d6" />
              </g>
            ))}

            <line className="flare" x1="-460" y1="0" x2="460" y2="0" stroke="url(#oFlare)" strokeWidth="1.6" />
            <circle className="flash" cx="0" cy="0" r="150" fill="url(#oFlash)" />
          </g>
        </g>
      </svg>

      {/* vignette so the scene sits in the page */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(120% 90% at 50% 50%, transparent 55%, rgb(10 11 12 / .85) 100%)' }}
      />

      {/* HUD */}
      <div className="hudTop pointer-events-none absolute inset-x-0 top-16 z-10">
        <div className="container-flint flex items-start justify-between pt-8">
          <p className="label text-dust">Origin — From spark to build</p>
          <ol className="label hidden gap-6 sm:flex" aria-hidden>
            {ACTS.map((a) => (
              <li
                key={a.n}
                className="actItem text-dust transition-colors duration-500 data-[active=true]:text-bone"
              >
                <span className="mr-2 text-ember opacity-0 transition-opacity duration-500 [[data-active=true]_&]:opacity-100">
                  ●
                </span>
                {a.n} {a.name}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* captions */}
      <div className="hudBottom pointer-events-none absolute inset-x-0 bottom-0 z-10 pb-10 md:pb-14">
        <div className="container-flint">
          <div className="relative grid min-h-[7.5rem] items-end md:min-h-[8.5rem]">
            {ACTS.slice(0, 3).map((a) => (
              <div key={a.n} className="cap col-start-1 row-start-1 max-w-[34rem]">
                <p className="label mb-3 text-ember">
                  {a.n} — {a.name}
                </p>
                <p className="text-[clamp(1.6rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.02em] text-bone">
                  {a.caption}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 h-px w-full bg-line">
            <div className="actBar h-px origin-left bg-ember" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      </div>

      {/* final lock-in */}
      <div className="scrimEnd pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        <div className="container-flint text-center">
          <h2
            className="display text-bone"
            style={{ fontSize: 'clamp(2.8rem, 11vw, 10.5rem)' }}
            aria-label={ACTS[3].caption}
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="finalLine block">
                Built to ignite<span className="text-ember">.</span>
              </span>
            </span>
          </h2>
          <div className="finalRule mx-auto mt-8 h-px w-40 origin-center bg-ember" />
        </div>
      </div>

      {reduced && (
        <ol className="absolute inset-x-0 bottom-0 z-30 grid gap-2 border-t border-line bg-ink-950/90 p-5 text-sm text-ash backdrop-blur sm:grid-cols-4">
          {ACTS.map((a) => (
            <li key={a.n}>
              <span className="label mr-2 text-ember">{a.n}</span>
              {a.caption}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
