import { ArrowUpRight } from 'lucide-react'

/** External link. Renders nothing until the URL is filled in. */
export function LinkButton({ label, url }: { label: string; url: string }) {
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="btn">
      {label}
      <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
    </a>
  )
}
