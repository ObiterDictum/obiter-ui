import { useId, useState } from 'react'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { Skeleton } from '../primitives/skeleton'
import { cn } from '../lib/cn'
import {
  ModelTraceInspector,
  type CertificateExportOutcome,
  type ModelTraceItem,
} from './model-trace-inspector'

export interface MatterModelTracesSectionProps {
  traces?: readonly ModelTraceItem[]
  loading?: boolean
  error?: string | null
  unavailable?: boolean
  onExportCertificate?: () => Promise<CertificateExportOutcome>
  emptyTitle?: string
  emptyBody?: string
  title?: string
  defaultOpen?: boolean
  className?: string
}

export function MatterModelTracesSection({
  traces = [],
  loading = false,
  error = null,
  unavailable = false,
  onExportCertificate,
  emptyTitle = 'No AI model calls recorded on this matter yet',
  emptyBody = 'Agent, Redact and Verify model calls touching this matter will appear here with SHA-256 prompt hashes and egress metadata.',
  title = 'AI model traces',
  defaultOpen = false,
  className,
}: MatterModelTracesSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const headingId = useId()
  return (
    <details
      className={cn('ob-tables-disclosure', className)}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      aria-labelledby={headingId}
    >
      <summary className="ob-tables-disclosure__summary">
        <span className="ob-tables-disclosure__title-group">
          <span aria-hidden="true" className="ob-tables-disclosure__marker">
            ▸
          </span>
          <span id={headingId} className="ob-tables-disclosure__title">
            {title}
          </span>
        </span>
        {!loading && !unavailable && !error ? (
          <span className="ob-tables-caption">
            {traces.length} {traces.length === 1 ? 'call' : 'calls'}
          </span>
        ) : null}
      </summary>
      <div className="ob-tables-disclosure__body">
        {loading ? (
          <Skeleton className="ob-tables-skeleton-block" />
        ) : unavailable ? (
          <EmptyState
            title="Model trace ledger is not available yet"
            body="AI model trace inspection is not enabled on this server yet."
          />
        ) : error ? (
          <Notice tone="danger">{error}</Notice>
        ) : (
          <ModelTraceInspector
            traces={traces}
            onExportCertificate={onExportCertificate}
            compact
            emptyTitle={emptyTitle}
            emptyBody={emptyBody}
          />
        )}
      </div>
    </details>
  )
}
