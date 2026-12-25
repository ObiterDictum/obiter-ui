import { useState } from 'react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '../primitives/dialog'
import { errorMessage } from './utils'

export interface DiscardWorkDialogProps {
  triggerLabel: string
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => Promise<void> | void
}

export function DiscardWorkDialog({
  triggerLabel,
  title,
  body,
  confirmLabel,
  onConfirm,
}: DiscardWorkDialogProps) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    if (pending) return
    setPending(true)
    setError(null)
    try {
      await onConfirm()
      setOpen(false)
    } catch (cause) {
      setError(
        errorMessage(
          cause,
          'The discard did not finish. Your work is still here.',
        ),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setOpen(next)
        if (!next) setError(null)
      }}
    >
      <DialogTrigger
        render={
          <Button variant="secondary" size="sm">
            {triggerLabel}
          </Button>
        }
      />
      <DialogContent size="md">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{body}</DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
        ) : null}
        <DialogFooter>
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
            disabled={pending}
            onClick={() => void confirm()}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
