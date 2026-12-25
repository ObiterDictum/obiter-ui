import { useState, type FormEvent } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import { cn } from '../../lib/cn'
import {
  OLLAMA_DEFAULT_BASE_URL,
  OLLAMA_PRESET_MODELS,
} from './settings-agent-model'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type { AgentSessionProvider, UserAgentModelSettings } from './types'

export const AGENT_SESSION_PROVIDERS = {
  anthropic: {
    label: 'Anthropic',
    modelIdExample: 'claude-sonnet-4-5',
  },
  openai_compatible: {
    label: 'OpenAI-compatible',
    modelIdExample: 'gpt-4.1-mini',
  },
  ollama: {
    label: 'Ollama (local)',
    modelIdExample: 'qwen2.5:7b-instruct',
  },
} satisfies Record<
  AgentSessionProvider,
  { label: string; modelIdExample: string }
>

const PROVIDER_OPTIONS = Object.entries(AGENT_SESSION_PROVIDERS).map(
  ([value, provider]) => ({ value, label: provider.label }),
)

function isProvider(value: string | null): value is AgentSessionProvider {
  return value !== null && value in AGENT_SESSION_PROVIDERS
}

export interface UserAgentModelSectionProps {
  active?: boolean
  settings?: UserAgentModelSettings | null
  loading?: boolean
  error?: string | null
  pending?: boolean
  onSave?: (settings: UserAgentModelSettings) => void | Promise<void>
}

export function UserAgentModelSection({
  active = true,
  settings,
  loading = false,
  error = null,
  pending = false,
  onSave,
}: UserAgentModelSectionProps) {
  const [editing, setEditing] = useState(false)
  const isOllama = settings?.provider === 'ollama'
  const configured = Boolean(settings && (settings.keyConfigured || isOllama))

  return (
    <section
      hidden={!active}
      aria-label="Your model route"
      className="ob-settings-block"
    >
      <SectionHeading
        id="settings-agent-user-route-heading"
        level="h2"
        title="Your model route"
        description="Connect your own model account for agent turns, if your organisation allows it."
      />
      {loading ? (
        <p className="ob-settings-muted">Loading your model route…</p>
      ) : error ? (
        <ErrorNotice message={error} />
      ) : settings ? (
        editing || !configured ? (
          <UserRouteForm
            settings={settings}
            pending={pending}
            onSave={onSave}
            onDone={configured ? () => setEditing(false) : undefined}
          />
        ) : (
          <div className="ob-settings-list__item">
            <div className="ob-settings-stack ob-settings-stack--tight">
              <div className="ob-settings-inline">
                <span className="ob-settings-item">{settings.model}</span>
                {isOllama ? (
                  <Badge tone="success">Zero egress · Local</Badge>
                ) : null}
              </div>
              <div className="ob-settings-caption">
                {`${AGENT_SESSION_PROVIDERS[settings.provider].label} · ${
                  settings.keyConfigured
                    ? 'Key set'
                    : isOllama
                      ? 'No API key required'
                      : 'Key not set'
                }`}
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditing(true)}
            >
              Edit
            </Button>
          </div>
        )
      ) : null}
    </section>
  )
}

