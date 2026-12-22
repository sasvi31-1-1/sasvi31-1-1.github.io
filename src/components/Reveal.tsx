import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'

interface Props {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'section' | 'article' | 'p' | 'header'
}

/** Section reveal: short rise + fade, once, as it enters the viewport. */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: Props) {
  const reduced = usePrefersReducedMotion()
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </Comp>
  )
}
