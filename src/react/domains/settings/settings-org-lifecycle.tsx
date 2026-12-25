import { useState, type FormEvent } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import { Skeleton } from '../../primitives/skeleton'
import { formatDateTime } from './format'
import { ErrorNotice, SavedNotice, SectionHeading } from './settings-fields'

export interface OrganisationLifecycleState {
  status: 'active' | 'pending_purge'
  deletedAt: string | null
  purgeAfter: string | null
  reason: string | null
}

export interface BreakGlassSession {
  id: string
  entityType: 'matter' | 'document'
  entityId: string
  reason: string
  startedAt: string
  endedAt: string | null
}

const BREAK_GLASS_ENTITY_OPTIONS = [
  { value: 'matter', label: 'Matter' },
  { value: 'document', label: 'Document' },
]

export interface OrganisationLifecycleAndBreakGlassProps {
  active?: boolean
  lifecycle?: OrganisationLifecycleState | null
  breakGlassSessions?: readonly BreakGlassSession[]
  loading?: boolean
  error?: string | null
  notAvailable?: boolean
  onSoftDelete?: (reason: string) => void | Promise<void>
  onRestore?: () => void | Promise<void>
  onStartBreakGlass?: (input: {
    entityType: 'matter' | 'document'
    entityId: string
    reason: string
  }) => void | Promise<void>
  onEndBreakGlass?: (sessionId: string) => void | Promise<void>
}

export function OrganisationLifecycleAndBreakGlass({
  active = true,
  lifecycle,
  breakGlassSessions = [],
  loading = false,
  error = null,
  notAvailable = false,
  onSoftDelete,
  onRestore,
  onStartBreakGlass,
  onEndBreakGlass,
}: OrganisationLifecycleAndBreakGlassProps) {
  return (
    <>
      <OrganisationSoftDeletePanel
        active={active}
        lifecycle={lifecycle}
        loading={loading}
        error={error}
        notAvailable={notAvailable}
        onSoftDelete={onSoftDelete}
        onRestore={onRestore}
      />
      <BreakGlassAccessPanel
        active={active}
        sessions={breakGlassSessions}
        loading={loading}
        error={error}
        notAvailable={notAvailable}
        onStart={onStartBreakGlass}
        onEnd={onEndBreakGlass}
      />
    </>
  )
}

