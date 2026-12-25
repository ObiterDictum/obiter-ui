import { useState } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { Skeleton } from '../../primitives/skeleton'
import { formatDateTime } from './format'
import { ErrorNotice, SavedNotice, SectionHeading } from './settings-fields'
import type { DepartedMember } from './types'

export interface DepartedMembersSectionProps {
  members?: readonly DepartedMember[]
  loading?: boolean
  error?: string | null
  notAvailable?: boolean
  onRestore?: (archiveId: string) => void | Promise<void>
}

export function DepartedMembersSection({
  members = [],
  loading = false,
  error = null,
  notAvailable = false,
  onRestore,
}: DepartedMembersSectionProps) {
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [restoredMessage, setRestoredMessage] = useState<string | null>(null)

  async function restore(archiveId: string) {
    setRestoringId(archiveId)
    setActionError(null)
    setRestoredMessage(null)
    try {
      await onRestore?.(archiveId)
      setRestoredMessage('Archived item restored to your account.')
    } catch {
      setActionError('Could not restore archived item.')
    } finally {
      setRestoringId(null)
    }
  }

  return (
    <div className="ob-settings-block ob-settings-divider">
      <SectionHeading
        id="settings-departed-members-heading"
        level="h2"
        title="Departed members & 30-day archive"
        description="Private unshared work from departed members is retained for 30 days for owner-only recovery before permanent purge."
      />

      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      <SavedNotice
        message={restoredMessage ?? ''}
        show={restoredMessage !== null}
      />

      {loading ? (
        <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
      ) : notAvailable ? (
        <EmptyState
          title="Departed member archive is not available yet"
          body="30-day private archive recovery is not enabled on this server yet."
        />
      ) : members.length === 0 ? (
        <EmptyState
          title="No departed members"
          body="When a member departs your organisation, their shared work transfers to a successor and private unshared items appear here for 30 days."
        />
      ) : (
        <ul className="ob-settings-card-list">
          {members.map((departure) => (
            <li key={departure.id} className="ob-settings-card">
              <div className="ob-settings-spread">
                <div className="ob-settings-inline">
                  <span className="ob-settings-card-title">
                    {departure.nameSnapshot}
                  </span>
                  <span className="ob-settings-caption">
                    {departure.emailSnapshot}
                  </span>
                </div>
                <span className="ob-settings-caption">
                  Departed {formatDateTime(departure.departedAt)} · Archive
                  expires {formatDateTime(departure.archiveExpiresAt)}
                </span>
              </div>

              <p className="ob-settings-caption">
                {departure.transferredSharedCount} shared{' '}
                {departure.transferredSharedCount === 1 ? 'item' : 'items'}{' '}
                transferred · {departure.archivedPrivateCount} private{' '}
                {departure.archivedPrivateCount === 1 ? 'item' : 'items'}{' '}
                archived
              </p>

              {departure.archivedItems.length > 0 ? (
                <ul className="ob-settings-list ob-settings-list--inset">
                  {departure.archivedItems.map((archive) => {
                    const isRestored =
                      archive.status === 'restored' ||
                      archive.restoredAt !== null
                    const isExpired =
                      archive.status === 'expired' ||
                      (!isRestored &&
                        new Date(archive.expiresAt).getTime() <= Date.now())
                    return (
                      <li key={archive.id} className="ob-settings-list__item">
                        <div className="ob-settings-inline">
                          <Badge tone="neutral">{archive.entityType}</Badge>
                          <span className="ob-settings-cell-main">
                            {archive.itemLabel}
                          </span>
                          {isRestored ? (
                            <Badge tone="success">Restored</Badge>
                          ) : isExpired ? (
                            <Badge tone="warning">Expired</Badge>
                          ) : (
                            <Badge tone="info">Recoverable</Badge>
                          )}
                        </div>
                        {!isRestored && !isExpired ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            loading={restoringId === archive.id}
                            onClick={() => void restore(archive.id)}
                          >
                            Restore
                          </Button>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
