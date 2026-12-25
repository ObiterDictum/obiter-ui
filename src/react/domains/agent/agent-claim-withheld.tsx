import { cn } from '../../lib/cn'
import type { AgentWithheldQuoteReference } from './types'

export interface WithheldQuoteProps {
  reference: AgentWithheldQuoteReference
  citation?: string
  className?: string
}

export function WithheldQuote({
  reference,
  citation,
  className,
}: WithheldQuoteProps) {
  const label = `${citation ?? reference.citation ?? 'Judgment'}, paragraph ${reference.paragraphNumber}`
  return (
    <span className={cn('ob-agent-withheld', className)}>
      {reference.href ? (
        <a
          href={reference.href}
          className="ob-agent-withheld__link"
          aria-label={`Open ${label}`}
        >
          {label}
        </a>
      ) : (
        <span className="ob-agent-withheld__reference">{label}</span>
      )}
      <span role="note" className="ob-agent-withheld__note">
        (quotation unavailable)
      </span>
    </span>
  )
}