function UserRouteForm({
  settings,
  pending = false,
  onSave,
  onDone,
}: {
  settings: UserAgentModelSettings
  pending?: boolean
  onSave?: (settings: UserAgentModelSettings) => void | Promise<void>
  onDone?: () => void
}) {
  const [provider, setProvider] = useState<AgentSessionProvider>(
    settings.provider,
  )
  const [model, setModel] = useState(settings.model)
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl ?? '')
  const [key, setKey] = useState('')
  const [keyConfigured, setKeyConfigured] = useState(settings.keyConfigured)
  const [replacing, setReplacing] = useState(!settings.keyConfigured)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isOllama = provider === 'ollama'

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await onSave?.({
        provider,
        model: model.trim(),
        baseUrl: isOllama
          ? baseUrl.trim() || OLLAMA_DEFAULT_BASE_URL
          : baseUrl.trim() || null,
        keyConfigured: keyConfigured || isOllama || key.length > 0,
      })
      if (key.length > 0) setKeyConfigured(true)
      setReplacing(false)
      setKey('')
      onDone?.()
    } catch {
      setError('Could not save model route.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="ob-settings-form" onSubmit={submit} noValidate>
      <Select
        label="Provider"
        options={PROVIDER_OPTIONS}
        value={provider}
        onValueChange={(value) => {
          if (isProvider(value)) {
            setProvider(value)
            if (value === 'ollama' && !baseUrl.trim()) {
              setBaseUrl(OLLAMA_DEFAULT_BASE_URL)
            }
          }
        }}
        disabled={pending || saving}
      />
      {isOllama ? (
        <div className="ob-settings-panel ob-settings-stack ob-settings-stack--tight">
          <div className="ob-settings-spread">
            <span className="ob-settings-item">Local Ollama</span>
            <Badge tone="success">Zero egress · Local</Badge>
          </div>
          <p className="ob-settings-caption">
            Matter text never leaves your machine or private network when using
            local Ollama. No API key is required.
          </p>
        </div>
      ) : null}
      {isOllama ? (
        <div className="ob-settings-stack ob-settings-stack--tight">
          <span className="ob-settings-caption">Quick presets</span>
          <div className="ob-settings-presets">
            {OLLAMA_PRESET_MODELS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={pending || saving}
                onClick={() => setModel(preset)}
                className={cn(
                  'ob-settings-preset',
                  model.trim() === preset && 'is-active',
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <Input
        label="Model"
        value={model}
        autoComplete="off"
        spellCheck={false}
        placeholder={AGENT_SESSION_PROVIDERS[provider].modelIdExample}
        helperText={`The provider's model id, for example ${AGENT_SESSION_PROVIDERS[provider].modelIdExample}.`}
        onChange={(event) => setModel(event.target.value)}
      />
      <Input
        label={isOllama ? 'Base URL' : 'Base URL (optional)'}
        value={baseUrl}
        autoComplete="off"
        spellCheck={false}
        placeholder={
          isOllama ? OLLAMA_DEFAULT_BASE_URL : 'https://models.example/v1'
        }
        helperText={
          isOllama
            ? `Local or private network Ollama endpoint (HTTP or HTTPS). Defaults to ${OLLAMA_DEFAULT_BASE_URL}.`
            : 'For an OpenAI-compatible provider that needs its own endpoint.'
        }
        onChange={(event) => setBaseUrl(event.target.value)}
      />
      <p className="ob-settings-item">
        {keyConfigured
          ? 'Key set'
          : isOllama
            ? 'No API key required'
            : 'Key not set'}
      </p>
      {replacing ? (
        <Input
          label={
            isOllama
              ? keyConfigured
                ? 'New bearer token (optional)'
                : 'Bearer token (optional)'
              : keyConfigured
                ? 'New API key'
                : 'API key'
          }
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={key}
          helperText={
            isOllama
              ? 'Optional. Only set a bearer token if Ollama is behind a private reverse proxy.'
              : 'Stored encrypted and never shown again.'
          }
          onChange={(event) => setKey(event.target.value)}
        />
      ) : (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="ob-settings-self-start"
          disabled={pending || saving}
          onClick={() => setReplacing(true)}
        >
          Replace key
        </Button>
      )}
      <div className="ob-settings-actions">
        <Button
          type="submit"
          size="sm"
          loading={pending || saving}
          disabled={pending || saving}
        >
          Save route
        </Button>
        {keyConfigured && replacing ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending || saving}
            onClick={() => {
              setReplacing(false)
              setKey('')
            }}
          >
            Keep current key
          </Button>
        ) : null}
        {onDone ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending || saving}
            onClick={onDone}
          >
            Cancel
          </Button>
        ) : null}
      </div>
      {error ? <ErrorNotice message={error} /> : null}
    </form>
  )
}
