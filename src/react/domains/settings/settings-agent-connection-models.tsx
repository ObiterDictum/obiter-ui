import { useState, type Dispatch, type SetStateAction } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { cn } from '../../lib/cn'
import { ErrorNotice } from './settings-fields'
import type { AgentConnectionModel } from './types'

export const AGENT_CONNECTION_ENABLED_MODEL_LIMIT = 8
export const AGENT_CONNECTION_LISTED_MODEL_LIMIT = 40

export interface ConnectionModelsProps {
  connectionId?: string
  models?: readonly AgentConnectionModel[]
  loading?: boolean
  error?: string | null
  enabled?: string[] | null
  setEnabled?: Dispatch<SetStateAction<string[] | null>>
  truncated?: boolean
  onRefresh?: () => void | Promise<void>
  onProbe?: (
    modelId: string,
  ) => Promise<AgentConnectionModel | void> | AgentConnectionModel | void
}

export function ConnectionModels({
  connectionId,
  models = [],
  loading = false,
  error = null,
  enabled = null,
  setEnabled,
  truncated = false,
  onRefresh,
  onProbe,
}: ConnectionModelsProps) {
  const [filter, setFilter] = useState('')
  const [manual, setManual] = useState('')
  const [probing, setProbing] = useState(false)
  const [probeError, setProbeError] = useState<string | null>(null)
  const listedIds = models.map((model) => model.id)
  const effective = enabled ?? listedIds
  const rows: AgentConnectionModel[] = [
    ...models,
    ...effective
      .filter((id) => !listedIds.includes(id))
      .map((id) => ({ id, name: null })),
  ]
  const needle = filter.trim().toLowerCase()
  const shown = rows.filter((model) =>
    `${model.id} ${model.name ?? ''}`.toLowerCase().includes(needle),
  )
  const unlisted = error || models.length === 0
  const noneOn = enabled !== null && enabled.length === 0
  const tooMany = effective.length > AGENT_CONNECTION_ENABLED_MODEL_LIMIT

  function toggle(id: string, on: boolean) {
    setEnabled?.((current) => {
      const base = current ?? listedIds
      return on
        ? [...new Set([...base, id])]
        : base.filter((item) => item !== id)
    })
  }

  async function probe() {
    const modelId = manual.trim()
    if (!modelId) return
    setProbing(true)
    setProbeError(null)
    try {
      const model = await onProbe?.(modelId)
      const id =
        model && typeof model === 'object' && 'id' in model
          ? String(model.id)
          : modelId
      setEnabled?.((current) => [...new Set([...(current ?? listedIds), id])])
      setManual('')
    } catch {
      setProbeError('Could not test this model id.')
    } finally {
      setProbing(false)
    }
  }

  return (
    <fieldset
      className="ob-settings-fieldset"
      data-connection-id={connectionId}
    >
      <legend className="ob-settings-legend">Models</legend>
      <p className="ob-settings-caption">
        People in your organisation can choose any model turned on here.
      </p>
      {loading ? (
        <p role="status" className="ob-settings-muted">
          Asking the provider for its models…
        </p>
      ) : null}
      {error ? <ErrorNotice message={error} /> : null}
      {rows.length > 10 ? (
        <Input
          label="Filter models"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
      ) : null}
      {rows.length > 0 ? (
        <div className="ob-settings-model-list">
          {shown.map((model) => {
            const label = model.name ? `${model.name} (${model.id})` : model.id
            return (
              <label key={model.id} className="ob-settings-checkbox-row">
                <input
                  type="checkbox"
                  className="ob-settings-check"
                  aria-label={label}
                  checked={effective.includes(model.id)}
                  onChange={(event) => toggle(model.id, event.target.checked)}
                />
                <span className="ob-settings-stack ob-settings-stack--tight">
                  <span className="ob-settings-item">
                    {model.name ?? model.id}
                  </span>
                  {model.name && model.name !== model.id ? (
                    <span className="ob-settings-caption">{model.id}</span>
                  ) : null}
                </span>
              </label>
            )
          })}
          {shown.length === 0 ? (
            <p className="ob-settings-caption">No models match.</p>
          ) : null}
        </div>
      ) : null}
      {rows.length > 0 ? (
        <p role="status" className="ob-settings-caption">
          {effective.length} of {rows.length} turned on.
          {truncated
            ? ` The provider listed more than ${AGENT_CONNECTION_LISTED_MODEL_LIMIT}; only the first ${AGENT_CONNECTION_LISTED_MODEL_LIMIT} are shown.`
            : ''}
        </p>
      ) : null}
      {tooMany ? (
        <ErrorNotice
          message={`Turn on at most ${AGENT_CONNECTION_ENABLED_MODEL_LIMIT} models.`}
        />
      ) : null}
      {unlisted ? (
        <div className="ob-settings-stack">
          <p className="ob-settings-caption">
            Add a model ID exactly as the provider writes it. Obiter sends it a
            short test request first.
          </p>
          <div className="ob-settings-inline-end">
            <Input
              label="Model ID"
              value={manual}
              maxLength={128}
              onChange={(event) => setManual(event.target.value)}
            />
            <Button
              type="button"
              variant="secondary"
              disabled={!manual.trim() || probing}
              loading={probing}
              onClick={() => void probe()}
            >
              Test and add
            </Button>
          </div>
          {probeError ? <ErrorNotice message={probeError} /> : null}
        </div>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        className="ob-settings-self-start"
        disabled={loading}
        onClick={() => void onRefresh?.()}
      >
        {loading ? 'Loading models…' : 'Load models'}
      </Button>
      {noneOn ? <ErrorNotice message="Turn on at least one model." /> : null}
      <span className={cn('ob-sr')}>
        Model list for connection {connectionId ?? 'new'}
      </span>
    </fieldset>
  )
}
