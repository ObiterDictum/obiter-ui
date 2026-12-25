import { useState, type FormEvent } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { SegmentedControl } from '../../primitives/segmented-control'
import { Select } from '../../primitives/select'
import { cn } from '../../lib/cn'
import { formatDate } from './format'
import { ErrorNotice } from './settings-fields'
import type {
  AgentProvider,
  AgentThinkingLevel,
  OrganisationAgentSettings,
  OrganisationAgentSettingsUpdate,
} from './types'

export const OLLAMA_DEFAULT_BASE_URL = 'http://127.0.0.1:11434/v1'
export const OLLAMA_PRESET_MODELS = [
  'qwen2.5:7b-instruct',
  'llama3.1:8b-instruct',
  'mistral-nemo:12b-instruct',
] as const

export const AGENT_PROVIDER_META = {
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
} satisfies Record<AgentProvider, { label: string; modelIdExample: string }>

const PROVIDER_OPTIONS = (
  Object.entries(AGENT_PROVIDER_META) as Array<
    [AgentProvider, { label: string }]
  >
).map(([value, meta]) => ({ value, label: meta.label }))

export const THINKING_LEVELS: readonly AgentThinkingLevel[] = [
  'off',
  'low',
  'medium',
  'high',
]

export function thinkingName(level: AgentThinkingLevel): string {
  if (level === 'off') return 'Off'
  return level.charAt(0).toUpperCase() + level.slice(1)
}

export interface AgentModelSummary {
  id: string
  label: string
  thinkingLevels?: readonly AgentThinkingLevel[]
}

export interface AgentModelFormProps {
  settings?: OrganisationAgentSettings | null
  providerModels?: readonly AgentModelSummary[]
  pending?: boolean
  onSave?: (update: OrganisationAgentSettingsUpdate) => void | Promise<void>
  onRemoveKey?: () => void | Promise<void>
  onDone?: () => void
}

