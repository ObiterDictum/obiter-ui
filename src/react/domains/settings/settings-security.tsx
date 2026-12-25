import { useRef, useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import {
  ErrorNotice,
  PasswordField,
  SavedNotice,
  SectionHeading,
} from './settings-fields'
import {
  TwoFactorSection,
  type TwoFactorSectionProps,
} from './settings-two-factor'

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 128

export interface SecuritySectionProps extends TwoFactorSectionProps {
  active?: boolean
  onChangePassword?: (
    currentPassword: string,
    newPassword: string,
  ) => void | Promise<void>
}

export function SecuritySection({
  active = true,
  onChangePassword,
  ...twoFactorProps
}: SecuritySectionProps) {
  const currentRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const complete =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    confirmation.length > 0

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !complete) return
    setError(null)
    setSaved(false)
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      nextRef.current?.focus()
      return
    }
    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      setError(`Password must be at most ${MAX_PASSWORD_LENGTH} characters.`)
      nextRef.current?.focus()
      return
    }
    if (newPassword !== confirmation) {
      setError('The new passwords do not match.')
      confirmRef.current?.focus()
      return
    }
    setSubmitting(true)
    try {
      await onChangePassword?.(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmation('')
      setSaved(true)
    } catch {
      setError('Could not change your password. Try again.')
      currentRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      hidden={!active}
      aria-label="Security"
      className="ob-settings-section"
    >
      <div className="ob-settings-block">
        <SectionHeading
          id="settings-security-heading"
          level="h2"
          title="Password"
          description="Change the password you sign in with. Other devices are signed out."
        />
        <form className="ob-settings-form" onSubmit={handleSubmit} noValidate>
          <PasswordField
            inputRef={currentRef}
            label="Current password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={setCurrentPassword}
          />
          <PasswordField
            inputRef={nextRef}
            label="New password"
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
            helperText={`Use at least ${MIN_PASSWORD_LENGTH} characters, up to ${MAX_PASSWORD_LENGTH}.`}
          />
          <PasswordField
            inputRef={confirmRef}
            label="Confirm new password"
            autoComplete="new-password"
            value={confirmation}
            onChange={setConfirmation}
          />
          <div className="ob-settings-actions">
            <Button
              type="submit"
              loading={submitting}
              disabled={!complete || submitting}
            >
              Change password
            </Button>
            <SavedNotice message="Saved" show={saved} />
          </div>
          {error ? <ErrorNotice message={error} /> : null}
        </form>
      </div>
      <div className="ob-settings-divider">
        <TwoFactorSection {...twoFactorProps} />
      </div>
    </section>
  )
}
