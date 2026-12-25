import { useState } from 'react'
import { MagnifyingGlass } from '../../icons'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { SegmentedControl } from '../../primitives/segmented-control'
import { cn } from '../../lib/cn'
import {
  ConnectedStrip,
  type ConnectedIntegration,
} from './integrations/integration-connected'
import { IntegrationCard } from './integrations/integration-card'
import { IntegrationRule } from './integrations/integration-rule'
import {
  INTEGRATION_FILTERS,
  INTEGRATION_GROUPS,
  INTEGRATIONS as DEFAULT_INTEGRATIONS,
  filterIntegrations,
  integrationById,
  type IntegrationFilter,
} from './integrations/integrations-catalogue'
import { IntegrationDetail } from './settings-integration-detail'
import { GovernedConnectionsPanel } from './settings-integrations-connections'
import type {
  ChannelIdentity,
  DiscordBotPublicStatus,
  Integration,
  IntegrationConnection,
  IntegrationConnectionScope,
  IntegrationStatus,
} from './types'

export interface IntegrationsSectionProps {
  integrations?: readonly Integration[]
  selectedIntegrationId?: string | null
  onSelectIntegration?: (id: string | null) => void
  canManage?: boolean
  organisationName?: string
  discordStatus?: DiscordBotPublicStatus | null
  connected?: readonly ConnectedIntegration[]
  statusOverrides?: Partial<Record<string, IntegrationStatus>>
  connections?: readonly IntegrationConnection[]
  identities?: readonly ChannelIdentity[]
  connectionsLoading?: boolean
  connectionsError?: string | null
  pending?: boolean
  onUpdateConnectionPolicy?: (
    connectionId: string,
    readOnlyOverride: boolean,
  ) => void | Promise<void>
  onRevokeConnection?: (connectionId: string) => void | Promise<void>
  onCreateConnection?: (input: {
    provider: string
    scope: IntegrationConnectionScope
    displayLabel: string
    credentials: { token: string; endpoint?: string }
    readOnlyOverride: boolean
  }) => void | Promise<void>
  onDeleteIdentity?: (identityId: string) => void | Promise<void>
  onCreateIdentity?: (
    input: Omit<ChannelIdentity, 'id'>,
  ) => void | Promise<void>
}

export function IntegrationsSection({
  integrations = DEFAULT_INTEGRATIONS,
  selectedIntegrationId,
  onSelectIntegration,
  canManage = false,
  organisationName = 'Your organisation',
  discordStatus = null,
  connected,
  statusOverrides,
  connections,
  identities,
  connectionsLoading = false,
  connectionsError = null,
  pending = false,
  onUpdateConnectionPolicy,
  onRevokeConnection,
  onCreateConnection,
  onDeleteIdentity,
  onCreateIdentity,
}: IntegrationsSectionProps) {
  const [localSelected, setLocalSelected] = useState<string | null>(null)
  const [filter, setFilter] = useState<IntegrationFilter>('all')
  const [query, setQuery] = useState('')
  const selectedId =
    selectedIntegrationId !== undefined ? selectedIntegrationId : localSelected

  function select(id: string | null) {
    if (selectedIntegrationId === undefined) setLocalSelected(id)
    onSelectIntegration?.(id)
  }

  const statusOf = (integration: Integration): IntegrationStatus => {
    if (integration.id === 'discord') {
      return discordStatus?.available ? 'connected' : 'available'
    }
    return statusOverrides?.[integration.id] ?? integration.status
  }

  const selected = selectedId
    ? integrationById(selectedId, integrations)
    : undefined
  const connectedEntries: readonly ConnectedIntegration[] =
    connected ??
    (discordStatus?.available
      ? [
          {
            integration: integrationById('discord', integrations)!,
            facts: [
              discordStatus.botName,
              `/${discordStatus.primaryCommand} · /map`,
              ...(discordStatus.activityEnabled ? ['Discord Activity'] : []),
            ],
          },
        ]
      : [])
  const firstAvailable = canManage
    ? integrations.find((integration) => statusOf(integration) === 'available')
    : undefined

  return (
    <section id="settings-integrations" aria-label="Integrations">
      {selected ? (
        <IntegrationDetail
          integration={selected}
          status={statusOf(selected)}
          organisationName={organisationName}
          canManage={canManage}
          discordStatus={discordStatus}
          onBack={() => select(null)}
        />
      ) : (
        <div className="ob-settings-stack ob-settings-stack--loose">
          <GovernedConnectionsPanel
            connections={connections}
            identities={identities}
            loading={connectionsLoading}
            error={connectionsError}
            canManage={canManage}
            pending={pending}
            onUpdatePolicy={onUpdateConnectionPolicy}
            onRevokeConnection={onRevokeConnection}
            onCreateConnection={onCreateConnection}
            onDeleteIdentity={onDeleteIdentity}
            onCreateIdentity={onCreateIdentity}
          />
          <IntegrationsDirectory
            integrations={integrations}
            filter={filter}
            query={query}
            onFilter={setFilter}
            onQuery={setQuery}
            statusOf={statusOf}
            canConnect={canManage}
            connected={connectedEntries}
            firstAvailable={firstAvailable}
            onOpen={(integration) => select(integration.id)}
          />
        </div>
      )}
    </section>
  )
}

