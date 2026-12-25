import { useState } from 'react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { errorMessage } from './utils'

export interface DeleteDocumentDialogProps {
  documentName?: string
  onClose: () => void
  onDelete: () => Promise<void> | void
  onDeleted?: () => void
}

export function DeleteDocumentDialog({
  documentName,
  onClose,
  onDelete,
  onDeleted,
}: DeleteDocumentDialogProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    if (pending) return
    setPending(true)
    setError(null)
    try {
      await onDelete()
      onDeleted?.()
      onClose()
    } catch (cause) {
      setError(
        errorMessage(cause, 'The document could not be deleted. Try again.'),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (next || pending) return
        setError(null)
        onClose()
      }}
    >
      <DialogContent size="md">
        <DialogTitle>Delete document</DialogTitle>
        <DialogDescription>
          {documentName
            ? `Deleting ${documentName} also removes its redaction runs.`
            : 'Deleting this document also removes its redaction runs.'}{' '}
          Removals are soft — rows persist for audit and can be restored by an
          operator.
        </DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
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
            loading={pending}
            onClick={() => void confirm()}
          >
            Delete document
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
