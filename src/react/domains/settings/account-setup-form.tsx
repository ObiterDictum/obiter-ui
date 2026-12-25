import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { ErrorNotice } from './settings-fields'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from './settings-security'

function passwordProblem(password: string, confirm: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`
  }
  if (password !== confirm) return 'Passwords do not match.'
  return null
}

export interface AccountSetupFormProps {
  approvedEmail?: string
  inviteMode?: boolean
  onCreate?: (input: {
    name: string
    email: string
    password: string
    pendingOrganisationName?: string
  }) => void | Promise<void>
}

export function AccountSetupForm({
  approvedEmail,
  inviteMode = false,
  onCreate,
}: AccountSetupFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState(approvedEmail ?? '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [choosingWorkspace, setChoosingWorkspace] = useState(false)
  const [organisationName, setOrganisationName] = useState('')

  async function submit(pendingOrganisationName?: string) {
    if (submitting) return
    setError(null)
    setSubmitting(true)
    try {
      if (inviteMode || approvedEmail) {
        await onCreate?.({
          name: name.trim(),
          email: (approvedEmail ?? email).trim(),
          password,
          pendingOrganisationName,
        })
      } else {
        await onCreate?.({
          name: name.trim(),
          email: email.trim(),
          password,
          pendingOrganisationName,
        })
        setSentTo(email.trim())
      }
    } catch {
      setError(
        'Could not create your account. Check your connection and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const problem = passwordProblem(password, confirm)
    setError(problem)
    if (problem) return
    if (!inviteMode && !approvedEmail) {
      setChoosingWorkspace(true)
      return
    }
    await submit()
  }

  if (sentTo) {
    return (
      <div role="status" className="ob-auth__inbox">
        <h2 className="ob-settings-section-title">Check your inbox</h2>
        <p className="ob-auth__copy">
          We have sent a link to {sentTo}. Open it to confirm the address and
          finish setting up your account.
        </p>
      </div>
    )
  }

  if (choosingWorkspace) {
    return (
      <form
        className="ob-auth__form-stack"
        onSubmit={(event) => {
          event.preventDefault()
          if (!organisationName.trim()) {
            setError('Organisation name is required.')
            return
          }
          void submit(organisationName.trim())
        }}
      >
        <div>
          <h2 className="ob-settings-section-title">Create an organisation</h2>
          <p className="ob-auth__copy">
            Name your organisation to set up a team workspace, or continue with
            a personal workspace.
          </p>
        </div>
        <Input
          label="Organisation name"
          autoComplete="organization"
          maxLength={120}
          value={organisationName}
          onChange={(event) => setOrganisationName(event.target.value)}
        />
        {error ? <ErrorNotice message={error} /> : null}
        <Button type="submit" size="lg" loading={submitting}>
          Create organisation
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={() => void submit()}
        >
          Continue as an individual
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={() => {
            setError(null)
            setChoosingWorkspace(false)
          }}
        >
          Back
        </Button>
      </form>
    )
  }

  const emailInput = (
    <Input
      label={inviteMode ? 'Invited email' : 'Email you confirmed'}
      readOnly={Boolean(approvedEmail)}
      type="email"
      autoComplete="email"
      required
      className="ob-settings-input--large"
      value={approvedEmail ?? email}
      onChange={(event) => setEmail(event.target.value)}
    />
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="ob-auth__form-stack">
      {inviteMode ? emailInput : null}
      <Input
        label="Name"
        type="text"
        autoComplete="name"
        required
        maxLength={120}
        className="ob-settings-input--large"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {inviteMode ? null : emailInput}
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={MAX_PASSWORD_LENGTH}
        className="ob-settings-input--large"
        value={password}
        helperText={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Input
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={MAX_PASSWORD_LENGTH}
        className="ob-settings-input--large"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
      />
      {error ? <ErrorNotice message={error} /> : null}
      <Button
        type="submit"
        size="lg"
        loading={submitting}
        className="ob-auth__submit"
      >
        {inviteMode ? 'Create account and join' : 'Continue'}
      </Button>
    </form>
  )
}