function IntegrationsDirectory({
  integrations,
  filter,
  query,
  onFilter,
  onQuery,
  statusOf,
  canConnect,
  connected,
  firstAvailable,
  onOpen,
}: {
  integrations: readonly Integration[]
  filter: IntegrationFilter
  query: string
  onFilter: (filter: IntegrationFilter) => void
  onQuery: (query: string) => void
  statusOf: (integration: Integration) => IntegrationStatus
  canConnect: boolean
  connected: readonly ConnectedIntegration[]
  firstAvailable: Integration | undefined
  onOpen: (integration: Integration) => void
}) {
  const visible = filterIntegrations(integrations, {
    filter,
    query,
    statusOf,
  })
  const showConnected = query.trim() === '' && filter === 'all'
  const featured = new Set(
    showConnected ? connected.map((entry) => entry.integration.id) : [],
  )
  const grouped = visible.filter((integration) => !featured.has(integration.id))

  return (
    <div className="ob-settings-stack ob-settings-stack--loose">
      <div className="ob-integrations-toolbar">
        <SegmentedControl<IntegrationFilter>
          label="Filter integrations"
          value={filter}
          options={INTEGRATION_FILTERS.map((option) => ({
            value: option.id,
            label: option.label,
          }))}
          onValueChange={onFilter}
          className="ob-settings-wrap"
        />
        <div className="ob-integrations-search">
          <Input
            type="search"
            aria-label="Search integrations"
            placeholder="Search integrations"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            trailing={<MagnifyingGlass size={16} aria-hidden />}
          />
        </div>
      </div>

      {showConnected ? (
        <ConnectedStrip
          connected={connected}
          firstAvailable={firstAvailable}
          onOpen={onOpen}
        />
      ) : null}

      {grouped.length === 0 ? (
        <EmptyDirectory
          filter={filter}
          query={query}
          onClear={() => {
            onQuery('')
            onFilter('all')
          }}
        />
      ) : (
        <div className="ob-integrations-groups">
          {INTEGRATION_GROUPS.map((group) => {
            const inGroup = grouped.filter(
              (integration) => integration.group === group.id,
            )
            if (inGroup.length === 0) return null
            const headingId = `integration-group-${group.id}`
            return (
              <section
                key={group.id}
                aria-labelledby={headingId}
                className="ob-settings-stack"
              >
                <IntegrationRule
                  id={headingId}
                  label={group.title}
                  count={inGroup.length}
                />
                <ul className="ob-integration-grid">
                  {inGroup.map((integration) => (
                    <li
                      key={integration.id}
                      className="ob-integration-grid__item"
                    >
                      <IntegrationCard
                        integration={integration}
                        status={statusOf(integration)}
                        canConnect={canConnect}
                        onOpen={onOpen}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

function EmptyDirectory({
  filter,
  query,
  onClear,
}: {
  filter: IntegrationFilter
  query: string
  onClear: () => void
}) {
  const message = query
    ? `Nothing matches “${query.trim()}”.`
    : filter === 'connected'
      ? 'No integrations are connected yet.'
      : 'No integrations match this filter.'
  return (
    <div className="ob-integration-directory-empty">
      <p className="ob-settings-muted">{message}</p>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn('ob-integration-directory-empty__clear')}
        onClick={onClear}
      >
        Show all integrations
      </Button>
    </div>
  )
}
