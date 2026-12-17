import { useEffect, useRef } from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import type { Game } from '../data/studioConfig'
import { mulberry32 } from '../lib/originGeometry'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'
import { LinkButton } from './LinkButton'

/* ────────────────────────────────────────────────────────────────────────────
 * NORDLINE — cinematic first-person showcase.
 * A real-time canvas "action cam" descent (procedural, no video files) with a
 * HUD on top. Cold palette taken from the ALPINE POV presentation.
 * It is a concept visualisation, and says so on screen.
 * ──────────────────────────────────────────────────────────────────────────── */

interface Tree {
  x: number
  z: number
  s: number
}
interface Flake {
  x: number
  y: number
  z: number
}

const FAR = 140
const CAM_H = 1.7

function ridge(seed: number, n: number, jag: number) {
  const r = mulberry32(seed)
  const pts: number[] = []
  let h = 0.5
  for (let i = 0; i <= n; i++) {
    // Dolomite-like: long ramps broken by sheer towers
    h += (r() - 0.5) * 0.22
    if (r() > 1 - jag) h += 0.25 + r() * 0.3
    h = Math.max(0.12, Math.min(1, h * 0.93 + 0.04))
    pts.push(h)
  }
  return pts
}

export function NordlineShowcase({ game, onOpen }: { game: Game; onOpen: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()

  // HUD nodes, written directly (no React re-render per frame)
  const speedRef = useRef<HTMLSpanElement>(null)
  const speedBarRef = useRef<HTMLSpanElement>(null)
  const altRef = useRef<HTMLSpanElement>(null)
  const gradRef = useRef<HTMLSpanElement>(null)
  const gRef = useRef<HTMLSpanElement>(null)
  const tcRef = useRef<HTMLSpanElement>(null)
  const compassRef = useRef<HTMLDivElement>(null)
  const runRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    const far1 = ridge(11, 90, 0.08)
    const far2 = ridge(29, 70, 0.12)
    const rnd = mulberry32(5)

    const trees: Tree[] = Array.from({ length: 48 }, () => ({
      x: (rnd() > 0.5 ? 1 : -1) * (10 + Math.pow(rnd(), 1.2) * 38),
      z: 2 + rnd() * FAR,
      s: 0.7 + rnd() * 0.9,
    }))
    const flakes: Flake[] = Array.from({ length: 140 }, () => ({
      x: (rnd() - 0.5) * 30,
      y: rnd() * 8 - 1,
      z: 1 + rnd() * 40,
    }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, rect.width < 768 ? 1.25 : 1.5)
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }

    let dist = 0
    let t0 = performance.now()
    let last = t0
    let raf = 0
    let visible = false
    let frame = 0

    const draw = (now: number, dt: number) => {
      const t = (now - t0) / 1000
      // ── dynamics ────────────────────────────────────────────────────
      const carve = Math.sin(t * 0.85)
      const speed = 68 + 15 * Math.sin(t * 0.31) + 5 * Math.sin(t * 1.27) + Math.abs(carve) * 4 // km/h
      const vel = speed / 3.6
      dist += vel * dt
      const camX = carve * 3.2
      const roll = (-Math.cos(t * 0.85) * 3.2 + Math.sin(t * 17) * 0.12) * (Math.PI / 180)
      const bob = Math.sin(t * 9.5) * 1.4 + Math.sin(t * 23) * 0.6

      const f = h * 0.95
      const cx = w / 2 + carve * w * 0.012
      const hy = h * 0.4 + bob

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // sky (drawn before roll so corners are always covered)
      const sky = ctx.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#0b1317')
      sky.addColorStop(0.38, '#1f3540')
      sky.addColorStop(0.55, '#55707b')
      sky.addColorStop(1, '#b9c8ce')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)

      ctx.save()
      ctx.translate(w / 2, h * 0.62)
      ctx.rotate(roll)
      ctx.scale(1.1, 1.1)
      ctx.translate(-w / 2, -h * 0.62)

      // low sun haze
      const haze = ctx.createRadialGradient(w * 0.28, hy - h * 0.06, 0, w * 0.28, hy - h * 0.06, w * 0.55)
      haze.addColorStop(0, 'rgba(236,231,221,0.22)')
      haze.addColorStop(1, 'rgba(236,231,221,0)')
      ctx.fillStyle = haze
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h)

      // mountains: two layers, parallax on lateral camera movement
      const drawRidge = (pts: number[], height: number, shift: number, top: string, base: string, snow: number) => {
        const span = w * 1.7
        const x0 = -w * 0.35 - camX * shift
        const step = span / (pts.length - 1)
        const g = ctx.createLinearGradient(0, hy - height, 0, hy + 4)
        g.addColorStop(0, top)
        g.addColorStop(snow, base)
        g.addColorStop(1, base)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(x0, hy + 6)
        for (let i = 0; i < pts.length; i++) ctx.lineTo(x0 + i * step, hy - pts[i] * height)
        ctx.lineTo(x0 + span, hy + 6)
        ctx.closePath()
        ctx.fill()
      }
      drawRidge(far1, h * 0.27, 4, '#c8d4d8', '#3c5562', 0.45)
      drawRidge(far2, h * 0.17, 9, '#9fb1b8', '#24363f', 0.4)

      // atmospheric band at the horizon
      const band = ctx.createLinearGradient(0, hy - h * 0.05, 0, hy + h * 0.04)
      band.addColorStop(0, 'rgba(160,182,190,0)')
      band.addColorStop(0.6, 'rgba(160,182,190,0.55)')
      band.addColorStop(1, 'rgba(160,182,190,0)')
      ctx.fillStyle = band
      ctx.fillRect(-w * 0.2, hy - h * 0.05, w * 1.4, h * 0.09)

      // snow field
      const snow = ctx.createLinearGradient(0, hy, 0, h * 1.1)
      snow.addColorStop(0, '#8ea2aa')
      snow.addColorStop(0.35, '#b7c6cc')
      snow.addColorStop(1, '#dbe4e7')
      ctx.fillStyle = snow
      ctx.fillRect(-w * 0.3, hy, w * 1.6, h)

      const project = (x: number, y: number, z: number): [number, number] => [cx + ((x - camX) * f) / z, hy + ((CAM_H - y) * f) / z]

      // corduroy bands rushing towards the camera
      for (let k = 0; k < 46; k++) {
        const zb = ((((k * 3 - dist) % 138) + 138) % 138) + 1.2
        const [, sy] = project(0, 0, zb)
        const a = (1 - zb / 140) * 0.16
        ctx.fillStyle = `rgba(70,92,102,${a.toFixed(3)})`
        ctx.fillRect(-w * 0.3, sy, w * 1.6, Math.max(1, 26 / zb))
      }

      // tracks in the snow + piste edges
      ctx.lineWidth = 1
      for (const lx of [-4.2, -2.6, -1.1, 0.9, 2.4, 3.9]) {
        const [x1, y1] = project(lx, 0, 1.2)
        const [x2, y2] = project(lx, 0, FAR)
        const g = ctx.createLinearGradient(0, y1, 0, y2)
        g.addColorStop(0, 'rgba(60,80,90,0.28)')
        g.addColorStop(1, 'rgba(60,80,90,0)')
        ctx.strokeStyle = g
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }

      // trees — sorted far → near, fogged with distance
      for (const tr of trees) {
        tr.z -= vel * dt
        if (tr.z < 2.5) {
          tr.z += FAR
          tr.x = (rnd() > 0.5 ? 1 : -1) * (10 + Math.pow(rnd(), 1.2) * 38)
          tr.s = 0.7 + rnd() * 0.9
        }
      }
      trees.sort((a, b) => b.z - a.z)
      for (const tr of trees) {
        const H = 7.5 * tr.s
        const [bx, by] = project(tr.x, 0, tr.z)
        const sh = (H * f) / tr.z
        if (bx < -sh || bx > w + sh) continue
        // fade the closest ones out so they don't wall off the frame
        ctx.globalAlpha = Math.min(1, (tr.z - 2.5) / 6)
        const fog = Math.min(1, tr.z / FAR)
        const c = Math.round(14 + fog * 120)
        const c2 = Math.round(22 + fog * 125)
        ctx.fillStyle = `rgb(${c},${c2 + 4},${c2 + 10})`
        const bw = sh * 0.42
        ctx.beginPath()
        // three tiers of a conifer
        for (let tier = 0; tier < 3; tier++) {
          const ty = by - sh * (0.12 + tier * 0.27)
          const tw = bw * (1 - tier * 0.27)
          ctx.moveTo(bx - tw, ty)
          ctx.lineTo(bx, ty - sh * 0.46)
          ctx.lineTo(bx + tw, ty)
        }
        ctx.fill()
        ctx.fillRect(bx - bw * 0.06, by - sh * 0.13, bw * 0.12, sh * 0.13)
        // snow dust on the near ones
        if (tr.z < 30) {
          ctx.fillStyle = `rgba(220,230,233,${(0.5 * (1 - tr.z / 30)).toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(bx - bw * 0.35, by - sh * 0.56)
          ctx.lineTo(bx, by - sh * 0.72)
          ctx.lineTo(bx + bw * 0.12, by - sh * 0.62)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      // powder / flakes streaking past
      ctx.lineCap = 'round'
      for (const fl of flakes) {
        const pz = fl.z
        fl.z -= vel * dt * 1.05
        if (fl.z < 0.6) {
          fl.z += 40
          fl.x = (rnd() - 0.5) * 30 + camX
          fl.y = rnd() * 8 - 1
        }
        const [x1, y1] = project(fl.x, fl.y, Math.max(fl.z, 0.6))
        const [x0, y0] = project(fl.x, fl.y, pz + 0.35)
        const a = Math.min(0.85, 1.2 / fl.z)
        ctx.strokeStyle = `rgba(240,245,246,${a.toFixed(3)})`
        ctx.lineWidth = Math.min(3.2, 5 / fl.z)
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()
      }

      ctx.restore()

      // ski tips (screen space, move with the body, not the horizon)
      const sway = carve * w * 0.014
      const tipY = h * 0.8 + Math.sin(t * 9.5) * 2
      const drawSki = (side: number) => {
        const baseX = w / 2 + side * w * 0.12 + sway
        const tipX = w / 2 + side * w * 0.07 + sway * 1.4
        const bwid = w * 0.07
        ctx.fillStyle = '#0c1114'
        ctx.beginPath()
        ctx.moveTo(baseX - bwid / 2, h + 4)
        ctx.lineTo(tipX - bwid * 0.32, tipY + 18)
        ctx.quadraticCurveTo(tipX, tipY - 14, tipX + bwid * 0.32, tipY + 18)
        ctx.lineTo(baseX + bwid / 2, h + 4)
        ctx.closePath()
        ctx.fill()
        // top sheet stripe
        ctx.strokeStyle = 'rgba(236,231,221,0.55)'
        ctx.lineWidth = Math.max(1, w * 0.0015)
        ctx.beginPath()
        ctx.moveTo(baseX, h + 4)
        ctx.lineTo(tipX, tipY + 6)
        ctx.stroke()
        // edge glint
        ctx.strokeStyle = 'rgba(200,214,219,0.35)'
        ctx.beginPath()
        ctx.moveTo(baseX + side * bwid * 0.5, h + 4)
        ctx.lineTo(tipX + side * bwid * 0.32, tipY + 18)
        ctx.stroke()
      }
      drawSki(-1)
      drawSki(1)

      // lens vignette
      const vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.35, w / 2, h * 0.5, Math.max(w, h) * 0.78)
      vig.addColorStop(0, 'rgba(6,9,11,0)')
      vig.addColorStop(1, 'rgba(6,9,11,0.82)')
      ctx.fillStyle = vig
      ctx.fillRect(0, 0, w, h)

      // ── HUD (throttled) ────────────────────────────────────────────
      if (frame++ % 4 === 0) {
        const alt = 2650 - ((dist * 0.32) % 1180)
        const grad = 26 + 9 * Math.sin(t * 0.31 + 1.2)
        const gf = 1 + Math.abs(carve) * 0.55
        if (speedRef.current) speedRef.current.textContent = String(Math.round(speed))
        if (speedBarRef.current) speedBarRef.current.style.transform = `scaleY(${Math.min(1, speed / 110).toFixed(3)})`
        if (altRef.current) altRef.current.textContent = Math.round(alt).toLocaleString('en-US')
        if (gradRef.current) gradRef.current.textContent = `${Math.round(grad)}%`
        if (gRef.current) gRef.current.textContent = gf.toFixed(1)
        if (runRef.current) runRef.current.style.transform = `scaleX(${(((dist * 0.32) % 1180) / 1180).toFixed(3)})`
        if (tcRef.current) {
          const s = Math.floor(t)
          const fr = Math.floor((t % 1) * 25)
          const pad = (n: number) => String(n).padStart(2, '0')
          tcRef.current.textContent = `00:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(fr)}`
        }
        if (compassRef.current) {
          const heading = 212 + carve * 14
          compassRef.current.style.transform = `translateX(${(-heading * 3).toFixed(1)}px)`
        }
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!visible || document.hidden) return
      draw(now, dt)
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      draw(last, 0)
    })
    ro.observe(canvas)

    if (reduced) {
      t0 = performance.now() - 4000
      draw(performance.now(), 0)
      return () => ro.disconnect()
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      last = performance.now()
    })
    io.observe(wrap)
    draw(performance.now(), 0)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [reduced])

  // compass strip: a tick every 5°, labels every 45°
  const labels: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }
  const ticks = Array.from({ length: 144 }, (_, i) => i * 5)

  return (
    <div ref={wrapRef} className="relative isolate h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink-950">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      {/* cold grade + scanline texture to sell the "camera" */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(8,13,16,.6) 0%, rgba(8,13,16,0) 28%, rgba(8,13,16,0) 34%, rgba(8,11,13,.8) 66%, rgba(10,11,12,.96) 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #000 0 1px, transparent 1px 3px)' }} />

      {/* ── HUD ─────────────────────────────────────────────────────── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 font-mono text-[#e6eef0]">
        {/* frame brackets */}
        <div className="absolute inset-5 md:inset-8">
          {['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'left-0 bottom-0 border-l border-b max-md:hidden', 'right-0 bottom-0 border-r border-b max-md:hidden'].map((c) => (
            <span key={c} className={`absolute h-6 w-6 border-[#e6eef0]/60 md:h-9 md:w-9 ${c}`} />
          ))}
        </div>

        {/* top bar: REC + timecode · compass · cam id */}
        <div className="absolute inset-x-9 top-20 flex items-start justify-between md:inset-x-14 md:top-24">
          <div className="label flex items-center gap-3 text-[#e6eef0]">
            <span className="pulse-dot h-2 w-2 rounded-full bg-ember" />
            REC
            <span ref={tcRef} className="tabular-nums text-[#e6eef0]/80">
              00:00:00:00
            </span>
          </div>

          <div className="relative hidden h-8 w-[22rem] overflow-hidden md:block" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent)' }}>
            <div ref={compassRef} className="absolute left-1/2 top-0 flex h-full will-change-transform">
              {ticks.concat(ticks.map((d) => d + 720)).map((d, i) => (
                <span key={i} className="relative block w-[15px] shrink-0">
                  <span className={`absolute left-0 top-0 w-px bg-[#e6eef0] ${d % 45 === 0 ? 'h-3 opacity-90' : 'h-1.5 opacity-40'}`} />
                  {d % 45 === 0 && <span className="label absolute left-0 top-4 -translate-x-1/2 text-[0.6rem]">{labels[d % 360]}</span>}
                </span>
              ))}
            </div>
            <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-ember" />
          </div>

          <div className="label text-right text-[#e6eef0]/80">
            POV CAM 01
            <span className="mt-1 block text-[#e6eef0]/50">4K · 60</span>
          </div>
        </div>

        {/* speed (left) */}
        <div className="absolute left-9 top-[36%] hidden -translate-y-1/2 items-end gap-4 sm:flex md:left-14">
          <span className="relative block h-28 w-px bg-[#e6eef0]/25">
            <span ref={speedBarRef} className="absolute inset-x-0 bottom-0 block h-full origin-bottom bg-[#e6eef0]" style={{ transform: 'scaleY(0.6)' }} />
          </span>
          <div>
            <span ref={speedRef} className="block text-6xl font-medium leading-none tabular-nums tracking-tight">
              72
            </span>
            <span className="label mt-2 block text-[#e6eef0]/60">KM/H</span>
          </div>
        </div>

        {/* telemetry (right) */}
        <dl className="absolute right-9 top-[36%] hidden -translate-y-1/2 space-y-4 text-right sm:block md:right-14">
          {[
            ['ALT', altRef, 'M'],
            ['GRADIENT', gradRef, ''],
            ['G-FORCE', gRef, 'G'],
          ].map(([k, ref, unit]) => (
            <div key={k as string}>
              <dt className="label text-[#e6eef0]/55">{k as string}</dt>
              <dd className="mt-0.5 text-xl tabular-nums">
                <span ref={ref as React.RefObject<HTMLSpanElement>}>—</span>
                {unit && <span className="ml-1 text-sm text-[#e6eef0]/60">{unit as string}</span>}
              </dd>
            </div>
          ))}
        </dl>

        {/* centre reticle */}
        <span className="absolute left-1/2 top-[40%] block h-px w-5 -translate-x-1/2 bg-[#e6eef0]/50" />
        <span className="absolute left-1/2 top-[40%] block h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-[#e6eef0]/50" />
      </div>

      {/* ── title block ─────────────────────────────────────────────── */}
      <div className="absolute inset-x-0 bottom-0 z-20 pb-10 md:pb-14">
        <div className="container-flint">
          <div className="flex flex-col gap-7">
            <div>
              <p className="label flex flex-wrap items-center gap-x-3 gap-y-2 text-[#e6eef0]/75">
                <span className="flex items-center gap-2 text-bone"><span className="h-1.5 w-1.5 rounded-full bg-ember" />Flagship</span>
                <span>{game.status}</span>
                <span className="text-[#e6eef0]/35">/</span>
                <span>{game.platforms.join(' · ')}</span>
                {game.engine && (
                  <>
                    <span className="text-[#e6eef0]/35">/</span>
                    <span>{game.engine}</span>
                  </>
                )}
              </p>
              <h2 className="display mt-5 text-[clamp(3.2rem,11vw,10rem)] text-bone">{game.title}</h2>
              {game.tagline && <p className="mt-4 text-xl text-[#e6eef0]/85 md:text-2xl">{game.tagline}</p>}
            </div>

            <div className="flex flex-wrap gap-3 whitespace-nowrap">
              <button type="button" className="btn btn-solid" onClick={onOpen}>
                Open dossier
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
              </button>
              {game.links.trailer ? (
                <a href={game.links.trailer} target="_blank" rel="noopener noreferrer" className="btn border-[#e6eef0]/40 bg-ink-950/30 backdrop-blur">
                  <Play size={14} strokeWidth={1.5} aria-hidden /> Trailer
                </a>
              ) : (
                <LinkButton label="Trailer" url="" />
              )}
              <LinkButton label="Steam" url={game.links.steam} />
            </div>
          </div>

          {/* run progress */}
          <div className="mt-8 flex items-center gap-4">
            <span className="label text-[#e6eef0]/50">RUN</span>
            <span className="relative block h-px flex-1 bg-[#e6eef0]/20">
              <span ref={runRef} className="absolute inset-0 block origin-left bg-[#e6eef0]/80" style={{ transform: 'scaleX(0)' }} />
            </span>
            <span className="label text-[#e6eef0]/40">Concept visualisation — not in-game footage</span>
          </div>
        </div>
      </div>
    </div>
  )
}
