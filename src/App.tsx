import { useState } from 'react'
import { features, game, socials, studio, world } from './data/studioConfig'
import { Hero } from './Hero'

const gameLinks = [
  { name: 'Steam', url: game.links.steam },
  { name: 'Trailer', url: game.links.trailer },
  { name: 'Press kit', url: game.links.pressKit },
].filter((l) => l.url)

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="link cursor-pointer"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(studio.email)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        } catch {
          // The address is on the page and can be selected by hand.
        }
      }}
    >
      <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
    </button>
  )
}

export default function App() {
  const links = [...gameLinks, ...socials.filter((s) => s.url)]
  return (
    <>
      <main>
        <Hero />

        <section className="wrap py-24 md:py-40">
          <p className="max-w-[22ch] text-[clamp(1.9rem,4.6vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.025em] sm:max-w-[26ch]">
            {game.intro}
          </p>
          {gameLinks.length > 0 && (
            <p className="mt-10 flex flex-wrap gap-6 text-lg font-medium text-sky">
              {gameLinks.map((l) => (
                <a key={l.name} className="link" href={l.url} target="_blank" rel="noopener noreferrer">
                  {l.name}
                </a>
              ))}
            </p>
          )}
        </section>

        <section className="relative">
          <img
            src="./dolomites.jpg"
            alt="Snowy forest below pale rock walls, rendered for this site"
            width={2400}
            height={1200}
            loading="lazy"
            className="h-[70svh] w-full object-cover md:h-auto md:max-h-[92svh]"
          />
          <div className="wrap grid gap-4 py-10 md:grid-cols-2 md:gap-12 md:py-14">
            <h2 className="wide text-[clamp(1.8rem,3.4vw,3.2rem)]">{world.title}</h2>
            <p className="max-w-[48ch] text-lg text-slate md:text-xl">{world.body}</p>
          </div>
        </section>

        <section className="bg-shade">
          <dl className="wrap py-16 md:py-28">
            {features.map((f) => (
              <div key={f.title} className="grid gap-3 py-8 md:grid-cols-2 md:items-baseline md:gap-12 md:py-10">
                <dt className="wide text-[clamp(2.6rem,7vw,6.5rem)]">{f.title}</dt>
                <dd className="max-w-[48ch] text-lg text-slate md:text-xl">{f.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="wrap bg-ink py-16 text-snow md:py-24">
        <p className="text-lg text-snow/75">{game.title} is made by {studio.name}.</p>
        <p className="mt-3 break-words text-[clamp(1.15rem,3.4vw,3rem)] font-semibold tracking-[-0.02em]">
          <a className="hover:underline hover:decoration-1 hover:underline-offset-8" href={`mailto:${studio.email}`}>
            {studio.email}
          </a>
        </p>
        <p className="mt-4 flex flex-wrap gap-6">
          <CopyEmail />
          {links.map((l) => (
            <a key={l.name} className="link" href={l.url} target="_blank" rel="noopener noreferrer">
              {l.name}
            </a>
          ))}
        </p>
        <p className="mt-16 text-sm text-snow/65">
          © {new Date().getFullYear()} {studio.name}. Images on this page are concept visuals, not gameplay.
        </p>
      </footer>
    </>
  )
}
