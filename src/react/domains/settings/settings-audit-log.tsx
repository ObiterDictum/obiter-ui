import { useState } from 'react'
import { DownloadSimple } from '../../icons'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import { Skeleton } from '../../primitives/skeleton'
import { AUDIT_SURFACE_META, AuditTimeline } from './audit-timeline'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type { AuditEvent, AuditSurface } from './types'

const SURFACES: readonly AuditSurface[] = [
  'web',
  'desktop',
  'word_addin',
  'agent',
  'inbox',
  'api',
  'staff',
]

const SURFACE_OPTIONS = [
  { value: 'all', label: 'All surfaces' },
  ...SURFACES.map((surface) => ({
    value: surface,
    label: AUDIT_SURFACE_META[surface].label,
  })),
]

export function buildAuditEventsUrl(
  surface: 'all' | AuditSurface,
  query: string,
  format?: 'csv',
): string {
  const params = new URLSearchParams()
  if (surface !== 'all') params.set('surface', surface)
  const trimmed = query.trim()
  if (trimmed) params.set('action', trimmed)
  if (format) params.set('format', format)
  const search = params.toString()
  return search
    ? `/api/organisations/audit-events?${search}`
    : '/api/organisations/audit-events'
}

function matchesFilter(
  event: AuditEvent,
  surface: 'all' | AuditSurface,
  query: string,
): boolean {
  if (surface !== 'all' && event.surface !== surface) return false
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return (
    event.action.toLowerCase().includes(needle) ||
    event.entityType.toLowerCase().includes(needle) ||
    event.entityId.toLowerCase().includes(needle) ||
    (event.actorName?.toLowerCase().includes(needle) ?? false)
  )
}

export interface AuditLogSectionProps {
  events?: readonly AuditEvent[]
  active?: boolean
  loading?: boolean
  error?: string | null
  notAvailable?: boolean
  onDownloadCsv?: (
    surface: 'all' | AuditSurface,
    query: string,
  ) => void | Promise<void>
}

export function AuditLogSection({
  events = [],
  active = true,
  loading = false,
  error = null,
  notAvailable = false,
  onDownloadCsv,
}: AuditLogSectionProps) {
  const [surfaceFilter, setSurfaceFilter] = useState<'all' | AuditSurface>(
    'all',
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [downloadingCsv, setDownloadingCsv] = useState(false)
  const [csvError, setCsvError] = useState<string | null>(null)

  const trimmedQuery = searchQuery.trim()
  const hasFilters = surfaceFilter !== 'all' || trimmedQuery.length > 0
  const filteredEvents = events.filter((event) =>
    matchesFilter(event, surfaceFilter, trimmedQuery),
  )

  async function handleDownloadCsv() {
    setDownloadingCsv(true)
    setCsvError(null)
    try {
      await onDownloadCsv?.(surfaceFilter, trimmedQuery)
    } catch {
      setCsvError('Could not download the audit log CSV.')
    } finally {
      setDownloadingCsv(false)
    }
  }

  return (
    <section
      hidden={!active}
      aria-label="Audit log"
      className="ob-settings-section"
    >
      <div className="ob-settings-spread">
        <SectionHeading
          id="settings-audit-log-heading"
          level="h2"
          title="Organisation audit log"
          description="Chronological record of auditable actions across your organisation, including document versions, access changes, and agent activity."
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={downloadingCsv}
          disabled={notAvailable}
          onClick={() => void handleDownloadCsv()}
          iconStart={<DownloadSimple size={14} aria-hidden />}
        >
          Download CSV
        </Button>
      </div>

      <div className="ob-settings-filters">
        <div className="ob-settings-filter-small">
          <Select
            label="Surface"
            ariaLabel="Filter by surface"
            options={SURFACE_OPTIONS}
            value={surfaceFilter}
            onValueChange={(next) => {
              if (next === 'all') {
                setSurfaceFilter('all')
                return
              }
              if (next && SURFACES.includes(next as AuditSurface)) {
                setSurfaceFilter(next as AuditSurface)
              }
            }}
          />
        </div>
        <div className="ob-settings-grow">
          <Input
            label="Action or search"
            type="search"
            placeholder="Filter by action, actor or entity…"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
      </div>

      {csvError || error ? (
        <ErrorNotice message={csvError ?? error ?? ''} />
      ) : null}

      {loading ? (
        <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
      ) : notAvailable ? (
        <EmptyState
          title="Audit log is not available yet"
          body="Organisation audit logging is not enabled on this server yet. Events will appear here once the update is deployed."
        />
      ) : (
        <AuditTimeline
          events={filteredEvents}
          emptyTitle={
            hasFilters
              ? 'No audit events match your filters'
              : 'No audit events recorded yet'
          }
          emptyBody={
            hasFilters
              ? 'Try clearing or widening your surface or action filters.'
              : 'Auditable actions taken by members of your organisation will appear here.'
          }
        />
      )}
    </section>
  )
}