function OrganisationSoftDeletePanel({
  active,
  lifecycle,
  loading,
  error,
  notAvailable,
  onSoftDelete,
  onRestore,
}: {
  active: boolean
  lifecycle?: OrganisationLifecycleState | null
  loading: boolean
  error: string | null
  notAvailable: boolean
  onSoftDelete?: (reason: string) => void | Promise<void>
  onRestore?: () => void | Promise<void>
}) {
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function softDelete() {
    setActionError(null)
    setNotice(null)
    setPending(true)
    try {
      await onSoftDelete?.(reason.trim())
      setReason('')
      setNotice('Organisation scheduled for 30-day soft deletion.')
    } catch {
      setActionError('Could not schedule organisation deletion.')
    } finally {
      setPending(false)
    }
  }

  async function restore() {
    setActionError(null)
    setNotice(null)
    setPending(true)
    try {
      await onRestore?.()
      setNotice('Organisation restored to active status.')
    } catch {
      setActionError('Could not restore organisation.')
    } finally {
      setPending(false)
    }
  }

  if (!active) return null

  return (
    <div className="ob-settings-block ob-settings-divider ob-settings-form">
      <SectionHeading
        id="settings-org-lifecycle-heading"
        level="h2"
        title="Organisation deletion & 30-day recovery"
        description="Soft-deleting an organisation requires two-factor authentication, immediately blocks member access, and retains data for 30 days so an owner can restore it."
      />

      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      <SavedNotice message={notice ?? ''} show={notice !== null} />

      {loading ? (
        <Skeleton className="ob-settings-skeleton" />
      ) : notAvailable ? (
        <EmptyState
          title="Organisation soft-delete is not available yet"
          body="30-day MFA-gated organisation deletion is not enabled on this server yet."
        />
      ) : lifecycle?.status === 'pending_purge' ? (
        <div className="ob-settings-banner">
          <div className="ob-settings-inline">
            <Badge tone="warning">Pending purge</Badge>
            {lifecycle.purgeAfter ? (
              <span className="ob-settings-caption">
                Scheduled purge {formatDateTime(lifecycle.purgeAfter)}
              </span>
            ) : null}
          </div>
          {lifecycle.reason ? (
            <p className="ob-settings-item">Reason: {lifecycle.reason}</p>
          ) : null}
          <div>
            <Button
              type="button"
              variant="secondary"
              loading={pending}
              onClick={() => void restore()}
            >
              Restore organisation
            </Button>
          </div>
        </div>
      ) : (
        <div className="ob-settings-stack">
          <Input
            label="Reason for deletion (optional)"
            type="text"
            placeholder="e.g. Firm merger or closing workspace"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <div>
            <Button
              type="button"
              variant="danger"
              loading={pending}
              onClick={() => void softDelete()}
            >
              Schedule 30-day soft delete
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function BreakGlassAccessPanel({
  sessions,
  loading,
  error,
  notAvailable,
  onStart,
  onEnd,
}: {
  active: boolean
  sessions: readonly BreakGlassSession[]
  loading: boolean
  error: string | null
  notAvailable: boolean
  onStart?: (input: {
    entityType: 'matter' | 'document'
    entityId: string
    reason: string
  }) => void | Promise<void>
  onEnd?: (sessionId: string) => void | Promise<void>
}) {
  const [entityType, setEntityType] = useState<'matter' | 'document'>('matter')
  const [entityId, setEntityId] = useState('')
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [endingId, setEndingId] = useState<string | null>(null)

  async function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActionError(null)
    setNotice(null)
    if (!entityId.trim()) {
      setActionError('Enter the matter or document ID to inspect.')
      return
    }
    if (reason.trim().length < 8) {
      setActionError('Provide an audit reason of at least 8 characters.')
      return
    }
    setPending(true)
    try {
      await onStart?.({
        entityType,
        entityId: entityId.trim(),
        reason: reason.trim(),
      })
      setEntityId('')
      setReason('')
      setNotice('Read-only break-glass session started and logged to audit.')
    } catch {
      setActionError('Could not start break-glass access session.')
    } finally {
      setPending(false)
    }
  }

  async function handleEnd(sessionId: string) {
    setActionError(null)
    setNotice(null)
    setEndingId(sessionId)
    try {
      await onEnd?.(sessionId)
      setNotice('Break-glass session ended and logged to audit.')
    } catch {
      setActionError('Could not end break-glass access session.')
    } finally {
      setEndingId(null)
    }
  }

  return (
    <div className="ob-settings-block ob-settings-divider ob-settings-form">
      <SectionHeading
        id="settings-break-glass-heading"
        level="h2"
        title="Audited break-glass access"
        description="Owners can open an active private organisation item in read-only mode with a mandatory compliance reason. Both opening and ending access are written atomically to the audit ledger."
      />

      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      <SavedNotice message={notice ?? ''} show={notice !== null} />

      {loading ? (
        <Skeleton className="ob-settings-skeleton" />
      ) : notAvailable ? (
        <EmptyState
          title="Break-glass access is not available yet"
          body="Audited owner break-glass access is not enabled on this server yet."
        />
      ) : (
        <>
          <form
            className="ob-settings-panel ob-settings-stack"
            onSubmit={handleStart}
            noValidate
          >
            <div className="ob-settings-row">
              <div className="ob-settings-fieldset-small">
                <Select
                  label="Item type"
                  ariaLabel="Break-glass item type"
                  options={BREAK_GLASS_ENTITY_OPTIONS}
                  value={entityType}
                  onValueChange={(next) => {
                    if (next === 'matter' || next === 'document') {
                      setEntityType(next)
                    }
                  }}
                />
              </div>
              <div className="ob-settings-grow">
                <Input
                  label="Item ID"
                  type="text"
                  placeholder="e.g. mat_123 or doc_456"
                  value={entityId}
                  onChange={(event) => setEntityId(event.target.value)}
                />
              </div>
            </div>
            <Input
              label="Compliance reason"
              type="text"
              placeholder="e.g. Regulatory audit request ref #2026-44"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <div>
              <Button type="submit" variant="secondary" loading={pending}>
                Start read-only break-glass access
              </Button>
            </div>
          </form>

          {sessions.length > 0 ? (
            <ul className="ob-settings-list">
              {sessions.map((session) => {
                const isActive = session.endedAt === null
                return (
                  <li key={session.id} className="ob-settings-list__item">
                    <div className="ob-settings-stack">
                      <div className="ob-settings-inline">
                        <Badge tone="neutral">{session.entityType}</Badge>
                        <code className="ob-settings-mono">
                          {session.entityId}
                        </code>
                        {isActive ? (
                          <Badge tone="warning">Active read-only</Badge>
                        ) : (
                          <Badge tone="neutral">Ended</Badge>
                        )}
                      </div>
                      <p className="ob-settings-caption">
                        {session.reason} · Started{' '}
                        {formatDateTime(session.startedAt)}
                        {session.endedAt
                          ? ` · Ended ${formatDateTime(session.endedAt)}`
                          : ''}
                      </p>
                    </div>
                    {isActive ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        loading={endingId === session.id}
                        onClick={() => void handleEnd(session.id)}
                      >
                        End access
                      </Button>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          ) : null}
        </>
      )}
    </div>
  )
}
