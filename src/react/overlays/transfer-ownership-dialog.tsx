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
import { Input } from '../primitives/input'
import { Select } from '../primitives/select'
import type { OrganisationMember } from './types'
import { errorMessage } from './utils'

export interface TransferOwnershipDialogProps {
  organisationName: string
  members: readonly OrganisationMember[]
  selfId: string
  loading?: boolean
  loadError?: string | null
  onRetry?: () => void
  onClose: () => void
  onTransfer: (input: { userId: string }) => Promise<void> | void
}

export function TransferOwnershipDialog({
  organisationName,
  members,
  selfId,
  loading = false,
  loadError,
  onRetry,
  onClose,
  onTransfer,
}: TransferOwnershipDialogProps) {
  const [targetId, setTargetId] = useState('')
  const [typedName, setTypedName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const candidates = members.filter(
    (member) => member.id !== selfId && member.role !== 'owner',
  )
  const ready =
    !loading &&
    !loadError &&
    targetId.length > 0 &&
    typedName.trim() === organisationName

  async function confirm() {
    if (!ready || pending) return
    setError(null)
    setPending(true)
    try {
      await onTransfer({ userId: targetId })
      onClose()
    } catch (cause) {
      setError(errorMessage(cause, 'Could not transfer ownership.'))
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
        <DialogTitle>Transfer ownership</DialogTitle>
        <DialogDescription>
          The new owner becomes responsible for {organisationName}. You become
          an admin.
        </DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
        ) : null}
        {loading ? <p className="ob-overlay-hint">Loading members…</p> : null}
        {loadError ? (
          <>
            <p role="alert" className="ob-overlay-error">
              {loadError}
            </p>
            {onRetry ? <Button onClick={onRetry}>Retry</Button> : null}
          </>
        ) : null}
        {!loading && !loadError && candidates.length === 0 ? (
          <p className="ob-overlay-hint">
            No other active members can take ownership.
          </p>
        ) : null}
        <div className="ob-overlay-stack">
          <Select
            label="New owner"
            value={targetId}
            disabled={pending}
            options={[
              { value: '', label: 'Choose a member' },
              ...candidates.map((member) => ({
                value: member.id,
                label: `${member.name} · ${member.email}`,
              })),
            ]}
            onValueChange={(value) => setTargetId(value ?? '')}
          />
          <Input
            label={`Type ${organisationName} to confirm`}
            type="text"
            autoComplete="off"
            value={typedName}
            disabled={pending}
            onChange={(event) => setTypedName(event.target.value)}
          />
        </div>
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
            Transfer ownership
          </Button>
        </div>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
