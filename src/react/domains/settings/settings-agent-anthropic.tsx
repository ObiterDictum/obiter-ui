import { useState, type ComponentProps } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import {
  AgentModelForm,
  OLLAMA_DEFAULT_BASE_URL,
  thinkingName,
  type AgentModelSummary,
} from './settings-agent-model'
import { SectionHeading } from './settings-fields'
import type { OrganisationAgentSettings } from './types'

export interface OrganisationModelBlockProps {
  organisationId?: string
  settings: OrganisationAgentSettings
  providerModels?: readonly AgentModelSummary[]
  pending?: boolean
  onSave?: (
    update: Parameters<
      NonNullable<React.ComponentProps<typeof AgentModelForm>['onSave']>
    >[0],
  ) => void | Promise<void>
  onRemoveKey?: () => void | Promise<void>
}

export function OrganisationModelBlock({
  organisationId,
  settings,
  providerModels = [],
  pending = false,
  onSave,
  onRemoveKey,
}: OrganisationModelBlockProps) {
  const isOllama = settings.model?.provider === 'ollama'
  const configured = Boolean(
    settings.model && (isOllama || settings.keyLastFour),
  )
  const [editing, setEditing] = useState(!configured)
  return (
    <div
      className="ob-settings-block ob-settings-divider"
      data-org={organisationId}
    >
      <SectionHeading
        id="settings-agent-heading"
        level="h2"
        title="Organisation model"
        description="Your organisation's own model provider account, and the default model for new conversations."
      />
      {editing || !configured || !settings.model ? (
        <AgentModelForm
          key={[
            settings.model?.provider,
            settings.model?.modelId,
            settings.model?.snapshot,
            settings.model?.baseUrl,
            settings.keySetAt,
          ].join('|')}
          settings={settings}
          providerModels={providerModels}
          pending={pending}
          onSave={onSave}
          onRemoveKey={onRemoveKey}
          onDone={configured ? () => setEditing(false) : undefined}
        />
      ) : (
        <div className="ob-settings-list__item ob-settings-list__item--border">
          <div className="ob-settings-stack ob-settings-stack--tight">
            <div className="ob-settings-inline">
              <span className="ob-settings-item">{settings.model.modelId}</span>
              {isOllama ? (
                <Badge tone="success">Zero egress · Local</Badge>
              ) : null}
            </div>
            <div className="ob-settings-caption">
              {isOllama
                ? `${settings.model.baseUrl ?? OLLAMA_DEFAULT_BASE_URL}${
                    settings.keyLastFour
                      ? ` · Token ending ${settings.keyLastFour}`
                      : ' · No API key required'
                  }`
                : `${
                    settings.model.provider === 'anthropic'
                      ? `${thinkingName(settings.thinking ?? 'off')} thinking · `
                      : ''
                  }Key ending ${settings.keyLastFour}`}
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
      )}
    </div>
  )
}
