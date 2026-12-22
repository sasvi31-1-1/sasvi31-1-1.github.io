import { Reveal } from './Reveal'

export function SectionHeading({
  index,
  label,
  title,
  aside,
}: {
  index: string
  label: string
  title: string
  aside?: string
}) {
  return (
    <Reveal className="hairline-t pt-6">
      <div className="label flex items-center justify-between text-dust">
        <span>
          <span className="text-ember">{index}</span> / {label}
        </span>
        {aside && <span>{aside}</span>}
      </div>
      <h2 className="display mt-10 text-[clamp(2.4rem,7vw,6.5rem)] text-bone">{title}</h2>
    </Reveal>
  )
}
