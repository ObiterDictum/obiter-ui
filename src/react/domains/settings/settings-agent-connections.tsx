import { useState, type FormEvent } from 'react'
import { Button } from '../../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '../../primitives/dialog'
import { Input } from '../../primitives/input'
import { Switch } from '../../primitives/switch'
import { ConnectionModels } from './settings-agent-connection-models'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type { AgentConnection } from './types'

export interface AgentConnectionsProps {
  connections?: readonly AgentConnection[]
  pending?: boolean
  error?: string | null
  result?: string | null
  onSave?: (
    connection: Partial<AgentConnection> & {
      name: string
      baseUrl: string
      key?: string
    },
    id?: string,
  ) => void | Promise<void>
  onRemove?: (connectionId: string) => void | Promise<void>
  onTest?: (connectionId: string) => void | Promise<void>
  onRefreshModels?: (connectionId: string) => void | Promise<void>
  onProbeModel?: (connectionId: string, modelId: string) => void | Promise<void>
}

export function AgentConnections({
  connections = [],
  pending = false,
  error = null,
  result = null,
  onSave,
  onRemove,
  onTest,
  onRefreshModels,
  onProbeModel,
}: AgentConnectionsProps) {
  const [editing, setEditing] = useState<AgentConnection | 'new' | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  async function remove(connectionId: string) {
    setActionError(null)
    try {
      await onRemove?.(connectionId)
    } catch {
      setActionError('Could not remove the connection.')
    }
  }

  return (
    <div className="ob-settings-block ob-settings-divider">
      <SectionHeading
        id="agent-connections-heading"
        level="h2"
        title="Connections"
        description="Connect an OpenAI-compatible provider alongside Anthropic. Managed models are still to come."
      />
      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      {connections.map((connection) => {
        const host = (() => {
          try {
            return new URL(connection.baseUrl).host
          } catch {
            return connection.baseUrl
          }
        })()
        const count = connection.modelCount ?? connection.modelIds.length
        return (
          <div
            key={connection.id}
            className="ob-settings-list__item ob-settings-list__item--border"
          >
            <div className="ob-settings-stack ob-settings-stack--tight">
              <div className="ob-settings-item">{connection.name}</div>
              <div className="ob-settings-caption">
                {host} · Key ending {connection.keyLastFour} ·{' '}
                {`${count} ${count === 1 ? 'model' : 'models'}`}
              </div>
            </div>
            <div className="ob-settings-inline">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditing(connection)}
              >
                Edit
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() => void onTest?.(connection.id)}
              >
                Test
              </Button>
              <Dialog>
                <DialogTrigger
                  render={
                    <Button variant="secondary" size="sm">
                      Remove
                    </Button>
                  }
                />
                <DialogContent size="sm">
                  <DialogTitle>Remove {connection.name}?</DialogTitle>
                  <DialogDescription>
                    Agent chats using models from this connection will stop
                    working until you choose another model.
                  </DialogDescription>
                  <DialogFooter>
                    <DialogClose
                      render={<Button variant="ghost">Cancel</Button>}
                    />
                    <DialogClose
                      render={
                        <Button
                          variant="danger"
                          disabled={pending}
                          onClick={() => void remove(connection.id)}
                        >
                          Remove connection
                        </Button>
                      }
                    />
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )
      })}
      {result ? (
        <p role="status" className="ob-settings-item">
          {result}
        </p>
      ) : null}
      <Button
        variant="secondary"
        className="ob-settings-self-start"
        onClick={() => setEditing('new')}
      >
        Add connection
      </Button>
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      >
        {editing ? (
          <ConnectionForm
            key={editing === 'new' ? 'new' : editing.id}
            connection={editing === 'new' ? null : editing}
            pending={pending}
            onSaved={async (close) => {
              if (close) setEditing(null)
            }}
            onSave={onSave}
            onRefreshModels={onRefreshModels}
            onProbeModel={onProbeModel}
          />
        ) : null}
      </Dialog>
    </div>
  )
}

function ConnectionForm({
  connection,
  pending,
  onSaved,
  onSave,
  onRefreshModels,
  onProbeModel,
}: {
  connection: AgentConnection | null
  pending: boolean
  onSaved: (close: boolean) => Promise<void>
  onSave?: AgentConnectionsProps['onSave']
  onRefreshModels?: AgentConnectionsProps['onRefreshModels']
  onProbeModel?: AgentConnectionsProps['onProbeModel']
}) {
  const [id, setId] = useState(connection?.id ?? null)
  const [name, setName] = useState(connection?.name ?? '')
  const [baseUrl, setBaseUrl] = useState(connection?.baseUrl ?? '')
  const [key, setKey] = useState('')
  const [enabled, setEnabled] = useState<string[] | null>(
    connection?.modelIds.length ? connection.modelIds : null,
  )
  const [reasoning, setReasoning] = useState(
    connection?.supportsReasoningEffort ?? true,
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const noneOn = enabled !== null && enabled.length === 0

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await onSave?.(
        {
          ...(id ? { id } : {}),
          name,
          baseUrl,
          key: key || undefined,
          supportsReasoningEffort: reasoning,
          ...(id ? (enabled ? { modelIds: enabled } : {}) : { modelIds: [] }),
        },
        id ?? undefined,
      )
      if (!id) {
        setId(connection?.id ?? 'new')
        setKey('')
        await onSaved(false)
      } else {
        await onSaved(true)
      }
    } catch {
      setError('Could not save connection.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DialogContent>
      <DialogTitle>
        {connection ? 'Edit connection' : 'Add connection'}
      </DialogTitle>
      <DialogDescription>
        Obiter can't check what this provider keeps. Only connect providers with
        zero data retention if matter documents may be sent.
      </DialogDescription>
      <form className="ob-settings-dialog-form" onSubmit={submit} noValidate>
        <Input
          label="Connection name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={80}
        />
        <Input
          label="Base URL"
          value={baseUrl}
          onChange={(event) => setBaseUrl(event.target.value)}
          required
          type="url"
          placeholder="https://provider.example/v1"
        />
        <Input
          label={id ? 'Replace API key (optional)' : 'API key'}
          value={key}
          onChange={(event) => setKey(event.target.value)}
          required={!id}
          type="password"
          autoComplete="off"
        />
        <Switch
          label="Supports reasoning effort"
          checked={reasoning}
          onCheckedChange={setReasoning}
        >
          Supports reasoning effort
        </Switch>
        {id && id !== 'new' ? (
          <ConnectionModels
            connectionId={id}
            enabled={enabled}
            setEnabled={setEnabled}
            loading={pending || saving}
            onRefresh={() => onRefreshModels?.(id)}
            onProbe={(modelId) => onProbeModel?.(id, modelId)}
          />
        ) : (
          <p className="ob-settings-caption">
            Save the connection first, then load and choose models.
          </p>
        )}
        {noneOn ? <ErrorNotice message="Turn on at least one model." /> : null}
        {error ? <ErrorNotice message={error} /> : null}
        <DialogFooter>
          <DialogClose render={<Button variant="ghost">Cancel</Button>} />
          <Button type="submit" disabled={saving || noneOn || pending}>
            {saving || pending
              ? 'Saving…'
              : id
                ? 'Save connection'
                : 'Save and load models'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
