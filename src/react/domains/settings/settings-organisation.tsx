import { useState, type FormEvent } from 'react'
import { ArrowRight } from '../../icons'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { roleLabel } from './format'
import {
  ErrorNotice,
  ReadOnlyField,
  SavedNotice,
  SectionHeading,
} from './settings-fields'
import {
  OrganisationLifecycleAndBreakGlass,
  type BreakGlassSession,
  type OrganisationLifecycleState,
} from './settings-org-lifecycle'
import { OrganisationUpdates } from './settings-updates'
import type { SettingsOrganisation, SettingsUser } from './types'

export const ORGANISATION_NAME_MAX_LENGTH = 120

export interface OrganisationSectionProps {
  user: SettingsUser
  organisation?: SettingsOrganisation | null
  active?: boolean
  requireUpdates?: boolean
  updatesLoading?: boolean
  updatesError?: string | null
  lifecycle?: OrganisationLifecycleState | null
  breakGlassSessions?: readonly BreakGlassSession[]
  lifecycleLoading?: boolean
  lifecycleError?: string | null
  onRename?: (name: string) => void | Promise<void>
  onCreate?: (name: string) => void | Promise<void>
  onRequireUpdatesChange?: (requireUpdates: boolean) => void | Promise<void>
  onTransferOwnership?: () => void
  onLeave?: () => void
  onSoftDelete?: (reason: string) => void | Promise<void>
  onRestore?: () => void | Promise<void>
  onStartBreakGlass?: (input: {
    entityType: 'matter' | 'document'
    entityId: string
    reason: string
  }) => void | Promise<void>
  onEndBreakGlass?: (sessionId: string) => void | Promise<void>
}

export function OrganisationSection({
  user,
  organisation,
  active = true,
  requireUpdates = false,
  updatesLoading = false,
  updatesError = null,
  lifecycle,
  breakGlassSessions,
  lifecycleLoading = false,
  lifecycleError = null,
  onRename,
  onCreate,
  onRequireUpdatesChange,
  onTransferOwnership,
  onLeave,
  onSoftDelete,
  onRestore,
  onStartBreakGlass,
  onEndBreakGlass,
}: OrganisationSectionProps) {
  return (
    <section
      hidden={!active}
      aria-label="Organisation"
      className="ob-settings-section"
    >
      {organisation ? (
        <>
          <div className="ob-settings-block">
            <SectionHeading
              id="settings-organisation-name-heading"
              level="h2"
              title="Name"
              description="Changes here apply to everyone in your organisation."
            />
            {user.role === 'owner' ? (
              <OrganisationNameForm
                organisation={organisation}
                onRename={onRename}
              />
            ) : (
              <div className="ob-settings-form">
                <dl className="ob-settings-dl">
                  <ReadOnlyField
                    label="Organisation name"
                    value={organisation.name}
                  />
                </dl>
                <p className="ob-settings-muted">
                  Only an owner can rename the organisation.
                </p>
              </div>
            )}
          </div>

          <div className="ob-settings-block ob-settings-divider">
            <dl className="ob-settings-dl">
              <ReadOnlyField
                label="Your role"
                value={user.role ? roleLabel(user.role) : 'Member'}
              />
            </dl>
          </div>

          <OrganisationUpdates
            role={user.role}
            requireUpdates={requireUpdates}
            loading={updatesLoading}
            error={updatesError}
            onChange={onRequireUpdatesChange}
          />

          <div className="ob-settings-block ob-settings-divider">
            <SectionHeading
              id="settings-organisation-danger-heading"
              level="h2"
              title="Membership"
              description="Ownership and leaving are permanent changes to who controls this organisation."
            />
            {user.role === 'owner' ? (
              <div className="ob-settings-stack">
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={onTransferOwnership}
                  >
                    Transfer ownership
                  </Button>
                </div>
                <p className="ob-settings-muted">
                  Transfer ownership before you leave. The owner cannot leave
                  the organisation directly.
                </p>
              </div>
            ) : (
              <div>
                <Button type="button" variant="secondary" onClick={onLeave}>
                  Leave organisation
                </Button>
              </div>
            )}
          </div>

          {user.role === 'owner' ? (
            <OrganisationLifecycleAndBreakGlass
              active={active}
              lifecycle={lifecycle}
              breakGlassSessions={breakGlassSessions}
              loading={lifecycleLoading}
              error={lifecycleError}
              onSoftDelete={onSoftDelete}
              onRestore={onRestore}
              onStartBreakGlass={onStartBreakGlass}
              onEndBreakGlass={onEndBreakGlass}
            />
          ) : null}
        </>
      ) : (
        <div className="ob-settings-block">
          <SectionHeading
            id="settings-organisation-create-heading"
            level="h2"
            title="Set up your organisation"
            description="Matters and Redact work without one: you keep a personal workspace until you create one."
          />
          <CreateOrganisationForm onCreate={onCreate} />
        </div>
      )}
    </section>
  )
}

function OrganisationNameForm({
  organisation,
  onRename,
}: {
  organisation: SettingsOrganisation
  onRename?: (name: string) => void | Promise<void>
}) {
  const [name, setName] = useState(organisation.name)
  const [savedName, setSavedName] = useState(organisation.name)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const trimmed = name.trim()
  const dirty = name !== savedName

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaved(false)
    setError(null)
    if (!trimmed) {
      setError('Organisation name is required.')
      return
    }
    setSubmitting(true)
    try {
      await onRename?.(trimmed)
      setName(trimmed)
      setSavedName(trimmed)
      setSaved(true)
    } catch {
      setError('Could not rename the organisation. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="ob-settings-form" onSubmit={handleSubmit} noValidate>
      <Input
        label="Organisation name"
        type="text"
        autoComplete="organization"
        required
        maxLength={ORGANISATION_NAME_MAX_LENGTH}
        value={name}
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
          disabled={!dirty || !trimmed || submitting}
        >
          Save name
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
  )
}

function CreateOrganisationForm({
  onCreate,
}: {
  onCreate?: (name: string) => void | Promise<void>
}) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const trimmed = name.trim()

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (!trimmed) {
      setError('Organisation name is required.')
      return
    }
    setSubmitting(true)
    try {
      await onCreate?.(trimmed)
    } catch {
      setError('Could not create the organisation. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="ob-settings-form" onSubmit={handleCreate} noValidate>
      <Input
        label="Organisation name"
        type="text"
        autoComplete="organization"
        required
        maxLength={ORGANISATION_NAME_MAX_LENGTH}
        value={name}
        className="ob-settings-input--large"
        onChange={(event) => {
          setName(event.target.value)
          setError(null)
        }}
      />
      <div className="ob-settings-actions">
        <Button
          type="submit"
          loading={submitting}
          disabled={!trimmed || submitting}
          iconEnd={<ArrowRight size={16} weight="bold" aria-hidden />}
        >
          Create organisation
        </Button>
      </div>
      {error ? <ErrorNotice message={error} /> : null}
    </form>
  )
}
