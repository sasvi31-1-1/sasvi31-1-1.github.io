import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { navLinks, showDisabledSocials, socials, studioInfo } from '../data/studioConfig'
import { FlintMark } from './FlintMark'
import { Reveal } from './Reveal'
import { useScroll } from './SmoothScroll'

export function Footer() {
  const { scrollTo } = useScroll()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(studioInfo.email)
    } catch {
      // clipboard blocked (insecure context / permissions): select-and-copy fallback
      const ta = document.createElement('textarea')
      ta.value = studioInfo.email
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }

  const visibleSocials = socials.filter((s) => s.enabled || showDisabledSocials)

  return (
    <footer id="contact" className="relative border-t border-line bg-ink-900 pt-24 md:pt-36">
      <div className="container-flint">
        <Reveal>
          <p className="label text-dust">
            <span className="text-ember">04</span> / Contact
          </p>
          <h2 className="display mt-8 text-[clamp(2.4rem,8vw,7.5rem)] text-bone">Talk to us.</h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href={`mailto:${studioInfo.email}`}
            className="break-all text-xl text-bone underline decoration-line-strong decoration-1 underline-offset-8 transition-colors hover:decoration-ember sm:text-2xl"
          >
            {studioInfo.email}
          </a>
          <button type="button" onClick={copy} className="btn self-start" aria-live="polite">
            {copied ? <Check size={14} strokeWidth={1.5} aria-hidden /> : <Copy size={14} strokeWidth={1.5} aria-hidden />}
            {copied ? 'Copied' : 'Copy email'}
          </button>
        </Reveal>

        <div className="mt-24 grid gap-14 border-t border-line pt-12 md:mt-32 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <FlintMark className="h-7 w-7 text-bone" />
              <span className="display text-xl tracking-[0.04em]" style={{ fontStretch: '125%' }}>
                {studioInfo.shortName}
              </span>
            </div>
            <p className="mt-6 max-w-xs text-ash">{studioInfo.tagline}</p>
            <p className="label mt-6 text-dust">{studioInfo.location}</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-6">
            <p className="label text-dust">Navigate</p>
            <ul className="mt-5 space-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault()
                      scrollTo(l.href)
                    }}
                    className="label text-ash transition-colors hover:text-bone"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4 md:col-start-9">
            <p className="label text-dust">Follow</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6">
              {visibleSocials.map((s) => (
                <li key={s.name} className="border-t border-line">
                  {s.enabled && s.url ? (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-baseline justify-between gap-3 py-3 text-bone transition-colors hover:text-ember-hot"
                    >
                      <span>{s.name}</span>
                      <span className="label hidden text-dust group-hover:text-ash lg:inline">{s.handle}</span>
                    </a>
                  ) : (
                    <span className="flex items-baseline justify-between gap-3 py-3 text-dust" aria-disabled="true">
                      <span>{s.name}</span>
                      <span className="label text-[0.625rem]">Soon</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="label mt-20 flex flex-col gap-3 border-t border-line py-8 text-dust sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {studioInfo.name}</span>
          <span>All rights reserved</span>
        </div>
      </div>
    </footer>
  )
}
