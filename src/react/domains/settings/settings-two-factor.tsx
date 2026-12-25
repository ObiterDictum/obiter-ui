import { useRef, useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import { formatDate } from './format'
import {
  ErrorNotice,
  PasswordField,
  SavedNotice,
  SectionHeading,
} from './settings-fields'
import { BackupCodesPanel } from './settings-two-factor-backup-codes'
import { TwoFactorEnrolForm } from './settings-two-factor-enrol'

export interface TwoFactorSetup {
  totpURI: string
  secret?: string
  backupCodes?: string[]
}

type Step =
  | { kind: 'off' }
  | { kind: 'enable-password' }
  | { kind: 'enrol'; setup: TwoFactorSetup; qr: string | null }
  | { kind: 'enrol-codes'; codes: string[] }
  | { kind: 'enabled' }
  | { kind: 'regen-password' }
  | { kind: 'regen-codes'; codes: string[] }
  | { kind: 'disable-password' }

export interface TwoFactorSectionProps {
  enabled?: boolean
  enabledAt?: string | null
  setup?: TwoFactorSetup | null
  qr?: string | null
  backupCodes?: readonly string[]
  onEnable?: (password: string) => void | Promise<TwoFactorSetup | void>
  onConfirm?: (code: string) => void | Promise<void>
  onDisable?: (password: string) => void | Promise<void>
  onRegenerate?: (password: string) => void | Promise<readonly string[] | void>
}

export function TwoFactorSection({
  enabled: initialEnabled = false,
  enabledAt,
  setup,
  qr = null,
  backupCodes = [],
  onEnable,
  onConfirm,
  onDisable,
  onRegenerate,
}: TwoFactorSectionProps) {
  const passwordRef = useRef<HTMLInputElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const initialSetup = setup
  const [enabled, setEnabled] = useState(initialEnabled)
  const [step, setStep] = useState<Step>(() =>
    initialEnabled ? { kind: 'enabled' } : { kind: 'off' },
  )
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !password) return
    setError(null)
    setSaved(false)
    setSubmitting(true)
    try {
      if (step.kind === 'enable-password') {
        const nextSetup = (await onEnable?.(password)) ?? initialSetup
        if (!nextSetup) {
          setError('Could not start two-factor setup. Try again.')
          return
        }
        setPassword('')
        setStep({ kind: 'enrol', setup: nextSetup, qr })
        return
      }
      if (step.kind === 'regen-password') {
        const codes = (await onRegenerate?.(password)) ?? backupCodes
        setPassword('')
        setSaved(true)
        setStep({ kind: 'regen-codes', codes: [...(codes ?? backupCodes)] })
        return
      }
      if (step.kind === 'disable-password') {
        await onDisable?.(password)
        setPassword('')
        setEnabled(false)
        setStep({ kind: 'off' })
      }
    } catch {
      setError('Could not complete the request. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleEnrolSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || code.trim().length === 0) return
    setError(null)
    setSubmitting(true)
    try {
      await onConfirm?.(code.trim())
      setCode('')
      setEnabled(true)
      if (step.kind === 'enrol') {
        setStep({
          kind: 'enrol-codes',
          codes: [...(step.setup.backupCodes ?? backupCodes)],
        })
      }
    } catch {
      setError('Could not verify the code. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const passwordStep =
    step.kind === 'enable-password' ||
    step.kind === 'regen-password' ||
    step.kind === 'disable-password'

  return (
    <section
      className="ob-settings-block"
      aria-label="Two-factor authentication"
    >
      <SectionHeading
        id="settings-two-factor-heading"
        level="h2"
        title="Two-factor authentication"
        description="Require a code from your authenticator app, or a backup code, when you sign in."
      />

      {enabled && step.kind === 'enabled' ? (
        <div className="ob-settings-form">
          <p className="ob-settings-item">
            Two-factor authentication is on
            {enabledAt ? `, enabled ${formatDate(enabledAt)}` : ''}.
          </p>
          <div className="ob-settings-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setError(null)
                setSaved(false)
                setStep({ kind: 'regen-password' })
              }}
            >
              Regenerate backup codes
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setError(null)
                setSaved(false)
                setStep({ kind: 'disable-password' })
              }}
            >
              Turn off
            </Button>
          </div>
          <SavedNotice message="Saved" show={saved} />
          {error ? <ErrorNotice message={error} /> : null}
        </div>
      ) : null}

      {step.kind === 'off' ? (
        <div className="ob-settings-form">
          <p className="ob-settings-muted">
            Two-factor authentication is off. Turn it on to require a second
            step at sign-in.
          </p>
          <div>
            <Button
              type="button"
              onClick={() => {
                setError(null)
                setStep({ kind: 'enable-password' })
              }}
            >
              Set up
            </Button>
          </div>
        </div>
      ) : null}

      {passwordStep ? (
        <form
          className="ob-settings-form"
          onSubmit={handlePasswordSubmit}
          noValidate
        >
          <PasswordField
            inputRef={passwordRef}
            label="Confirm your password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
          <div className="ob-settings-actions">
            <Button
              type="submit"
              loading={submitting}
              disabled={!password || submitting}
            >
              {step.kind === 'enable-password'
                ? 'Continue'
                : step.kind === 'regen-password'
                  ? 'Regenerate codes'
                  : 'Turn off two-factor'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setPassword('')
                setError(null)
                setStep(enabled ? { kind: 'enabled' } : { kind: 'off' })
              }}
            >
              Cancel
            </Button>
            <SavedNotice message="Saved" show={saved} />
          </div>
          {error ? <ErrorNotice message={error} /> : null}
        </form>
      ) : null}

      {step.kind === 'enrol' ? (
        <TwoFactorEnrolForm
          setup={step.setup}
          qr={step.qr}
          code={code}
          onCodeChange={setCode}
          onSubmit={handleEnrolSubmit}
          submitting={submitting}
          error={error}
          codeRef={codeRef}
        />
      ) : null}

      {step.kind === 'enrol-codes' || step.kind === 'regen-codes' ? (
        <div className="ob-settings-form">
          <BackupCodesPanel codes={step.codes} />
          <div>
            <Button
              type="button"
              onClick={() => {
                setStep(enabled ? { kind: 'enabled' } : { kind: 'off' })
              }}
            >
              Done
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
