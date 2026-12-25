import { useId } from 'react'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { Skeleton } from '../primitives/skeleton'
import { cn } from '../lib/cn'
import {
  AuditTimeline,
  type AuditEventItem,
  type ExportManifestOutcome,
} from './audit-timeline'

export interface MatterProvenanceSectionProps {
  events: readonly AuditEventItem[]
  loading?: boolean
  error?: string | null
  unavailable?: boolean
  onExportManifest?: () => Promise<ExportManifestOutcome>
  emptyTitle?: string
  emptyBody?: string
  title?: string
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function MatterProvenanceSection({
  events,
  loading = false,
  error = null,
  unavailable = false,
  onExportManifest,
  emptyTitle = 'No provenance events recorded yet',
  emptyBody = 'Document edits, version saves, redactions and verification runs on this matter will appear here.',
  title = 'Provenance',
  headingLevel: Heading = 'h2',
  className,
}: MatterProvenanceSectionProps) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn('ob-tables-section', className)}
    >
      <div className="ob-tables-section__head">
        <Heading id={headingId} className="ob-tables-section__title">
          {title}
        </Heading>
        {!loading && !unavailable && !error ? (
          <span className="ob-tables-caption">
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </span>
        ) : null}
      </div>
      {loading ? (
        <Skeleton className="ob-tables-skeleton-block" />
      ) : unavailable ? (
        <EmptyState
          title="Provenance timeline is not available yet"
          body="Matter provenance history is not enabled on this server yet."
        />
      ) : error ? (
        <Notice tone="danger">{error}</Notice>
      ) : (
        <AuditTimeline
          events={events}
          onExportManifest={onExportManifest}
          compact
          emptyTitle={emptyTitle}
          emptyBody={emptyBody}
        />
      )}
    </section>
  )
}
