import { useState } from 'react'
import { DownloadSimple, ShieldCheck } from '../../icons'
import { Badge, type BadgeTone } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { cn } from '../../lib/cn'
import { formatDateTime } from './format'
import { ErrorNotice } from './settings-fields'
import type {
  AuditDiffValue,
  AuditEntityType,
  AuditEvent,
  AuditSurface,
} from './types'

export const AUDIT_SURFACE_META = {
  web: { label: 'Web', tone: 'neutral' },
  desktop: { label: 'Desktop', tone: 'info' },
  word_addin: { label: 'Word add-in', tone: 'brand' },
  agent: { label: 'Agent', tone: 'info' },
  inbox: { label: 'Inbox', tone: 'neutral' },
  api: { label: 'API', tone: 'warning' },
  staff: { label: 'Staff', tone: 'warning' },
} satisfies Record<AuditSurface, { label: string; tone: BadgeTone }>

const ENTITY_TYPE_LABELS = {
  organisation: 'Organisation',
  organisation_module: 'Organisation module',
  member: 'Member',
  invite: 'Invitation',
  matter: 'Matter',
  document: 'Document',
  document_version: 'Document version',
  comment: 'Comment',
  redaction_run: 'Redaction run',
  verification_run: 'Verification run',
  agent_session: 'Agent session',
  agent_connection: 'Agent connection',
  email_message: 'Email message',
  auth: 'Authentication',
  billing: 'Billing',
} satisfies Record<AuditEntityType, string>

function truncateSha256(hash: string): string {
  return hash.slice(0, 8)
}

function isRedactedToken(value: string): boolean {
  const normalised = value.trim().toLowerCase()
  return (
    normalised === 'redacted' ||
    normalised === '[redacted]' ||
    normalised.startsWith('redacted:')
  )
}

function isRedactedEvent(event: AuditEvent): boolean {
  if (isRedactedToken(event.entityId)) return true
  const summary = event.diffSummary
  if (!summary) return false
  if (summary.redacted === true) return true
  for (const key of ['title', 'matterName', 'filename', 'entityTitle']) {
    const val = summary[key]
    if (typeof val === 'string' && isRedactedToken(val)) return true
  }
  return false
}

function formatActionLabel(action: string): string {
  const parts = action.split('.').filter(Boolean)
  if (parts.length === 0) return action
  const joined = parts
    .map((segment) => segment.replaceAll('_', ' '))
    .join(' · ')
  return joined.charAt(0).toUpperCase() + joined.slice(1)
}