export function AgentModelForm({
  settings,
  providerModels = [],
  pending = false,
  onSave,
  onRemoveKey,
  onDone,
}: AgentModelFormProps) {
  const [provider, setProvider] = useState<AgentProvider>(
    settings?.model?.provider ?? 'anthropic',
  )
  const [thinking, setThinking] = useState<AgentThinkingLevel>(
    settings?.thinking ?? 'off',
  )
  const [modelId, setModelId] = useState(settings?.model?.modelId ?? '')
  const [snapshot, setSnapshot] = useState(settings?.model?.snapshot ?? '')
  const [baseUrl, setBaseUrl] = useState(settings?.model?.baseUrl ?? '')
  const [key, setKey] = useState('')
  const [replacing, setReplacing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const providerMeta = AGENT_PROVIDER_META[provider]
  const stored =
    settings?.keyLastFour && settings?.keySetAt
      ? {
          lastFour: settings.keyLastFour,
          setAt: settings.keySetAt,
        }
      : null
  const selectedModel = providerModels.find((model) => model.id === modelId)
  const isBusy = pending || busy

  function chooseProvider(next: AgentProvider) {
    setProvider(next)
    if (next !== 'anthropic') setThinking('off')
    if (next === 'ollama' && !baseUrl.trim()) {
      setBaseUrl(OLLAMA_DEFAULT_BASE_URL)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await onSave?.({
        thinking: provider === 'anthropic' ? thinking : 'off',
        model: {
          provider,
          modelId,
          snapshot: snapshot.trim() || null,
          baseUrl:
            provider === 'openai_compatible'
              ? baseUrl.trim() || null
              : provider === 'ollama'
                ? baseUrl.trim() || OLLAMA_DEFAULT_BASE_URL
                : null,
        },
        ...(key ? { key: { action: 'replace', value: key } } : {}),
      })
      onDone?.()
    } catch {
      setError('Could not save the model settings.')
    } finally {
      setBusy(false)
    }
  }

  async function removeKey() {
    setError(null)
    setBusy(true)
    try {
      await onRemoveKey?.()
    } catch {
      setError('Could not remove the key.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="ob-settings-form" onSubmit={submit} noValidate>
      <div className="ob-settings-stack ob-settings-stack--tight">
        <span className="ob-settings-item">Provider</span>
        <SegmentedControl<AgentProvider>
          label="Provider"
          options={PROVIDER_OPTIONS}
          value={provider}
          onValueChange={chooseProvider}
          className="ob-settings-wrap"
        />
      </div>
      {provider === 'ollama' ? (
        <div
          data-testid="ollama-zero-egress-notice"
          className="ob-settings-panel ob-settings-stack ob-settings-stack--tight"
        >
          <div className="ob-settings-spread">
            <span className="ob-settings-item">Local Ollama</span>
            <Badge tone="success">Zero egress · Local</Badge>
          </div>
          <p className="ob-settings-caption">
            Matter text never leaves your machine or private network when
            running Ollama locally. No API key is required.
          </p>
        </div>
      ) : null}
      {provider === 'openai_compatible' || provider === 'ollama' ? (
        <Input
          label="Base URL"
          value={baseUrl}
          autoComplete="off"
          spellCheck={false}
          placeholder={
            provider === 'ollama'
              ? OLLAMA_DEFAULT_BASE_URL
              : 'https://api.example.com/v1'
          }
          helperText={
            provider === 'ollama'
              ? `Local or private network Ollama endpoint (HTTP or HTTPS). Defaults to ${OLLAMA_DEFAULT_BASE_URL}.`
              : 'The HTTPS endpoint for your OpenAI-compatible provider.'
          }
          onChange={(event) => setBaseUrl(event.target.value)}
        />
      ) : null}
      {provider === 'ollama' ? (
        <div className="ob-settings-stack ob-settings-stack--tight">
          <span className="ob-settings-caption">Quick presets</span>
          <div className="ob-settings-presets">
            {OLLAMA_PRESET_MODELS.map((preset) => {
              const active = modelId.trim() === preset
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setModelId(preset)
                    setSnapshot('')
                  }}
                  className={cn('ob-settings-preset', active && 'is-active')}
                >
                  {preset}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
      {provider === 'anthropic' && providerModels.length > 0 ? (
        <Select
          label="Suggested model"
          value={modelId}
          options={providerModels.map((model) => ({
            value: model.id,
            label: model.label,
          }))}
          onValueChange={(value) => {
            const model = providerModels.find((item) => item.id === value)
            if (model) {
              setModelId(model.id)
              setSnapshot('')
              setThinking(
                model.thinkingLevels?.includes(thinking) ? thinking : 'off',
              )
            }
          }}
          disabled={isBusy}
        />
      ) : null}
      <Input
        label={`${providerMeta.label} model id`}
        value={modelId}
        autoComplete="off"
        spellCheck={false}
        placeholder={providerMeta.modelIdExample}
        helperText={`The ${providerMeta.label} model id, for example ${providerMeta.modelIdExample}.`}
        onChange={(event) => setModelId(event.target.value)}
      />
      <Input
        label="Snapshot (optional)"
        value={snapshot}
        autoComplete="off"
        spellCheck={false}
        helperText="Pin a dated model version. Runs use the model id when this is blank."
        onChange={(event) => setSnapshot(event.target.value)}
      />
      {provider === 'anthropic' &&
      selectedModel?.thinkingLevels &&
      selectedModel.thinkingLevels.length > 0 ? (
        <div className="ob-settings-preference">
          <span className="ob-settings-item">Default thinking</span>
          <SegmentedControl<AgentThinkingLevel>
            label="Default thinking"
            size="sm"
            options={selectedModel.thinkingLevels.map((level) => ({
              value: level,
              label: thinkingName(level),
            }))}
            value={thinking}
            onValueChange={setThinking}
          />
        </div>
      ) : null}
      {stored && !replacing ? (
        <div className="ob-settings-inline">
          <p className="ob-settings-item">
            Key ending {stored.lastFour}, set {formatDate(stored.setAt)}
          </p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isBusy}
            onClick={() => setReplacing(true)}
          >
            Replace key
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            loading={isBusy}
            disabled={isBusy}
            onClick={() => void removeKey()}
          >
            Remove key
          </Button>
        </div>
      ) : (
        <Input
          label={
            provider === 'ollama'
              ? stored
                ? 'New bearer token (optional)'
                : 'Bearer token (optional)'
              : stored
                ? `New ${providerMeta.label} API key`
                : `${providerMeta.label} API key`
          }
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={key}
          helperText={
            provider === 'ollama'
              ? 'No API key is required for local Ollama. Only set a bearer token if Ollama is behind a private reverse proxy.'
              : `Your organisation's ${providerMeta.label} key. Obiter stores it encrypted and never shows it again.`
          }
          onChange={(event) => setKey(event.target.value)}
        />
      )}
      {provider !== 'ollama' && (!settings?.model || !stored) ? (
        <p className="ob-settings-muted">
          Runs are refused until a model and key are set.
        </p>
      ) : null}
      <div className="ob-settings-actions">
        <Button type="submit" loading={isBusy} disabled={isBusy}>
          Save model
        </Button>
        {onDone ? (
          <Button
            type="button"
            variant="ghost"
            disabled={isBusy}
            onClick={onDone}
          >
            Cancel
          </Button>
        ) : null}
        {replacing ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isBusy}
            onClick={() => {
              setReplacing(false)
              setKey('')
            }}
          >
            Keep current key
          </Button>
        ) : null}
      </div>
      {error ? <ErrorNotice message={error} /> : null}
    </form>
  )
}
