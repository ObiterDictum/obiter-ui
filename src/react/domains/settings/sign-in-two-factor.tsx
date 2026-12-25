import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { Switch } from '../../primitives/switch'
import { AuthForm, AuthHeading, AuthLayout } from './auth-layout'

export interface SignInTwoFactorStepProps {
  onVerify: (input: {
    code: string
    backupCode: boolean
    trustDevice: boolean
  }) =>
    | Promise<{ ok: boolean; message?: string }>
    | { ok: boolean; message?: string }
  onRestart?: () => void
}

export function SignInTwoFactorStep({
  onVerify,
  onRestart,
}: SignInTwoFactorStepProps) {
  const [code, setCode] = useState('')
  const [backupCode, setBackupCode] = useState(false)
  const [trustDevice, setTrustDevice] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const trimmed = code.trim()
  const complete = backupCode ? trimmed.length > 0 : /^\d{6}$/.test(trimmed)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !complete) return
    setError(null)
    setSubmitting(true)
    try {
      const result = await onVerify({ code: trimmed, backupCode, trustDevice })
      if (!result.ok) {
        setError(result.message ?? 'Could not verify your second factor.')
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Could not verify your second factor.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthForm onSubmit={handleSubmit}>
      <p className="ob-settings-muted">
        {backupCode
          ? 'Enter one of your backup codes to finish signing in.'
          : 'Enter the 6-digit code from your authenticator app to finish signing in.'}
      </p>
      <Input
        label={backupCode ? 'Backup code' : 'Authentication code'}
        type="text"
        inputMode={backupCode ? 'text' : 'numeric'}
        autoComplete="one-time-code"
        required
        className="ob-settings-input--large"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        error={error ?? undefined}
      />
      <Switch
        label="Use a backup code"
        checked={backupCode}
        onCheckedChange={(checked) => {
          setBackupCode(checked)
          setCode('')
          setError(null)
        }}
      >
        Use a backup code
      </Switch>
      <Switch
        label="Trust this device for 30 days"
        checked={trustDevice}
        onCheckedChange={setTrustDevice}
      >
        Trust this device for 30 days
      </Switch>
      <Button
        type="submit"
        size="lg"
        loading={submitting}
        disabled={!complete || submitting}
        className="ob-auth__submit"
      >
        Verify and sign in
      </Button>
      <Button
        type="button"
        variant="ghost"
        onClick={onRestart}
        className="ob-auth__submit"
      >
        Start sign-in again
      </Button>
    </AuthForm>
  )
}

export function SignInTwoFactorView({
  embedded = false,
  ...props
}: SignInTwoFactorStepProps & { embedded?: boolean }) {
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
        <SignInTwoFactorStep {...props} />
      </div>
    </AuthLayout>
  )
}
