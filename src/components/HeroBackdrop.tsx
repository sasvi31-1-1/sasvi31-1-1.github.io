import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'

interface Mote {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  a: number
  phase: number
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  len: number
}

/**
 * Restrained atmosphere: slow drifting ash, and — rarely — a single spark
 * thrown off the cut in the shard. Pauses off-screen and when the tab is hidden.
 */
export function HeroBackdrop({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    let motes: Mote[] = []
    const sparks: Spark[] = []
    let raf = 0
    let visible = true
    let last = performance.now()
    let nextSpark = last + 2200

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(70, Math.max(24, (w * h) / 26000)))
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.1 + 0.3,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 7 - 1.5,
        a: Math.random() * 0.35 + 0.08,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    const emitSpark = () => {
      // origin: roughly on the shard's cut line (right-hand side of the hero)
      const ox = w * (w > 900 ? 0.72 : 0.62)
      const oy = h * 0.42
      const n = 7 + Math.floor(Math.random() * 6)
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI * (0.05 + Math.random() * 0.55) - Math.PI * 0.05
        const spd = 60 + Math.random() * 170
        sparks.push({
          x: ox,
          y: oy,
          vx: Math.cos(ang) * spd * (Math.random() > 0.25 ? 1 : -0.5),
          vy: Math.sin(ang) * spd,
          life: 0,
          max: 0.5 + Math.random() * 0.9,
          len: 5 + Math.random() * 12,
        })
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, w, h)

      for (const m of motes) {
        m.x += (m.vx + Math.sin(now / 2400 + m.phase) * 3) * dt
        m.y += m.vy * dt
        if (m.y < -4) {
          m.y = h + 4
          m.x = Math.random() * w
        }
        if (m.x < -4) m.x = w + 4
        if (m.x > w + 4) m.x = -4
        const tw = 0.65 + 0.35 * Math.sin(now / 1500 + m.phase)
        ctx.fillStyle = `rgba(236,231,221,${(m.a * tw).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (now > nextSpark) {
        emitSpark()
        nextSpark = now + 5200 + Math.random() * 5200
      }

      ctx.lineCap = 'round'
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life += dt
        if (s.life >= s.max) {
          sparks.splice(i, 1)
          continue
        }
        s.vy += 260 * dt // gravity
        s.vx *= 1 - 0.8 * dt // drag
        s.x += s.vx * dt
        s.y += s.vy * dt
        const k = 1 - s.life / s.max
        const speed = Math.hypot(s.vx, s.vy) || 1
        const tx = (s.vx / speed) * s.len * k
        const ty = (s.vy / speed) * s.len * k
        ctx.strokeStyle = `rgba(255,${Math.round(150 + 90 * k)},${Math.round(80 + 100 * k * k)},${(k * 0.95).toFixed(3)})`
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(s.x - tx, s.y - ty)
        ctx.stroke()
      }
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
    io.observe(canvas)

    if (reduced) {
      // single still frame of ash, no motion
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        ctx.fillStyle = `rgba(236,231,221,${(m.a * 0.7).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [reduced])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
