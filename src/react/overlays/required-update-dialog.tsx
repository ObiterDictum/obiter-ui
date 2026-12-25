import { Button } from '../primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'

export interface RequiredUpdateDialogProps {
  required: boolean
  saving: boolean
  saveFailed: boolean
  onUpdate: () => void
  onClose: () => void
}

export function RequiredUpdateDialog({
  required,
  saving,
  saveFailed,
  onUpdate,
  onClose,
}: RequiredUpdateDialogProps) {
  return (
    <Dialog
      open
      onOpenChange={(open, details) => {
        if (required) details.cancel()
        else if (!open) onClose()
      }}
    >
      <DialogContent size="sm">
        <DialogTitle>
          {required ? 'Update required' : 'Update waiting'}
        </DialogTitle>
        <DialogDescription>
          {required
            ? 'Your organisation requires the latest version of Obiter.'
            : 'A new version of Obiter is ready.'}
        </DialogDescription>
        {saveFailed ? (
          <p role="alert" className="ob-overlay-error">
            The update waits until your work is saved. Your changes could not be
            saved. Try again.
          </p>
        ) : null}
        <div className="ob-overlay-actions">
          <Button disabled={saving} loading={saving} onClick={onUpdate}>
            {saving ? 'Saving your work…' : 'Update now'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
