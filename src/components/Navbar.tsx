import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { navLinks, studioInfo } from '../data/studioConfig'
import { FlintMark } from './FlintMark'
import { useScroll } from './SmoothScroll'

export function Navbar() {
  const { scrollTo, stop, start } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (open) stop()
    else start()
    return () => start()
  }, [open, stop, start])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // wait one frame so Lenis is running again after the menu closes
    requestAnimationFrame(() => scrollTo(href, { offset: href === '#origin' ? 0 : -8 }))
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        scrolled || open
          ? 'border-b border-line bg-ink-950/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="container-flint flex h-16 items-center justify-between" aria-label="Primary">
        <a
          href="#top"
          onClick={go('#top')}
          className="group flex items-center gap-3"
          aria-label={`${studioInfo.name} — home`}
        >
          <FlintMark className="h-6 w-6 text-bone transition-transform duration-500 ease-out group-hover:-rotate-6" />
          <span className="display text-[1.05rem] tracking-[0.04em]" style={{ fontStretch: '125%' }}>
            {studioInfo.shortName}
          </span>
        </a>

        <ul className="hidden items-center gap-9 md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={go(l.href)}
                className="label group relative py-2 text-ash transition-colors duration-300 hover:text-bone"
              >
                {l.label}
                <span className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-ember transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="-mr-2 p-2 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-x-0 top-16 bottom-0 bg-ink-950 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="container-flint flex h-full flex-col justify-center gap-2 pb-24">
              {navLinks.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i + 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="hairline-b"
                >
                  <a href={l.href} onClick={go(l.href)} className="display flex items-baseline gap-4 py-5 text-4xl">
                    <span className="label text-dust">0{i + 1}</span>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
