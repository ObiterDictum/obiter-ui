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

export interface ChangeEmailInput {
  newEmail: string
  password: string
}

export interface ChangeEmailResult {
  ok: boolean
  message?: string
}

export interface ChangeEmailDialogProps {
  onClose: () => void
  onSubmit?: (
    input: ChangeEmailInput,
  ) => Promise<ChangeEmailResult | void> | ChangeEmailResult | void
}

export function ChangeEmailDialog({
  onClose,
  onSubmit,
}: ChangeEmailDialogProps) {
  const [newEmail, setNewEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function confirm() {
    if (submitting) return
    setError(null)
    setSubmitting(true)
    try {
      const result = await onSubmit?.({
        newEmail: newEmail.trim(),
        password,
      })
      if (result && !result.ok) {
        setError(result.message ?? 'Could not change your email.')
        return
      }
      setPendingEmail(newEmail.trim())
    } catch (cause) {
      setError(errorMessage(cause, 'Could not change your email.'))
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
        <DialogTitle>Change sign-in email</DialogTitle>
        <DialogDescription>
          {pendingEmail
            ? `Check ${pendingEmail} to confirm. Your current email keeps working until you do.`
            : 'The new address must be on your current email domain or a domain verified for your organisation. We send a confirmation link to the new address.'}
        </DialogDescription>
        {error ? (
          <p role="alert" className="ob-overlay-error">
            {error}
          </p>
        ) : null}
        {pendingEmail ? null : (
          <form
            className="ob-overlay-form"
            onSubmit={(event) => {
              event.preventDefault()
              void confirm()
            }}
            noValidate
          >
            <Input
              label="New email"
              type="email"
              autoComplete="email"
              required
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
            />
            <Input
              label="Current password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </form>
        )}
        <div className="ob-overlay-actions">
          <DialogClose
            render={
              <Button variant="ghost" disabled={submitting}>
                {pendingEmail ? 'Done' : 'Cancel'}
              </Button>
            }
          />
          {pendingEmail ? null : (
            <Button
              disabled={
                submitting ||
                newEmail.trim().length === 0 ||
                password.length === 0
              }
              loading={submitting}
              onClick={() => void confirm()}
            >
              Send confirmation
            </Button>
          )}
        </div>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
