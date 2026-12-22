import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { OriginSequence } from './components/OriginSequence'
import { Projects } from './components/Projects'
import { SmoothScroll } from './components/SmoothScroll'

export default function App() {
  return (
    <SmoothScroll>
      <a
        href="#nordline"
        className="label sr-only z-[100] bg-bone px-4 py-3 text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to the game
      </a>
      <Navbar />
      <main>
        <Hero />
        <OriginSequence />
        <Projects />
      </main>
      <Footer />
      <div className="grain" aria-hidden />
    </SmoothScroll>
  )
}
