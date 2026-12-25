import type { FormEvent, RefObject } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { ErrorNotice } from './settings-fields'
import type { TwoFactorSetup } from './settings-two-factor'

export function secretFromTotpUri(totpURI: string): string | null {
  try {
    const url = new URL(totpURI)
    return url.searchParams.get('secret')
  } catch {
    return null
  }
}

export function TwoFactorEnrolForm({
  setup,
  qr,
  code,
  onCodeChange,
  onSubmit,
  submitting = false,
  error = null,
  codeRef,
}: {
  setup: TwoFactorSetup
  qr: string | null
  code: string
  onCodeChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  submitting?: boolean
  error?: string | null
  codeRef?: RefObject<HTMLInputElement | null>
}) {
  const secret = setup.secret ?? secretFromTotpUri(setup.totpURI)

  return (
    <form className="ob-settings-form" onSubmit={onSubmit} noValidate>
      {qr ? (
        <img
          src={qr}
          alt="QR code for your authenticator app"
          className="ob-settings-qr"
        />
      ) : null}
      {secret ? (
        <div className="ob-settings-secret">
          <p className="ob-settings-item">
            Cannot scan? Enter this key manually:
          </p>
          <p data-two-factor-secret className="ob-settings-secret__value">
            {secret}
          </p>
        </div>
      ) : null}
      <Input
        ref={codeRef}
        label="Authentication code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        className="ob-settings-input--large"
        value={code}
        onChange={(event) => onCodeChange(event.target.value)}
      />
      <div className="ob-settings-actions">
        <Button
          type="submit"
          loading={submitting}
          disabled={code.trim().length === 0 || submitting}
        >
          Confirm and turn on
        </Button>
      </div>
      {error ? <ErrorNotice message={error} /> : null}
    </form>
  )
}
