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
import { MenuItem } from '../primitives/menu'
import { Select } from '../primitives/select'
import type { OrganisationMember } from './types'
import { errorMessage } from './utils'

export interface MatterTransferDialogProps {
  matterName: string
  members: readonly OrganisationMember[]
  excludedUserId?: string
  loading?: boolean
  loadError?: string | null
  onRetry?: () => void
  onClose: () => void
  onTransfer: (input: { newOwnerUserId: string }) => Promise<void> | void
}

export interface MatterTransferControlsProps extends Omit<
  MatterTransferDialogProps,
  'onClose'
> {
  canTransfer: boolean
  as?: 'button' | 'menu-item'
  triggerLabel?: string
  onOpenChange?: (open: boolean) => void
}

export function MatterTransferControls({
  canTransfer,
  as = 'button',
  triggerLabel = 'Transfer ownership',
  onTransfer,
  onOpenChange,
  ...dialogProps
}: MatterTransferControlsProps) {
  const [open, setOpen] = useState(false)
  if (!canTransfer) return null
  const show = () => {
    setOpen(true)
    onOpenChange?.(true)
  }
  const close = () => {
    setOpen(false)
    onOpenChange?.(false)
  }
  return (
    <>
      {as === 'menu-item' ? (
        <MenuItem onClick={show}>{triggerLabel}</MenuItem>
      ) : (
        <Button variant="ghost" onClick={show}>
          {triggerLabel}
        </Button>
      )}
      {open ? (
        <MatterTransferDialog
          {...dialogProps}
          onTransfer={onTransfer}
          onClose={close}
        />
      ) : null}
    </>
  )
}

export function MatterTransferDialog({
  matterName,
  members,
  excludedUserId,
  loading = false,
  loadError,
  onRetry,
  onClose,
  onTransfer,
}: MatterTransferDialogProps) {
  const [newOwner, setNewOwner] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const candidates = members.filter((member) => member.id !== excludedUserId)
  const ready =
    !loading &&
    !loadError &&
    candidates.some((member) => member.id === newOwner)

  async function confirm() {
    if (!ready || !newOwner || pending) return
    setPending(true)
    setError(null)
    try {
      await onTransfer({ newOwnerUserId: newOwner })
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
          Choose an active colleague to take ownership of {matterName}. You will
          not retain access unless you have a separate grant. Other colleagues’
          shares and history are kept.
        </DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
        ) : null}
        {loading ? (
          <p className="ob-overlay-hint">Loading active members…</p>
        ) : null}
        {loadError ? (
          <>
            <p role="alert" className="ob-overlay-error">
              {loadError}
            </p>
            {onRetry ? <Button onClick={onRetry}>Retry</Button> : null}
          </>
        ) : null}
        <Select
          label="New owner"
          placeholder="Choose a colleague"
          value={newOwner ?? ''}
          disabled={pending}
          options={candidates.map((member) => ({
            value: member.id,
            label: `${member.name} · ${member.email}`,
          }))}
          onValueChange={setNewOwner}
        />
        <div className="ob-overlay-actions">
          <DialogClose
            render={
              <Button variant="ghost" disabled={pending}>
                Cancel
              </Button>
            }
          />
          <Button
            disabled={!ready || pending}
            loading={pending}
            onClick={() => void confirm()}
          >
            Confirm transfer
          </Button>
        </div>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
