import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { AgentEvidence } from './types'

export function evidenceLabel(item: AgentEvidence): string {
  if (item.kind === 'corpus_paragraph' || item.kind === 'case_law_paragraph') {
    const citation = item.neutralCitation ? ` ${item.neutralCitation}` : ''
    return `${item.title}${citation}, para ${item.paragraphNumber}`
  }
  if (item.kind === 'legislation_provision')
    return `${item.title}, ${item.provisionPath}`
  if (item.kind === 'mcp_result') return item.summary
  if (item.kind === 'search') return `Search: ${item.query}`
  return `${item.documentName}, characters ${item.start}–${item.end}`
}

export interface EvidenceLinkProps {
  evidence: AgentEvidence
  href?: string
  onOpen?: () => void
  className?: string
  ariaLabel?: string
  children: ReactNode
}

export function EvidenceLink({
  evidence,
  href,
  onOpen,
  className,
  ariaLabel,
  children,
}: EvidenceLinkProps) {
  const classes = cn('ob-agent-link', className)
  const label =
    ariaLabel ??
    (evidence.kind === 'legislation_provision'
      ? undefined
      : typeof children === 'string' || typeof children === 'number'
        ? `${children}: Open ${evidenceLabel(evidence)}`
        : `Open ${evidenceLabel(evidence)}`)
  if (href) {
    return (
      <a href={href} className={classes} aria-label={label}>
        {children}
      </a>
    )
  }
  if (onOpen) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onOpen}
        aria-label={label}
      >
        {children}
      </button>
    )
  }
  return <span className={classes}>{children}</span>
}
