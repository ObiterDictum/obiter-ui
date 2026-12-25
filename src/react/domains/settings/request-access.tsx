import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import {
  AuthDone,
  AuthFoot,
  AuthForm,
  AuthHeading,
  AuthLayout,
  PRIVACY_POLICY_URL,
  TERMS_OF_SERVICE_URL,
} from './auth-layout'
import { BotCheck, type BotCheckState } from './bot-check'
import {
  CATEGORY_OPTIONS,
  JURISDICTION_OPTIONS,
  countryFromSelect,
  validateRequestAccess,
  type FieldErrors,
  type RequestAccessForm,
} from './request-access-form'

export interface RequestAccessRouteViewProps {
  embedded?: boolean
  botCheckSiteKey?: string
  botCheckState?: BotCheckState
  onBotCheckRetry?: () => void
  initialSentTo?: string
  onSubmit?: (
    input: RequestAccessForm & { botCheckToken?: string },
  ) => void | Promise<void>
  onSignIn?: () => void
}

export function RequestAccessRouteView({
  embedded = false,
  botCheckSiteKey,
  botCheckState = { status: 'pending' },
  onBotCheckRetry,
  initialSentTo = '',
  onSubmit,
  onSignIn,
}: RequestAccessRouteViewProps) {
  const [form, setForm] = useState<RequestAccessForm>({
    name: '',
    email: '',
    category: '',
    country: '',
    organisationName: '',
    setUpOrganisation: false,
    acceptedTerms: false,
    acceptedPrivacyNotice: false,
    detailsAreTrue: false,
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState(initialSentTo)
  const waitingForBotCheck =
    Boolean(botCheckSiteKey) && botCheckState.status === 'pending'

  function update<Key extends keyof RequestAccessForm>(
    key: Key,
    value: RequestAccessForm[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors({})
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validateRequestAccess(form)
    setErrors(result.errors)
    if (!result.input || waitingForBotCheck) return
    setSubmitting(true)
    try {
      await onSubmit?.({
        ...result.input,
        ...(botCheckSiteKey && botCheckState.status === 'passed'
          ? { botCheckToken: botCheckState.token }
          : {}),
      })
      setSentTo(result.input.email)
    } catch {
      setErrors({ form: 'Could not send your request. Try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  if (sentTo) {
    return (
      <AuthLayout
        embedded={embedded}
        footnote="Need help? Contact your firm administrator."
      >
        <AuthDone title="Check your inbox">
          <p className="ob-auth__copy">
            We have sent a confirmation link to{' '}
            <span className="ob-settings-item">{sentTo}</span>. Open it to
            confirm your access.
          </p>
          <p className="ob-settings-caption">
            Nothing yet? Check your spam folder, then start again with the
            address you use for work or study.
          </p>
          <Button variant="secondary" onClick={() => setSentTo('')}>
            Use a different address
          </Button>
        </AuthDone>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      embedded={embedded}
      footnote="Need help? Contact your firm administrator."
      columnClassName="ob-auth__column--wide"
    >
      <AuthHeading
        title="Request access"
        description="Obiter is available to legal professionals, law students and academic researchers in the UK. Use your work or university email and we will confirm your access, usually straight away."
      />

      <AuthForm onSubmit={handleSubmit}>
        <Input
          label="Name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          className="ob-settings-input--large"
          value={form.name}
          error={errors.name}
          onChange={(event) => update('name', event.target.value)}
        />
        <Input
          label="Work or university email"
          type="email"
          autoComplete="email"
          required
          className="ob-settings-input--large"
          value={form.email}
          error={errors.email}
          onChange={(event) => update('email', event.target.value)}
        />

        <fieldset className="ob-auth__fieldset">
          <legend className="ob-auth__legend">I am a…</legend>
          {CATEGORY_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={
                form.category === option.value
                  ? 'ob-auth__choice is-selected'
                  : 'ob-auth__choice'
              }
            >
              <input
                type="radio"
                name="category"
                value={option.value}
                checked={form.category === option.value}
                onChange={() => update('category', option.value)}
                className="ob-settings-check"
              />
              <span className="ob-settings-stack ob-settings-stack--tight">
                <span className="ob-settings-item">{option.label}</span>
                <span className="ob-settings-caption">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
          {errors.category ? (
            <p role="alert" className="ob-settings-error">
              {errors.category}
            </p>
          ) : null}
        </fieldset>

        <Select
          label="Jurisdiction"
          ariaLabel="Jurisdiction"
          options={JURISDICTION_OPTIONS}
          value={form.country}
          placeholder="Select a jurisdiction"
          invalid={Boolean(errors.country)}
          onValueChange={(next) => update('country', countryFromSelect(next))}
        />
        {errors.country ? (
          <p role="alert" className="ob-settings-error">
            {errors.country}
          </p>
        ) : null}

        <Input
          label="Organisation name"
          type="text"
          autoComplete="organization"
          required
          maxLength={120}
          className="ob-settings-input--large"
          value={form.organisationName}
          error={errors.organisationName}
          helperText="Your firm, chambers, university or department."
          onChange={(event) => update('organisationName', event.target.value)}
        />

        <label className="ob-auth__choice">
          <input
            type="checkbox"
            className="ob-settings-check"
            checked={form.setUpOrganisation}
            onChange={(event) =>
              update('setUpOrganisation', event.target.checked)
            }
          />
          <span className="ob-settings-stack ob-settings-stack--tight">
            <span className="ob-settings-item">
              I am setting up this organisation
            </span>
            <span className="ob-settings-caption">
              You become its admin, and the domain of the email you verify with
              becomes its verified domain.
            </span>
          </span>
        </label>

        <fieldset className="ob-auth__fieldset">
          <legend className="ob-auth__legend">Terms and privacy</legend>
          <label className="ob-auth__check">
            <input
              type="checkbox"
              className="ob-settings-check"
              checked={form.acceptedTerms}
              onChange={(event) =>
                update('acceptedTerms', event.target.checked)
              }
            />
            <span>
              I accept the{' '}
              <a
                href={TERMS_OF_SERVICE_URL}
                target="_blank"
                rel="noreferrer"
                className="ob-auth__link ob-auth__link--strong"
              >
                terms of service
              </a>
              .
            </span>
          </label>
          <label className="ob-auth__check">
            <input
              type="checkbox"
              className="ob-settings-check"
              checked={form.acceptedPrivacyNotice}
              onChange={(event) =>
                update('acceptedPrivacyNotice', event.target.checked)
              }
            />
            <span>
              I have read the{' '}
              <a
                href={PRIVACY_POLICY_URL}
                target="_blank"
                rel="noreferrer"
                className="ob-auth__link ob-auth__link--strong"
              >
                privacy policy
              </a>
              .
            </span>
          </label>
          <label className="ob-auth__check">
            <input
              type="checkbox"
              className="ob-settings-check"
              checked={form.detailsAreTrue}
              onChange={(event) =>
                update('detailsAreTrue', event.target.checked)
              }
            />
            <span>The details I have given are true.</span>
          </label>
          {errors.attestations ? (
            <p role="alert" className="ob-settings-error">
              {errors.attestations}
            </p>
          ) : null}
        </fieldset>

        {botCheckSiteKey ? (
          <BotCheck
            state={botCheckState}
            onRetry={onBotCheckRetry}
            siteKey={botCheckSiteKey}
            action="request-access"
          />
        ) : null}

        {errors.form ? (
          <p role="alert" className="ob-settings-error">
            {errors.form}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          disabled={submitting || waitingForBotCheck}
          className="ob-auth__submit"
        >
          {waitingForBotCheck ? 'Checking your browser…' : 'Request access'}
        </Button>
      </AuthForm>

      <AuthFoot>
        Already have an account?{' '}
        <a
          href="#settings-sign-in"
          className="ob-auth__link ob-auth__link--strong"
          onClick={
            onSignIn
              ? (event) => {
                  event.preventDefault()
                  onSignIn()
                }
              : undefined
          }
        >
          Sign in
        </a>
      </AuthFoot>
    </AuthLayout>
  )
}
