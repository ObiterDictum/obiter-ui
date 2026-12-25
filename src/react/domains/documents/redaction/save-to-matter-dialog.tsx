import { useState } from 'react'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../../../primitives/dialog'
import { Button } from '../../../primitives/button'
import { Select } from '../../../primitives/select'
import { FolderOpen, Warning } from '../../../icons'

export interface MatterOption {
  value: string
  label: string
}

export interface SaveToMatterDialogProps {
  matters: readonly MatterOption[]
  onSave: (matterId: string) => void | Promise<void>
  savedVersion?: number | null
  saving?: boolean
  error?: string | null
  disabled?: boolean
  triggerLabel?: string
  onOpenDocument?: () => void
}

export function SaveToMatterDialog({
  matters,
  onSave,
  savedVersion = null,
  saving = false,
  error = null,
  disabled = false,
  triggerLabel = 'Save to matter',
  onOpenDocument,
}: SaveToMatterDialogProps) {
  const [open, setOpen] = useState(false)
  const [matterId, setMatterId] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const saved = savedVersion !== null

  const close = () => {
    setOpen(false)
    setLocalError(null)
    setMatterId('')
  }

  const submit = async () => {
    if (!matterId) return
    setLocalError(null)
    try {
      await onSave(matterId)
    } catch {
      setLocalError('The copy was not saved. Try again.')
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setOpen(true)
        else close()
      }}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen(true)}
        iconStart={<FolderOpen size={14} aria-hidden="true" />}
      >
        {triggerLabel}
      </Button>
      <DialogContent size="md">
        <DialogTitle>Save this copy to a matter</DialogTitle>
        <DialogDescription>
          The redacted copy becomes version 1 of a new document in the matter
          you choose. The source file stays where it is, and saving is recorded
          in the audit log.
        </DialogDescription>
        {saved ? (
          <div className="rd-dialog-stack">
            <p className="rd-saved-note" role="status">
              Saved as version {savedVersion} of a new document in the matter.
            </p>
            <DialogFooter>
              {onOpenDocument ? (
                <Button
                  variant="primary"
                  onClick={onOpenDocument}
                  iconStart={<FolderOpen size={14} aria-hidden="true" />}
                >
                  Open document
                </Button>
              ) : null}
              <Button variant="secondary" onClick={close}>
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="rd-dialog-stack">
            {matters.length === 0 ? (
              <p className="rd-dialog-note">
                You have no matter to save this copy into yet. Create one first.
              </p>
            ) : (
              <Select
                label="Matter"
                placeholder="Choose a matter"
                value={matterId}
                onValueChange={(value) => setMatterId(value ?? '')}
                options={[...matters]}
              />
            )}
            {error || localError ? (
              <p className="rd-dialog-error" role="alert">
                {localError ?? error}
              </p>
            ) : null}
            <DialogFooter>
              <Button variant="ghost" onClick={close}>
                Cancel
              </Button>
              <Button
                variant="primary"
                loading={saving}
                disabled={!matterId || saving}
                onClick={() => void submit()}
              >
                Save to matter
              </Button>
            </DialogFooter>
          </div>
        )}
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}

export function SaveToMatterWarning() {
  return (
    <p className="rd-dialog-note">
      <Warning size={14} aria-hidden="true" /> Saving is recorded in the audit
      log. The disclosure copy is unchanged.
    </p>
  )
}
