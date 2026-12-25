import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import {
  AuthDone,
  AuthFoot,
  AuthForm,
  AuthHeading,
  AuthLayout,
} from './auth-layout'

export interface ForgotPasswordRouteViewProps {
  embedded?: boolean
  onRequestReset?: (
    email: string,
  ) =>
    | Promise<{ ok: boolean; message?: string }>
    | { ok: boolean; message?: string }
  onBackToSignIn?: () => void
}

export function ForgotPasswordRouteView({
  embedded = false,
  onRequestReset,
  onBackToSignIn,
}: ForgotPasswordRouteViewProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const result = await onRequestReset?.(email.trim())
      if (result && !result.ok) {
        setError(result.message ?? 'Could not send a reset link.')
        return
      }
      setSubmitted(true)
    } catch {
      setError(
        'Could not send a reset link. Check your connection and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      embedded={embedded}
      footnote="Changing your password signs out every other device."
    >
      {submitted ? (
        <AuthDone title="Check your email">
          <p className="ob-auth__copy">
            If an account exists for that email, we have sent a link to reset
            your password.
          </p>
          <Button
            variant="secondary"
            className="ob-auth__inline-action"
            onClick={onBackToSignIn}
          >
            Back to sign in
          </Button>
        </AuthDone>
      ) : (
        <>
          <AuthHeading
            title="Reset your password"
            description="Enter your work email. If an account exists, we will send a link to reset the password."
          />
          <AuthForm onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              className="ob-settings-input--large"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={error ?? undefined}
            />
            <Button
              type="submit"
              size="lg"
              loading={submitting}
              className="ob-auth__submit"
            >
              Send reset link
            </Button>
          </AuthForm>
        </>
      )}
      {submitted ? null : (
        <AuthFoot>
          Remembered it?{' '}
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
