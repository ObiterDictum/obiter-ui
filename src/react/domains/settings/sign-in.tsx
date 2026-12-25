import { useState, type FormEvent } from 'react'
import { CheckCircle } from '../../icons'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { SegmentedControl } from '../../primitives/segmented-control'
import { AuthFoot, AuthForm, AuthHeading, AuthLayout } from './auth-layout'
import { SignInTwoFactorStep } from './sign-in-two-factor'

type Mode = 'password' | 'magic-link'

const MODES = [
  { value: 'password' as const, label: 'Password' },
  { value: 'magic-link' as const, label: 'Email link' },
]

export interface ResendVerificationControlProps {
  email: string
  callbackURL?: string
  onResend?: (
    email: string,
    callbackURL?: string,
  ) =>
    | Promise<{ ok: boolean; message?: string }>
    | { ok: boolean; message?: string }
}

export function ResendVerificationControl({
  email,
  callbackURL,
  onResend,
}: ResendVerificationControlProps) {
  const [status, setStatus] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function handleResend() {
    setSending(true)
    setStatus(null)
    try {
      const result = callbackURL
        ? await onResend?.(email, callbackURL)
        : await onResend?.(email)
      setStatus(
        result?.message ??
          (result?.ok
            ? 'Check your email for a verification link.'
            : 'Could not send a verification email.'),
      )
    } catch {
      setStatus('Could not send a verification email.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="ob-auth__resend">
      <Button
        type="button"
        variant="secondary"
        loading={sending}
        onClick={() => void handleResend()}
        className="ob-auth__submit"
      >
        Resend verification email
      </Button>
      {status ? <p className="ob-settings-muted">{status}</p> : null}
    </div>
  )
}

export interface SignInRouteViewProps {
  embedded?: boolean
  platform?: 'web' | 'desktop'
  initialMode?: Mode
  initialNotice?: string | null
  initialEmail?: string
  initialError?: string | null
  unverified?: boolean
  inviteToken?: string
  onPasswordSignIn?: (input: {
    email: string
    password: string
  }) =>
    | Promise<{ ok: boolean; message?: string; twoFactor?: boolean }>
    | { ok: boolean; message?: string; twoFactor?: boolean }
  onMagicLink?: (input: {
    email: string
    inviteToken?: string
  }) =>
    | Promise<{ ok: boolean; message?: string }>
    | { ok: boolean; message?: string }
  onVerifyTwoFactor?: (input: {
    code: string
    backupCode: boolean
    trustDevice: boolean
  }) =>
    | Promise<{ ok: boolean; message?: string }>
    | { ok: boolean; message?: string }
  onResendVerification?: ResendVerificationControlProps['onResend']
  onForgotPassword?: () => void
  onRequestAccess?: () => void
}

export function SignInRouteView({
  embedded = false,
  platform = 'web',
  initialMode = 'password',
  initialNotice = null,
  initialEmail = '',
  initialError = null,
  unverified: initialUnverified = false,
  inviteToken,
  onPasswordSignIn,
  onMagicLink,
  onVerifyTwoFactor,
  onResendVerification,
  onForgotPassword,
  onRequestAccess,
}: SignInRouteViewProps) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(initialError)
  const [notice, setNotice] = useState<string | null>(initialNotice)
  const [submitting, setSubmitting] = useState(false)
  const [unverified, setUnverified] = useState(initialUnverified)
  const [twoFactorChallenge, setTwoFactorChallenge] = useState(false)

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
    setNotice(null)
    setUnverified(false)
  }

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setUnverified(false)
    setSubmitting(true)
    try {
      const result = await onPasswordSignIn?.({ email, password })
      if (!result) return
      if (!result.ok) {
        setError(result.message ?? 'Sign-in failed.')
        if (result.twoFactor) {
          setError(null)
          setTwoFactorChallenge(true)
        }
        return
      }
      if (result.twoFactor) {
        setTwoFactorChallenge(true)
      }
    } catch {
      setError('Sign-in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      const result = await onMagicLink?.({ email, inviteToken })
      if (!result) return
      if (!result.ok) {
        setError(result.message ?? 'Could not send magic link.')
        return
      }
      setNotice(result.message ?? 'Check your email for a sign-in link.')
    } catch {
      setError('Could not send magic link.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = mode === 'password' ? handlePassword : handleMagicLink

  if (twoFactorChallenge) {
    return (
      <AuthLayout
        embedded={embedded}
        footnote="Need help? Contact your firm administrator."
      >
        <AuthHeading
          title="Two-factor authentication"
          description="Your password was accepted. Confirm it is you with your second factor."
        />
        <div className="ob-auth__card--stack">
          <SignInTwoFactorStep
            onVerify={async (input) => {
              const result = await onVerifyTwoFactor?.(input)
              return result ?? { ok: false, message: 'Could not verify.' }
            }}
            onRestart={() => {
              setTwoFactorChallenge(false)
              setPassword('')
            }}
          />
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      embedded={embedded}
      footnote="Need help? Contact your firm administrator."
    >
      <AuthHeading
        title="Sign in"
        description="Continue to your firm's Obiter workspace."
      />

      {notice ? (
        <p role="status" className="ob-auth__notice">
          <CheckCircle
            size={16}
            aria-hidden
            className="ob-settings-success-icon"
          />
          {notice}
        </p>
      ) : null}

      <AuthForm onSubmit={handleSubmit}>
        <div className="ob-auth__center">
          <SegmentedControl
            label="Sign-in method"
            value={mode}
            options={MODES}
            onValueChange={switchMode}
          />
        </div>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          className="ob-settings-input--large"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={mode === 'magic-link' ? (error ?? undefined) : undefined}
        />

        {mode === 'password' ? (
          <div className="ob-auth__password-field">
            <div className="ob-auth__password-head">
              <label
                htmlFor="sign-in-password"
                className="ob-settings-field__label"
              >
                Password
              </label>
              <a
                href="#settings-forgot-password"
                className="ob-auth__link"
                onClick={
                  onForgotPassword
                    ? (event) => {
                        event.preventDefault()
                        onForgotPassword()
                      }
                    : undefined
                }
              >
                Forgot password?
              </a>
            </div>
            <Input
              id="sign-in-password"
              type="password"
              autoComplete="current-password"
              required
              className="ob-settings-input--large"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={error ?? undefined}
            />
          </div>
        ) : null}

        {unverified ? (
          <ResendVerificationControl
            email={email}
            onResend={onResendVerification}
          />
        ) : null}

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          className="ob-auth__submit"
        >
          {mode === 'password' ? 'Sign in' : 'Send sign-in link'}
        </Button>
      </AuthForm>

      {platform === 'web' ? (
        <AuthFoot>
          Need access?{' '}
          <a
            href="#settings-request-access"
            className="ob-auth__link ob-auth__link--strong"
            onClick={
              onRequestAccess
                ? (event) => {
                    event.preventDefault()
                    onRequestAccess()
                  }
                : undefined
            }
          >
            Request access
          </a>
        </AuthFoot>
      ) : null}
    </AuthLayout>
  )
}
