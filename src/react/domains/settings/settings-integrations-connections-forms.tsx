import { useState, type FormEvent } from 'react'
import { ShieldCheck } from '../../icons'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import { Switch } from '../../primitives/switch'
import type {
  ChannelIdentity,
  ChannelPlatform,
  IntegrationConnectionScope,
} from './types'

const PROVIDER_OPTIONS = [
  { value: 'microsoft_365', label: 'Microsoft 365' },
  { value: 'slack', label: 'Slack' },
  { value: 'imap_smtp', label: 'IMAP / SMTP' },
  { value: 'custom_mcp', label: 'Custom MCP' },
]

const PROVIDER_LABELS = {
  microsoft_365: 'Microsoft 365',
  slack: 'Slack',
  imap_smtp: 'IMAP / SMTP',
  custom_mcp: 'Custom MCP',
} as const

export const PLATFORM_LABELS = {
  slack: 'Slack',
  teams: 'Microsoft Teams',
  discord: 'Discord',
} as const satisfies Record<ChannelPlatform, string>

const PLATFORM_OPTIONS = [
  { value: 'slack', label: 'Slack' },
  { value: 'teams', label: 'Microsoft Teams' },
  { value: 'discord', label: 'Discord' },
]

export function providerLabel(provider: string): string {
  switch (provider) {
    case 'microsoft_365':
      return PROVIDER_LABELS.microsoft_365
    case 'slack':
      return PROVIDER_LABELS.slack
    case 'imap_smtp':
      return PROVIDER_LABELS.imap_smtp
    case 'custom_mcp':
      return PROVIDER_LABELS.custom_mcp
    default:
      return provider
  }
}

export function connectionErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export interface ConnectIntegrationFormProps {
  canManage: boolean
  onClose: () => void
  pending?: boolean
  error?: string | null
  onCreate?: (input: {
    provider: string
    scope: IntegrationConnectionScope
    displayLabel: string
    credentials: { token: string; endpoint?: string }
    readOnlyOverride: boolean
  }) => void | Promise<void>
}

