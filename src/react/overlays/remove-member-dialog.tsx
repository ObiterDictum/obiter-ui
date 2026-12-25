import { useState } from 'react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { Select } from '../primitives/select'
import type { OrganisationMember, OwnedMatter } from './types'
import { errorMessage } from './utils'

export interface RemoveMemberDialogProps {
  member: { id: string; name: string }
  members: readonly OrganisationMember[]
  selfId: string
  matters: readonly OwnedMatter[]
  loading?: boolean
  loadError?: string | null
  onRetry?: () => void
  onClose: () => void
  onRemove: (input: {
    userId: string
    transfers: Array<{ matterId: string; newOwnerUserId: string }>
  }) => Promise<void> | void
}

type RemoveError = Error & { uncoveredMatters?: OwnedMatter[] }

export function RemoveMemberDialog({
  member,
  members,
  selfId,
  matters,
  loading = false,
  loadError,
  onRetry,
  onClose,
  onRemove,
}: RemoveMemberDialogProps) {
  const [owners, setOwners] = useState<Record<string, string>>({})
  const [uncovered, setUncovered] = useState<OwnedMatter[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const candidates = members.filter((person) => person.id !== member.id)
  const rows = [
    ...new Map(
      [...matters, ...uncovered].map((matter) => [matter.matterId, matter]),
    ).values(),
  ]
  const ownerOf = (matterId: string) => owners[matterId] ?? selfId
  const ready =
    !loading &&
    !loadError &&
    rows.every((matter) =>
      candidates.some((person) => person.id === ownerOf(matter.matterId)),
    )

  async function confirm() {
    if (!ready || pending) return
    setError(null)
    setPending(true)
    try {
      await onRemove({
        userId: member.id,
        transfers: rows.map((matter) => ({
          matterId: matter.matterId,
          newOwnerUserId: ownerOf(matter.matterId),
        })),
      })
      onClose()
    } catch (cause) {
      const failure = cause as RemoveError
      setError(
        errorMessage(
          cause,
          failure.uncoveredMatters
            ? 'Some matters still need an owner.'
            : 'Could not remove the member.',
        ),
      )
      if (Array.isArray(failure.uncoveredMatters)) {
        setUncovered(failure.uncoveredMatters)
        setOwners((previous) => ({
          ...previous,
          ...Object.fromEntries(
            failure.uncoveredMatters!.map((matter) => [matter.matterId, '']),
          ),
        }))
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <DialogContent size="md">
        <DialogTitle>Remove {member.name}</DialogTitle>
        <DialogDescription>
          Transfer every matter to an active colleague before removing this
          member. They will be signed out of every device and session. Existing
          history and colleagues’ shares are kept.
        </DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
        ) : null}
        {loading ? (
          <p className="ob-overlay-hint">Loading matters and active members…</p>
        ) : null}
        {loadError ? (
          <>
            <p role="alert" className="ob-overlay-error">
              {loadError}
            </p>
            {onRetry ? <Button onClick={onRetry}>Retry</Button> : null}
          </>
        ) : null}
        {uncovered.length > 0 ? (
          <div role="alert" className="ob-overlay-warning">
            <p>These matters still need an owner:</p>
            <ul className="ob-overlay-list">
              {uncovered.map((matter) => (
                <li key={matter.matterId}>{matter.title}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="ob-overlay-scroll">
          {rows.map((matter) => (
            <Select
              key={matter.matterId}
              label={`Owner for ${matter.title}`}
              value={ownerOf(matter.matterId)}
              disabled={pending}
              options={[
                { value: '', label: 'Choose an owner' },
                ...candidates.map((person) => ({
                  value: person.id,
                  label: `${person.name} · ${person.email}`,
                })),
              ]}
              onValueChange={(value) =>
                setOwners((previous) => ({
                  ...previous,
                  [matter.matterId]: value ?? '',
                }))
              }
            />
          ))}
        </div>
        {!loading && !loadError && rows.length === 0 ? (
          <p className="ob-overlay-hint">This member owns no matters.</p>
        ) : null}
        {rows.length > 0 ? (
          <Button
            variant="secondary"
            disabled={
              pending || !candidates.some((person) => person.id === selfId)
            }
            onClick={() =>
              setOwners(
                Object.fromEntries(
                  rows.map((matter) => [matter.matterId, selfId]),
                ),
              )
            }
          >
            Transfer all to me
          </Button>
        ) : null}
        <div className="ob-overlay-actions">
          <DialogClose
            render={
              <Button variant="ghost" disabled={pending}>
                Cancel
              </Button>
            }
          />
          <Button
            variant="danger"
            disabled={!ready || pending}
            loading={pending}
            onClick={() => void confirm()}
          >
            Remove member
          </Button>
        </div>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
