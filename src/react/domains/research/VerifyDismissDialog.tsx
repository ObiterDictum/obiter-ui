import { useEffect, useState } from 'react'
import { Button } from '../../primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../../primitives/dialog'
import { Warning } from '../../icons'
import { verificationStateLabel } from './verification-copy'
import type { VerificationFindingView } from './types'

export interface VerifyDismissDialogProps {
  finding: VerificationFindingView
  documentLabel: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onDismiss?: (
    reason: string | null,
  ) => void | boolean | Promise<void | boolean>
  pending?: boolean
  error?: string | null
}

export function VerifyDismissDialog({
  finding,
  documentLabel,
  open,
  onOpenChange,
  onDismiss,
  pending = false,
  error = null,
}: VerifyDismissDialogProps) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  useEffect(() => {
    if (!open) {
      setReason('')
      setFailure(null)
    }
  }, [open])
  const working = pending || busy
  function close() {
    if (working) return
    onOpenChange(false)
    setReason('')
    setFailure(null)
  }
  async function submit() {
    const trimmed = reason.trim()
    setBusy(true)
    setFailure(null)
    try {
      const result = await onDismiss?.(trimmed.length > 0 ? trimmed : null)
      if (result === false) return
      onOpenChange(false)
      setReason('')
    } catch (submitError) {
      setFailure(
        submitError instanceof Error
          ? submitError.message
          : 'The dismissal was not saved.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close()
        else onOpenChange(true)
      }}
    >
      <DialogContent size="md">
        <DialogTitle>Dismiss this finding?</DialogTitle>
        <DialogDescription>
          {documentLabel} · {verificationStateLabel(finding)}
        </DialogDescription>
        <div className="ob-research-dismiss-dialog__body">
          <p className="ob-research-dismiss-dialog__copy">
            The finding stays in the run for everyone in the matter, with the
            result the check recorded. Dismissing records your decision; it does
            not change the document.
          </p>
          <label className="ob-research-dismiss-dialog__field">
            Reason (optional)
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="For example: the paragraph is a direct quotation from the judgment."
              className="ob-research-dismiss-dialog__textarea"
            />
            <span className="ob-research-dismiss-dialog__hint">
              Saved with your name and the time. At most 2,000 characters.
            </span>
          </label>
          {failure || error ? (
            <p className="ob-research-dismiss-dialog__error" role="alert">
              <Warning
                size={14}
                aria-hidden="true"
                className="ob-research-dismiss-dialog__error-icon"
              />
              {failure ?? error}
            </p>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={close} disabled={working}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={working}
            onClick={() => void submit()}
          >
            Dismiss finding
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