function formatDiffKey(key: string): string {
  const spaced = key
    .replaceAll('_', ' ')
    .replace(/([a-z0-9])([A-Z])/gu, '$1 $2')
    .toLowerCase()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

function formatDiffValue(value: AuditDiffValue): string {
  if (value === null) return 'None'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return String(value)
  if (isRedactedToken(value)) return 'Redacted'
  return value
}

export type ManifestOutcome =
  | { state: 'idle' }
  | { state: 'signed'; keyId: string; entryCount: number }
  | { state: 'unsigned'; entryCount: number }
  | { state: 'error'; message: string }

export interface AuditTimelineProps {
  events: readonly AuditEvent[]
  matterId?: string
  emptyTitle?: string
  emptyBody?: string
  showActor?: boolean
  compact?: boolean
  className?: string
  onExportManifest?: () =>
    | Promise<
        | { signed: true; keyId: string; entryCount: number }
        | { signed: false; entryCount: number }
      >
    | { signed: true; keyId: string; entryCount: number }
    | { signed: false; entryCount: number }
}

export function AuditTimeline({
  events,
  matterId,
  emptyTitle = 'No activity recorded yet',
  emptyBody = 'Auditable actions will appear here in chronological order.',
  showActor = true,
  compact = false,
  className,
  onExportManifest,
}: AuditTimelineProps) {
  return (
    <div className={cn('ob-settings-stack', className)}>
      {matterId ? (
        <ExportManifestBar onExportManifest={onExportManifest} />
      ) : null}
      {events.length === 0 ? (
        <EmptyState title={emptyTitle} body={emptyBody} />
      ) : (
        <ol aria-label="Audit timeline" className="ob-audit-timeline">
          {events.map((event) => (
            <AuditEventRow
              key={event.id}
              event={event}
              showActor={showActor}
              compact={compact}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

export function ExportManifestBar({
  onExportManifest,
}: {
  onExportManifest?: AuditTimelineProps['onExportManifest']
}) {
  const [downloading, setDownloading] = useState(false)
  const [outcome, setOutcome] = useState<ManifestOutcome>({ state: 'idle' })

  async function handleExport() {
    setDownloading(true)
    setOutcome({ state: 'idle' })
    try {
      const result = await onExportManifest?.()
      if (!result) {
        setOutcome({
          state: 'error',
          message:
            'Tamper-evident export manifests are not available on this server yet.',
        })
        return
      }
      setOutcome(
        result.signed
          ? {
              state: 'signed',
              keyId: result.keyId,
              entryCount: result.entryCount,
            }
          : { state: 'unsigned', entryCount: result.entryCount },
      )
    } catch {
      setOutcome({
        state: 'error',
        message: 'Could not download the export manifest.',
      })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="ob-settings-stack ob-settings-stack--tight">
      <div className="ob-settings-spread">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={downloading}
          onClick={() => void handleExport()}
          iconStart={<DownloadSimple size={14} aria-hidden />}
        >
          Export tamper-evident manifest
        </Button>
        {outcome.state === 'signed' ? (
          <div role="status" className="ob-settings-inline">
            <Badge tone="success">
              <ShieldCheck size={12} aria-hidden />
              Ed25519 signed · {outcome.keyId}
            </Badge>
            <span className="ob-settings-caption">
              {outcome.entryCount}{' '}
              {outcome.entryCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        ) : null}
        {outcome.state === 'unsigned' ? (
          <div role="status" className="ob-settings-inline">
            <Badge tone="warning">
              Unsigned manifest (no Ed25519 signature)
            </Badge>
            <span className="ob-settings-caption">
              {outcome.entryCount}{' '}
              {outcome.entryCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        ) : null}
      </div>
      {outcome.state === 'error' ? (
        <ErrorNotice message={outcome.message} />
      ) : null}
    </div>
  )
}

function AuditEventRow({
  event,
  showActor,
  compact,
}: {
  event: AuditEvent
  showActor: boolean
  compact: boolean
}) {
  const surface = AUDIT_SURFACE_META[event.surface]
  const entityLabel = ENTITY_TYPE_LABELS[event.entityType]
  const redacted = isRedactedEvent(event)
  const hasHashes = event.beforeSha256 != null || event.afterSha256 != null
  const diffEntries = Object.entries(event.diffSummary ?? {}).filter(
    ([key, value]) => !(key === 'redacted' && value === true),
  )

  return (
    <li
      className={cn(
        'ob-audit-timeline__row',
        compact && 'ob-audit-timeline__row--compact',
      )}
    >
      <div className="ob-settings-spread">
        <div className="ob-settings-inline">
          <span className="ob-settings-item">
            {formatActionLabel(event.action)}
          </span>
          <Badge tone={surface.tone}>{surface.label}</Badge>
          {redacted ? (
            <Badge tone="neutral">Private item (access removed)</Badge>
          ) : null}
        </div>
        <time
          dateTime={event.createdAt}
          className="ob-settings-caption ob-settings-nowrap"
        >
          {formatDateTime(event.createdAt)}
        </time>
      </div>

      <div className="ob-settings-meta-row">
        {showActor ? (
          <span>{event.actorName ?? event.actorUserId ?? 'System'}</span>
        ) : null}
        <span>
          {entityLabel}
          {redacted ? null : (
            <>
              {' · '}
              <span className="ob-settings-mono ob-settings-subtle">
                {event.entityId}
              </span>
            </>
          )}
        </span>
        {hasHashes ? (
          <Sha256TransitionPill
            beforeSha256={event.beforeSha256 ?? null}
            afterSha256={event.afterSha256 ?? null}
          />
        ) : null}
      </div>

      {diffEntries.length > 0 ? (
        <dl className="ob-audit-timeline__diff">
          {diffEntries.map(([key, value]) => (
            <div key={key} className="ob-audit-timeline__diff-row">
              <dt className="ob-settings-subtle">{formatDiffKey(key)}:</dt>
              <dd>{formatDiffValue(value)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </li>
  )
}

function Sha256TransitionPill({
  beforeSha256,
  afterSha256,
}: {
  beforeSha256: string | null
  afterSha256: string | null
}) {
  const beforeShort = beforeSha256 ? truncateSha256(beforeSha256) : 'none'
  const afterShort = afterSha256 ? truncateSha256(afterSha256) : 'none'
  const fullTitle = `SHA-256: ${beforeSha256 ?? 'none'} → ${afterSha256 ?? 'none'}`
  return (
    <span
      title={fullTitle}
      aria-label={fullTitle}
      className="ob-audit-timeline__hash"
    >
      {beforeShort} → {afterShort}
    </span>
  )
}
