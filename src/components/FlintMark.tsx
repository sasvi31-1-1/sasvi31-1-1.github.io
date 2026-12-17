interface Props {
  className?: string
  /** Show the ember hairline in the split. */
  spark?: boolean
  title?: string
}

/**
 * Geometric FLINT mark: an asymmetrical shard cut by a single diagonal.
 * The gap between the two halves is where the spark lives.
 */
export function FlintMark({ className, spark = true, title }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="currentColor"
    >
      {/* upper half */}
      <polygon points="14,2 29,11 27.1,15.6 7.2,21.1" />
      {/* lower half, nudged out of the cut */}
      <polygon points="6.1,23.3 26.1,17.8 21.6,29 4.2,30" />
      {spark && <line x1="6.4" y1="22.2" x2="27.2" y2="16.7" stroke="var(--color-ember)" strokeWidth="1" />}
    </svg>
  )
}
