import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../../primitives/dialog'
import { Input } from '../../primitives/input'
import { SignedInDevices } from './settings-sessions'
import {
  ErrorNotice,
  ReadOnlyField,
  SavedNotice,
  SectionHeading,
} from './settings-fields'
import type { SettingsSession, SettingsUser } from './types'

export const USER_NAME_MAX_LENGTH = 120

export interface AccountSectionProps {
  user: SettingsUser
  active?: boolean
  sessions?: readonly SettingsSession[]
  currentSessionId?: string
  sessionsLoading?: boolean
  sessionsError?: string | null
  onSaveProfile?: (name: string) => void | Promise<void>
  onChangeEmail?: (email: string, password: string) => void | Promise<void>
  onDeleteAccount?: (password: string) => void | Promise<void>
  onRevokeSession?: (token: string) => void | Promise<void>
  onRevokeOthers?: () => void | Promise<void>
}

export function AccountSection({
  user,
  active = true,
  sessions,
  currentSessionId,
  sessionsLoading,
  sessionsError,
  onSaveProfile,
  onChangeEmail,
  onDeleteAccount,
  onRevokeSession,
  onRevokeOthers,
}: AccountSectionProps) {
  const [name, setName] = useState(user.name)
  const [savedName, setSavedName] = useState(user.name)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [changingEmail, setChangingEmail] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const dirty = name !== savedName
  const trimmed = name.trim()

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaved(false)
    if (trimmed.length === 0) {
      setError('Name is required.')
      return
    }
    setSubmitting(true)
    try {
      await onSaveProfile?.(trimmed)
      setName(trimmed)
      setSavedName(trimmed)
      setSaved(true)
    } catch {
      setError('Could not save your name. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      hidden={!active}
      aria-label="Account"
      className="ob-settings-section"
    >
      <div className="ob-settings-block">
        <SectionHeading
          id="settings-profile-heading"
          level="h2"
          title="Profile"
          description="Your name is shown on comments, tracked changes and every matter you share."
        />
        <form className="ob-settings-form" onSubmit={handleSave} noValidate>
          <Input
            label="Name"
            type="text"
            autoComplete="name"
            required
            maxLength={USER_NAME_MAX_LENGTH}
            value={name}
            helperText="Use the name your colleagues know you by."
            error={error ?? undefined}
            className="ob-settings-input--large"
            onChange={(event) => {
              setName(event.target.value)
              setSaved(false)
              setError(null)
            }}
          />
          <div className="ob-settings-actions">
            <Button
              type="submit"
              loading={submitting}
              disabled={!dirty || submitting}
            >
              Save changes
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={!dirty || submitting}
              onClick={() => {
                setName(savedName)
                setError(null)
                setSaved(false)
              }}
            >
              Reset
            </Button>
            <SavedNotice message="Saved" show={saved} />
          </div>
        </form>
      </div>

      <div className="ob-settings-block ob-settings-divider">
        <SectionHeading
          id="settings-email-heading"
          level="h2"
          title="Sign-in email"
          description="The address used for sign-in, invitations and Verify notifications."
        />
        <dl className="ob-settings-dl">
          <ReadOnlyField
            label="Email"
            value={user.email}
            helper="The new address must be on your current email domain or a domain verified for your organisation."
          />
        </dl>
        <div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setChangingEmail(true)}
          >
            Change email
          </Button>
        </div>
      </div>

      <SignedInDevices
        sessions={sessions}
        currentSessionId={currentSessionId}
        loading={sessionsLoading}
        error={sessionsError}
        onRevoke={onRevokeSession}
        onRevokeOthers={onRevokeOthers}
      />

      <div className="ob-settings-block ob-settings-divider">
        <SectionHeading
          id="settings-delete-heading"
          level="h2"
          title="Delete account"
          description="Permanently remove your access to Obiter. Matters and audit history are retained."
        />
        <div>
          <Button
            type="button"
            variant="danger"
            onClick={() => setDeleting(true)}
          >
            Delete account
          </Button>
        </div>
      </div>

      {changingEmail ? (
        <ChangeEmailDialog
          onClose={() => setChangingEmail(false)}
          onChangeEmail={onChangeEmail}
        />
      ) : null}
      {deleting ? (
        <DeleteAccountDialog
          user={user}
          onClose={() => setDeleting(false)}
          onDeleteAccount={onDeleteAccount}
        />
      ) : null}
    </section>
  )
}

export function ChangeEmailDialog({
  onClose,
  onChangeEmail,
}: {
  onClose: () => void
  onChangeEmail?: (email: string, password: string) => void | Promise<void>
}) {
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
      await onChangeEmail?.(newEmail.trim(), password)
      setPendingEmail(newEmail.trim())
    } catch {
      setError('Could not change your email.')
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
        {error ? <ErrorNotice message={error} /> : null}
        {pendingEmail ? null : (
          <form
            className="ob-settings-dialog-form"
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
        <DialogFooter>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function DeleteAccountDialog({
  user,
  onClose,
  onDeleteAccount,
}: {
  user: SettingsUser
  onClose: () => void
  onDeleteAccount?: (password: string) => void | Promise<void>
}) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const confirmed = confirmation.trim() === user.email

  async function confirm() {
    if (submitting || !confirmed) return
    setError(null)
    setSubmitting(true)
    try {
      await onDeleteAccount?.(password)
      onClose()
    } catch {
      setError('Could not delete your account.')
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
          audit history are retained. Type {user.email} and enter your password
          to confirm.
        </DialogDescription>
        {error ? <ErrorNotice message={error} /> : null}
        <form
          className="ob-settings-dialog-form"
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
            label={`Type ${user.email} to confirm`}
            type="text"
            autoComplete="off"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </form>
        <DialogFooter>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
