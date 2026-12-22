import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { socials, studioInfo } from '../data/studioConfig'
import { Reveal } from './Reveal'

export function Footer() {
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

  const links = socials.filter((s) => s.url)

  return (
    <footer id="contact" className="relative border-t border-line bg-ink-900 pt-24 md:pt-36">
      <div className="container-flint">
        <Reveal>
          <h2 className="display text-[clamp(2.4rem,8vw,7.5rem)] text-bone">Talk to us.</h2>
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

        {links.length > 0 && (
          <ul className="mt-16 flex flex-wrap gap-x-8 gap-y-3">
            {links.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-ash transition-colors hover:text-bone">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="label mt-20 flex flex-col gap-3 border-t border-line py-8 text-dust sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {studioInfo.name}</span>
        </div>
      </div>
    </footer>
  )
}
