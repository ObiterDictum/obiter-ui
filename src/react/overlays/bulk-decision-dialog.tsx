import { useRef } from 'react'
import { formatShortcut } from '../shell/shell-shortcuts'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../primitives/dialog'

export interface BulkDecisionDialogProps {
  open: boolean
  accepting: boolean
  count: number
  undecidableCount?: number
  versionNumber?: number
  pending?: boolean
  unavailable?: string | null
  onCancel: () => void
  onConfirm: () => void
  isMac?: boolean
}

export function BulkDecisionDialog({
  open,
  accepting,
  count,
  undecidableCount = 0,
  versionNumber,
  pending = false,
  unavailable,
  onCancel,
  onConfirm,
  isMac,
}: BulkDecisionDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const noun = count === 1 ? 'change' : 'changes'
  const supportedOnly = undecidableCount > 0
  const undecidable = supportedOnly
    ? ` ${undecidableCount} ${
        undecidableCount === 1 ? 'change' : 'changes'
      } cannot be decided here and will stay listed and unchanged.`
    : ''
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel()
      }}
    >
      <DialogContent size="sm" initialFocus={cancelRef}>
        <DialogTitle>
          {accepting ? 'Accept' : 'Reject'} all
          {supportedOnly ? ' supported' : ''} changes?
        </DialogTitle>
        <DialogDescription>
          {count} {noun} will be {accepting ? 'accepted' : 'rejected'}.
          {undecidable} This saves version {(versionNumber ?? 1) + 1} straight
          away and cannot be undone with{' '}
          {formatShortcut(['primary', 'Z'], isMac)}. The previous version can be
          restored from History.
        </DialogDescription>
        <DialogFooter>
          <Button ref={cancelRef} variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant={accepting ? 'primary' : 'danger'}
            size="sm"
            disabled={pending || Boolean(unavailable)}
            title={unavailable ?? undefined}
            loading={pending}
            onClick={onConfirm}
          >
            {accepting ? 'Accept all' : 'Reject all'}
          </Button>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
