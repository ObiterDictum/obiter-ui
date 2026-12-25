import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import {
  AuthCard,
  AuthFoot,
  AuthForm,
  AuthHeading,
  AuthLayout,
} from './auth-layout'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from './settings-security'

export interface ResetPasswordRouteViewProps {
  tokenValid?: boolean
  embedded?: boolean
  onResetPassword?: (
    token: string,
    password: string,
  ) =>
    | Promise<{ ok: boolean; message?: string; code?: string }>
    | { ok: boolean; message?: string; code?: string }
  token?: string
  onRequestNew?: () => void
  onBackToSignIn?: () => void
}

export function ResetPasswordRouteView({
  tokenValid = true,
  embedded = false,
  token,
  onResetPassword,
  onRequestNew,
  onBackToSignIn,
}: ResetPasswordRouteViewProps) {
  const [tokenRejected, setTokenRejected] = useState(!tokenValid)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError(null)
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      return
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
      setError(`Password must be at most ${MAX_PASSWORD_LENGTH} characters.`)
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      if (!token) return
      const result = await onResetPassword?.(token, password)
      if (result && !result.ok) {
        if (
          result.code === 'INVALID_TOKEN' ||
          result.code === 'TOKEN_EXPIRED'
        ) {
          setTokenRejected(true)
        } else {
          setError(result.message ?? 'Could not reset your password.')
        }
        return
      }
    } catch {
      setError(
        'Could not reset your password. Check your connection and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const hasToken = token !== undefined && token.trim().length > 0
  const tokenFailed = tokenRejected || !hasToken

  return (
    <AuthLayout
      embedded={embedded}
      footnote="Reset links are single use and expire after 30 minutes."
    >
      {tokenFailed ? (
        <>
          <AuthHeading
            title="This link has expired"
            description="This reset link is invalid or has expired. Request a new one to continue."
          />
          <AuthCard className="ob-auth__card--actions">
            <Button
              size="lg"
              className="ob-auth__submit"
              onClick={onRequestNew}
            >
              Request a new reset link
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="ob-auth__submit"
              onClick={onBackToSignIn}
            >
              Back to sign in
            </Button>
          </AuthCard>
        </>
      ) : (
        <>
          <AuthHeading
            title="Set a new password"
            description="Choose a password for your account."
          />
          <AuthForm onSubmit={handleSubmit}>
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              className="ob-settings-input--large"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              helperText={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              error={error ?? undefined}
            />
            <Input
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              className="ob-settings-input--large"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
            <Button
              type="submit"
              size="lg"
              loading={submitting}
              className="ob-auth__submit"
            >
              Reset password
            </Button>
          </AuthForm>
        </>
      )}
      {tokenFailed ? null : (
        <AuthFoot>
          <a
            href="#settings-sign-in"
            className="ob-auth__link ob-auth__link--strong"
            onClick={
              onBackToSignIn
                ? (event) => {
                    event.preventDefault()
                    onBackToSignIn()
                  }
                : undefined
            }
          >
            Back to sign in
          </a>
        </AuthFoot>
      )}
    </AuthLayout>
  )
}