export function ConnectIntegrationForm({
  canManage,
  onClose,
  pending = false,
  error = null,
  onCreate,
}: ConnectIntegrationFormProps) {
  const [provider, setProvider] = useState('microsoft_365')
  const [scope, setScope] = useState<IntegrationConnectionScope>('personal')
  const [displayLabel, setDisplayLabel] = useState('')
  const [endpoint, setEndpoint] = useState('')
  const [secretToken, setSecretToken] = useState('')
  const [readOnlyOverride, setReadOnlyOverride] = useState(true)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const scopeOptions = canManage
    ? [
        { value: 'personal', label: 'Personal' },
        { value: 'org', label: 'Organisation' },
      ]
    : [{ value: 'personal', label: 'Personal' }]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActionError(null)
    const trimmedLabel = displayLabel.trim()
    const trimmedSecret = secretToken.trim()
    const trimmedEndpoint = endpoint.trim()
    if (!trimmedLabel || !trimmedSecret) return
    setSaving(true)
    try {
      await onCreate?.({
        provider,
        scope: canManage ? scope : 'personal',
        displayLabel: trimmedLabel,
        credentials: trimmedEndpoint
          ? { token: trimmedSecret, endpoint: trimmedEndpoint }
          : { token: trimmedSecret },
        readOnlyOverride,
      })
      setDisplayLabel('')
      setEndpoint('')
      setSecretToken('')
      setReadOnlyOverride(true)
      onClose()
    } catch {
      setActionError('Could not save integration connection.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="ob-settings-panel ob-settings-stack"
      onSubmit={handleSubmit}
    >
      <div className="ob-settings-grid">
        <Select
          label="Provider"
          value={provider}
          options={PROVIDER_OPTIONS}
          onValueChange={(value) => {
            if (value) setProvider(value)
          }}
        />
        <Select
          label="Scope"
          value={canManage ? scope : 'personal'}
          options={scopeOptions}
          onValueChange={(value) => {
            if (value === 'org' || value === 'personal') setScope(value)
          }}
        />
      </div>

      <div className="ob-settings-grid">
        <Input
          label="Display label"
          placeholder="e.g. Microsoft 365 Outlook"
          value={displayLabel}
          onChange={(event) => setDisplayLabel(event.target.value)}
          required
        />
        <Input
          label="API token or secret"
          type="password"
          placeholder="Paste credential"
          value={secretToken}
          onChange={(event) => setSecretToken(event.target.value)}
          required
        />
      </div>

      {provider === 'imap_smtp' || provider === 'custom_mcp' ? (
        <Input
          label="Endpoint or server host"
          placeholder={
            provider === 'imap_smtp'
              ? 'imaps://mail.firm.example:993'
              : 'https://mcp.firm.example/sse'
          }
          value={endpoint}
          onChange={(event) => setEndpoint(event.target.value)}
        />
      ) : null}

      <Switch
        label="Default to read-only override"
        checked={readOnlyOverride}
        onCheckedChange={setReadOnlyOverride}
      >
        Read-only by default (recommended)
      </Switch>

      <div className="ob-integration-note">
        <ShieldCheck
          size={15}
          aria-hidden
          className="ob-settings-success-icon"
        />
        <span>
          Credentials are encrypted at rest via AES-256-GCM and wiped
          automatically on member departure.
        </span>
      </div>

      {error || actionError ? (
        <p role="alert" className="ob-settings-error">
          {actionError ?? error}
        </p>
      ) : null}

      <div className="ob-settings-actions ob-settings-actions--end">
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          variant="primary"
          loading={saving || pending}
          disabled={
            saving || pending || !displayLabel.trim() || !secretToken.trim()
          }
        >
          Save connection
        </Button>
      </div>
    </form>
  )
}

export interface LinkIdentityFormProps {
  onClose: () => void
  pending?: boolean
  error?: string | null
  onCreate?: (input: Omit<ChannelIdentity, 'id'>) => void | Promise<void>
}

export function LinkIdentityForm({
  onClose,
  pending = false,
  error = null,
  onCreate,
}: LinkIdentityFormProps) {
  const [platform, setPlatform] = useState<ChannelPlatform>('slack')
  const [externalTenantId, setExternalTenantId] = useState('')
  const [externalUserId, setExternalUserId] = useState('')
  const [externalHandle, setExternalHandle] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActionError(null)
    if (
      !externalTenantId.trim() ||
      !externalUserId.trim() ||
      !externalHandle.trim()
    ) {
      return
    }
    setSaving(true)
    try {
      await onCreate?.({
        platform,
        externalTenantId: externalTenantId.trim(),
        externalUserId: externalUserId.trim(),
        externalHandle: externalHandle.trim(),
      })
      setExternalTenantId('')
      setExternalUserId('')
      setExternalHandle('')
      onClose()
    } catch {
      setActionError('Could not link channel identity.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="ob-settings-panel ob-settings-stack"
      onSubmit={handleSubmit}
    >
      <div className="ob-settings-grid">
        <Select
          label="Platform"
          value={platform}
          options={PLATFORM_OPTIONS}
          onValueChange={(value) => {
            if (value === 'slack' || value === 'teams' || value === 'discord') {
              setPlatform(value)
            }
          }}
        />
        <Input
          label="External handle"
          placeholder="e.g. @alex or alex@organisation.example"
          value={externalHandle}
          onChange={(event) => setExternalHandle(event.target.value)}
          required
        />
      </div>

      <div className="ob-settings-grid">
        <Input
          label="External tenant ID"
          placeholder="Workspace or Azure tenant ID"
          value={externalTenantId}
          onChange={(event) => setExternalTenantId(event.target.value)}
          required
        />
        <Input
          label="External user ID"
          placeholder="Platform member ID"
          value={externalUserId}
          onChange={(event) => setExternalUserId(event.target.value)}
          required
        />
      </div>

      {error || actionError ? (
        <p role="alert" className="ob-settings-error">
          {actionError ?? error}
        </p>
      ) : null}

      <div className="ob-settings-actions ob-settings-actions--end">
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          variant="primary"
          loading={saving || pending}
          disabled={
            saving ||
            pending ||
            !externalTenantId.trim() ||
            !externalUserId.trim() ||
            !externalHandle.trim()
          }
        >
          Link identity
        </Button>
      </div>
    </form>
  )
}
