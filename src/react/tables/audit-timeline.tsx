import { useState } from 'react'
import type { BadgeTone } from '../primitives/badge'
import { Badge } from '../primitives/badge'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { DownloadSimple, ShieldCheck } from '../icons'
import { cn } from '../lib/cn'
import { formatDateTime } from './format'

export type AuditSurface =
  'web' | 'desktop' | 'word_addin' | 'agent' | 'inbox' | 'api' | 'staff'

export type AuditEntityType =
  | 'organisation'
  | 'organisation_module'
  | 'member'
  | 'invite'
  | 'matter'
  | 'document'
  | 'document_version'
  | 'comment'
  | 'redaction_run'
  | 'verification_run'
  | 'agent_session'
  | 'agent_connection'
  | 'email_message'
  | 'auth'
  | 'billing'

export type AuditDiffValue = string | number | boolean | null

export const AUDIT_SURFACE_META = {
  web: { label: 'Web', tone: 'neutral' },
  desktop: { label: 'Desktop', tone: 'info' },
  word_addin: { label: 'Word add-in', tone: 'brand' },
  agent: { label: 'Agent', tone: 'info' },
  inbox: { label: 'Inbox', tone: 'neutral' },
  api: { label: 'API', tone: 'warning' },
  staff: { label: 'Staff', tone: 'warning' },
} satisfies Record<AuditSurface, { label: string; tone: BadgeTone }>

export const AUDIT_ENTITY_TYPE_LABELS = {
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

export interface AuditEventItem {
  id: string
  action: string
  surface: AuditSurface
  entityType: AuditEntityType
  entityId: string
  actorName?: string | null
  actorUserId?: string | null
  createdAt: string
  diffSummary?: Record<string, AuditDiffValue> | null
  beforeSha256?: string | null
  afterSha256?: string | null
  redacted?: boolean
}

export type ExportManifestOutcome =
  | { state: 'signed'; keyId: string; entryCount: number }
  | { state: 'unsigned'; entryCount: number }
  | { state: 'error'; message: string }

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

function isRedactedEvent(event: AuditEventItem): boolean {
  if (event.redacted !== undefined) return event.redacted
  if (isRedactedToken(event.entityId)) return true
  const summary = event.diffSummary
  if (!summary) return false
  if (summary.redacted === true) return true
  for (const key of ['title', 'matterName', 'filename', 'entityTitle']) {
    const value = summary[key]
    if (typeof value === 'string' && isRedactedToken(value)) return true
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

export interface ExportManifestBarProps {
  onExport: () => Promise<ExportManifestOutcome>
  className?: string
}

export function ExportManifestBar({
  onExport,
  className,
}: ExportManifestBarProps) {
  const [loading, setLoading] = useState(false)
  const [outcome, setOutcome] = useState<ExportManifestOutcome | null>(null)

  async function handleExport() {
    if (loading) return
    setLoading(true)
    setOutcome(null)
    try {
      setOutcome(await onExport())
    } catch (cause) {
      setOutcome({
        state: 'error',
        message:
          cause instanceof Error
            ? cause.message
            : 'Could not download the export manifest.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn('ob-tables-export-bar', className)}>
      <div className="ob-tables-export-bar__head">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={loading}
          onClick={() => void handleExport()}
          iconStart={<DownloadSimple size={14} aria-hidden="true" />}
        >
          Export tamper-evident manifest
        </Button>
        {outcome?.state === 'signed' ? (
          <div role="status" className="ob-tables-export-bar__status">
            <Badge tone="success">
              <ShieldCheck size={12} aria-hidden="true" />
              Ed25519 signed · {outcome.keyId}
            </Badge>
            <span className="ob-tables-caption">
              {outcome.entryCount}{' '}
              {outcome.entryCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        ) : null}
        {outcome?.state === 'unsigned' ? (
          <div role="status" className="ob-tables-export-bar__status">
            <Badge tone="warning">
              Unsigned manifest (no Ed25519 signature)
            </Badge>
            <span className="ob-tables-caption">
              {outcome.entryCount}{' '}
              {outcome.entryCount === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        ) : null}
      </div>
      {outcome?.state === 'error' ? (
        <Notice tone="danger">{outcome.message}</Notice>
      ) : null}
    </div>
  )
}

export interface AuditTimelineProps {
  events: readonly AuditEventItem[]
  onExportManifest?: () => Promise<ExportManifestOutcome>
  emptyTitle?: string
  emptyBody?: string
  showActor?: boolean
  compact?: boolean
  label?: string
  className?: string
}

export function AuditTimeline({
  events,
  onExportManifest,
  emptyTitle = 'No activity recorded yet',
  emptyBody = 'Auditable actions will appear here in chronological order.',
  showActor = true,
  compact = false,
  label = 'Audit timeline',
  className,
}: AuditTimelineProps) {
  return (
    <div className={cn('ob-tables-stack', className)}>
      {onExportManifest ? (
        <ExportManifestBar onExport={onExportManifest} />
      ) : null}
      {events.length === 0 ? (
        <EmptyState title={emptyTitle} body={emptyBody} />
      ) : (
        <ol aria-label={label} className="ob-audit-timeline">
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

function AuditEventRow({
  event,
  showActor,
  compact,
}: {
  event: AuditEventItem
  showActor: boolean
  compact: boolean
}) {
  const surface = AUDIT_SURFACE_META[event.surface]
  const entityLabel = AUDIT_ENTITY_TYPE_LABELS[event.entityType]
  const redacted = isRedactedEvent(event)
  const hasHashes = event.beforeSha256 != null || event.afterSha256 != null
  const diffEntries = Object.entries(event.diffSummary ?? {}).filter(
    ([key, value]) => !(key === 'redacted' && value === true),
  )
  const actor = event.actorName ?? event.actorUserId ?? 'System'

  return (
    <li className={cn('ob-audit-event', compact && 'ob-audit-event--compact')}>
      <div className="ob-audit-event__head">
        <div className="ob-audit-event__title">
          <span className="ob-audit-event__action">
            {formatActionLabel(event.action)}
          </span>
          <Badge tone={surface.tone}>{surface.label}</Badge>
          {redacted ? (
            <Badge tone="neutral">Private item (access removed)</Badge>
          ) : null}
        </div>
        <time dateTime={event.createdAt} className="ob-audit-event__time">
          {formatDateTime(event.createdAt)}
        </time>
      </div>
      <div className="ob-audit-event__meta">
        {showActor ? <span>{actor}</span> : null}
        <span>
          {entityLabel}
          {redacted ? null : (
            <>
              {' · '}
              <code className="ob-tables-mono">{event.entityId}</code>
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
        <dl className="ob-audit-event__diff">
          {diffEntries.map(([key, value]) => (
            <div key={key} className="ob-audit-event__diff-row">
              <dt>{formatDiffKey(key)}:</dt>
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
    <span title={fullTitle} className="ob-audit-event__hash">
      <span className="ob-sr">{fullTitle}</span>
      <span aria-hidden="true">
        {beforeShort} → {afterShort}
      </span>
    </span>
  )
}
