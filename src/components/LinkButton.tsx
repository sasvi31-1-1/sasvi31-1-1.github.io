import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'

/** External link, or a quiet disabled "Coming soon" when the URL is empty. */
export function LinkButton({ label, url, icon }: { label: string; url: string; icon?: ReactNode }) {
  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="btn">
        {icon}
        {label}
        <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
      </a>
    )
  }
  return (
    <button type="button" className="btn" disabled title="Coming soon">
      {icon}
      {label}
      <span className="text-[0.625rem] tracking-[0.18em] text-dust">· Soon</span>
    </button>
  )
}
