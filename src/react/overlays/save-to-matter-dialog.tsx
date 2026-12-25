import { useState } from 'react'
import { FolderOpen } from '../icons'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { Select } from '../primitives/select'
import { errorMessage } from './utils'

export interface SaveToMatterResult {
  documentId: string
  versionNumber: number
}

export interface SaveToMatterDialogProps {
  matters: readonly { id: string; name: string }[]
  loading?: boolean
  loadError?: string | null
  onSave: (matterId: string) => Promise<SaveToMatterResult> | SaveToMatterResult
  onOpenDocument?: (target: { matterId: string; documentId: string }) => void
  triggerLabel?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function SaveToMatterDialog({
  matters,
  loading = false,
  loadError,
  onSave,
  onOpenDocument,
  triggerLabel = 'Save to matter',
  open: controlledOpen,
  onOpenChange,
}: SaveToMatterDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const [matterId, setMatterId] = useState('')
  const [saved, setSaved] = useState<
    (SaveToMatterResult & { matterId: string }) | null
  >(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const open = controlledOpen ?? uncontrolledOpen
  const setOpen = (next: boolean) => {
    if (onOpenChange) onOpenChange(next)
    else setUncontrolledOpen(next)
    if (!next) {
      setSaved(null)
      setSaveError(null)
      setMatterId('')
    }
  }

  async function save() {
    if (!matterId || saving) return
    setSaving(true)
    setSaveError(null)
    try {
      const result = await onSave(matterId)
      setSaved({ ...result, matterId })
    } catch (cause) {
      setSaveError(errorMessage(cause, 'The copy was not saved.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        iconStart={<FolderOpen size={16} aria-hidden="true" />}
      >
        {triggerLabel}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) setOpen(true)
          else setOpen(false)
        }}
      >
        <DialogContent size="md">
          <DialogTitle>Save this copy to a matter</DialogTitle>
          <DialogDescription>
            The redacted copy becomes version 1 of a new document in the matter
            you choose. The source file stays where it is, and saving is
            recorded in the audit log.
          </DialogDescription>
          {saved ? (
            <div className="ob-overlay-stack">
              <p role="status" className="ob-overlay-status">
                Saved as version {saved.versionNumber} of a new document in the
                matter.
              </p>
              <div className="ob-overlay-actions">
                {onOpenDocument ? (
                  <Button
                    variant="primary"
                    onClick={() => {
                      const target = {
                        matterId: saved.matterId,
                        documentId: saved.documentId,
                      }
                      setOpen(false)
                      onOpenDocument(target)
                    }}
                    iconStart={<FolderOpen size={16} aria-hidden="true" />}
                  >
                    Open document
                  </Button>
                ) : null}
                <DialogClose
                  render={<Button variant="secondary">Done</Button>}
                />
              </div>
            </div>
          ) : (
            <div className="ob-overlay-stack">
              {loading ? (
                <p className="ob-overlay-hint">Loading matters…</p>
              ) : loadError ? (
                <p role="alert" className="ob-overlay-error">
                  Matters are unavailable, so this copy cannot be saved yet.{' '}
                  {loadError}
                </p>
              ) : matters.length === 0 ? (
                <p className="ob-overlay-hint">
                  You have no matter to save this copy into yet. Create one
                  first.
                </p>
              ) : (
                <Select
                  label="Matter"
                  placeholder="Choose a matter"
                  value={matterId}
                  onValueChange={(value) => setMatterId(value ?? '')}
                  options={matters.map((matter) => ({
                    value: matter.id,
                    label: matter.name,
                  }))}
                />
              )}
              {saveError ? (
                <p role="alert" className="ob-overlay-error">
                  The copy was not saved. {saveError}
                </p>
              ) : null}
              <div className="ob-overlay-actions">
                <DialogClose render={<Button variant="ghost">Cancel</Button>} />
                <Button
                  variant="primary"
                  loading={saving}
                  disabled={!matterId || saving}
                  onClick={() => void save()}
                >
                  Save to matter
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
