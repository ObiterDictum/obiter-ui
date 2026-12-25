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
import { errorMessage } from './utils'

export interface DeleteAccountResult {
  ok: boolean
  message?: string
}

export interface DeleteAccountDialogProps {
  email: string
  onClose: () => void
  onDelete: (
    password: string,
  ) => Promise<DeleteAccountResult | void> | DeleteAccountResult | void
  onDeleted?: () => void
}

export function DeleteAccountDialog({
  email,
  onClose,
  onDelete,
  onDeleted,
}: DeleteAccountDialogProps) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const confirmed = confirmation.trim() === email

  async function confirm() {
    if (submitting || !confirmed) return
    setError(null)
    setSubmitting(true)
    try {
      const result = await onDelete(password)
      if (result && !result.ok) {
        setError(result.message ?? 'Could not delete your account.')
        return
      }
      onDeleted?.()
      onClose()
    } catch (cause) {
      setError(errorMessage(cause, 'Could not delete your account.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onClose()
      }}
    >
      <DialogContent size="md">
        <DialogTitle>Delete account</DialogTitle>
        <DialogDescription>
          This permanently signs you out and removes your access. Matters and
          audit history are retained. Type {email} and enter your password to
          confirm.
        </DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
        ) : null}
        <form
          className="ob-overlay-form"
          onSubmit={(event) => {
            event.preventDefault()
            void confirm()
          }}
          noValidate
        >
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Input
            label={`Type ${email} to confirm`}
            type="text"
            autoComplete="off"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </form>
        <div className="ob-overlay-actions">
          <DialogClose
            render={
              <Button variant="ghost" disabled={submitting}>
                Cancel
              </Button>
            }
          />
          <Button
            variant="danger"
            disabled={submitting || !confirmed || password.length === 0}
            loading={submitting}
            onClick={() => void confirm()}
          >
            Delete account
          </Button>
        </div>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
