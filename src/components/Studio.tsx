import { ethos, studioInfo, team } from '../data/studioConfig'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

export function Studio() {
  return (
    <section id="studio" className="relative bg-ink-950 py-28 md:py-40">
      <div className="container-flint">
        <SectionHeading index="02" label="Studio" title="Raw material. One purpose." />

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="text-xl leading-snug text-bone md:text-2xl">
              Flint — <span className="italic">selce</span> — is raw, unpretentious material. It exists for one purpose:
              striking the spark.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
            <p className="text-lg leading-relaxed text-ash">{studioInfo.foundingContext}</p>
          </Reveal>
        </div>

        {/* ethos: three columns, hairlines, no cards */}
        <div className="mt-20 grid border-t border-line md:mt-28 md:grid-cols-3">
          {ethos.map((e, i) => (
            <Reveal
              key={e.index}
              delay={0.1 * i}
              className="group relative border-b border-line py-10 md:border-b-0 md:py-14 md:pr-10 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-10"
            >
              <span className="absolute left-0 top-0 h-px w-full origin-left scale-x-0 bg-ember transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100 md:[&]:left-0" />
              <p className="label text-dust">
                <span className="text-ember">{e.index}</span> / {e.title}
              </p>
              <h3 className="display mt-8 text-3xl text-bone md:text-4xl">{e.title}</h3>
              <p className="mt-6 max-w-sm leading-relaxed text-ash">{e.body}</p>
            </Reveal>
          ))}
        </div>

        {/* team */}
        {team.length > 0 && (
          <div className="mt-24 md:mt-32">
            <Reveal className="label flex items-center justify-between text-dust">
              <span>
                <span className="text-ember">03</span> / The founders
              </span>
              <span>{String(team.length).padStart(2, '0')}</span>
            </Reveal>
            <ul className="mt-8 border-t border-line">
              {team.map((m, i) => (
                <Reveal
                  as="li"
                  key={m.name + i}
                  delay={0.06 * i}
                  className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-1 border-b border-line py-6 transition-colors hover:bg-ink-900/60"
                >
                  <span className="label col-span-2 text-dust sm:col-span-1">0{i + 1}</span>
                  <span className="col-span-10 text-xl text-bone sm:col-span-4">{m.name}</span>
                  <span className="label col-span-10 col-start-3 text-ash sm:col-span-3 sm:col-start-auto">{m.role}</span>
                  <span className="col-span-10 col-start-3 text-ash sm:col-span-4 sm:col-start-auto">{m.line}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
