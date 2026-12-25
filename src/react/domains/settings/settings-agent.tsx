import { Switch } from '../../primitives/switch'
import { AgentModelForm } from './settings-agent-model'
import { AgentConnections } from './settings-agent-connections'
import {
  OrganisationAgentAccessReadOnly,
  OrganisationAgentAccessSection,
} from './settings-agent-access'
import type { AgentModelSummary } from './settings-agent-model'
import { AGENT_PROVIDER_META } from './settings-agent-model'
import { OrganisationModelBlock } from './settings-agent-anthropic'
import { UserAgentModelSection } from './settings-agent-user-route'
import {
  ErrorNotice,
  ReadOnlyField,
  SavedNotice,
  SectionHeading,
} from './settings-fields'
import type {
  AgentConnection,
  OrganisationAgentSettings,
  OrganisationAgentSettingsUpdate,
  SettingsOrganisation,
  SettingsUser,
  UserAgentModelSettings,
  UserRole,
} from './types'

export const ADMIN_ONLY = 'Only an owner or admin can change this setting.'

function DeviceHistoryNotice() {
  return (
    <div className="ob-settings-block ob-settings-divider">
      <SectionHeading
        id="settings-agent-history-heading"
        level="h2"
        title="Conversation history"
        description="Where your agent conversations live."
      />
      <p className="ob-settings-muted">
        History is kept on this device, in this browser. Clearing site data
        removes it, and it is not synced to your other devices yet.
      </p>
    </div>
  )
}

export interface OrganisationAgentSettingsSectionProps {
  organisationId?: string
  role?: UserRole | null
  active?: boolean
  settings?: OrganisationAgentSettings | null
  loading?: boolean
  error?: string | null
  pending?: boolean
  providerModels?: readonly AgentModelSummary[]
  onUpdate?: (update: OrganisationAgentSettingsUpdate) => void | Promise<void>
  onSaveModel?: (
    update: OrganisationAgentSettingsUpdate,
  ) => void | Promise<void>
  onRemoveKey?: () => void | Promise<void>
  connections?: readonly AgentConnection[]
  connectionResult?: string | null
  onSaveConnection?: Parameters<typeof AgentConnections>[0]['onSave']
  onRemoveConnection?: (connectionId: string) => void | Promise<void>
  onTestConnection?: (connectionId: string) => void | Promise<void>
  onRefreshModels?: (connectionId: string) => void | Promise<void>
  onProbeModel?: (connectionId: string, modelId: string) => void | Promise<void>
}

export function OrganisationAgentSettingsSection({
  organisationId,
  role = 'member',
  active = true,
  settings,
  loading = false,
  error = null,
  pending = false,
  providerModels = [],
  onUpdate,
  onSaveModel,
  onRemoveKey,
  connections,
  connectionResult,
  onSaveConnection,
  onRemoveConnection,
  onTestConnection,
  onRefreshModels,
  onProbeModel,
}: OrganisationAgentSettingsSectionProps) {
  const canChange = role === 'owner' || role === 'admin'
  return (
    <section
      id="settings-agent"
      hidden={!active}
      aria-label="Agent"
      className="ob-settings-section"
    >
      <div className="ob-settings-form">
        {loading ? (
          <p className="ob-settings-muted">Loading agent settings…</p>
        ) : error ? (
          <ErrorNotice message={error} />
        ) : settings ? (
          canChange ? (
            <>
              <OrganisationAgentAccessSection
                settings={settings}
                pending={pending}
                onUpdate={onUpdate}
              />
              <OrganisationModelBlock
                organisationId={organisationId}
                settings={settings}
                providerModels={providerModels}
                pending={pending}
                onSave={onSaveModel ?? onUpdate}
                onRemoveKey={onRemoveKey}
              />
              <AgentConnections
                connections={connections}
                pending={pending}
                result={connectionResult}
                onSave={onSaveConnection}
                onRemove={onRemoveConnection}
                onTest={onTestConnection}
                onRefreshModels={onRefreshModels}
                onProbeModel={onProbeModel}
              />
              <div className="ob-settings-block ob-settings-divider">
                <SectionHeading
                  id="settings-agent-sharing-heading"
                  level="h2"
                  title="Matter documents"
                  description="Your question always goes to the provider. Matter documents go only if you allow it here."
                />
                <Switch
                  label="Send matter documents to the model provider"
                  checked={settings.matterTextToModel}
                  disabled={pending}
                  onCheckedChange={(checked) =>
                    void onUpdate?.({ matterTextToModel: checked })
                  }
                >
                  Send matter documents to the model provider
                </Switch>
              </div>
              <div className="ob-settings-block ob-settings-divider">
                <SectionHeading
                  id="settings-agent-user-routes-heading"
                  level="h2"
                  title="Personal model routes"
                  description="People can connect their own model account for agent turns."
                />
                <div className="ob-settings-stack ob-settings-stack--tight">
                  <Switch
                    label="Allow personal model routes"
                    checked={settings.allowUserRoutes}
                    disabled={pending}
                    onCheckedChange={(checked) =>
                      void onUpdate?.(
                        checked
                          ? { allowUserRoutes: true }
                          : {
                              allowUserRoutes: false,
                              userRoutesMatterText: false,
                            },
                      )
                    }
                  >
                    Allow personal model routes
                  </Switch>
                  <p className="ob-settings-caption">
                    People can add their own provider details for agent turns.
                  </p>
                </div>
                <div className="ob-settings-stack ob-settings-stack--tight">
                  <Switch
                    label="Send matter documents to personal model routes"
                    checked={settings.userRoutesMatterText}
                    disabled={pending || !settings.allowUserRoutes}
                    onCheckedChange={(checked) =>
                      void onUpdate?.({
                        userRoutesMatterText: checked,
                      })
                    }
                  >
                    Send matter documents to personal model routes
                  </Switch>
                  <p className="ob-settings-caption">
                    Matter documents may go to a provider a person configured
                    themselves.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <dl className="ob-settings-dl">
              <OrganisationAgentAccessReadOnly
                settings={settings}
                helper={ADMIN_ONLY}
              />
              {settings.model ? (
                <>
                  <ReadOnlyField
                    label="Provider"
                    value={
                      settings.model.provider === 'ollama'
                        ? `${AGENT_PROVIDER_META.ollama.label} (Zero egress · Local)`
                        : AGENT_PROVIDER_META[settings.model.provider].label
                    }
                  />
                  <ReadOnlyField
                    label="Model"
                    value={settings.model.modelId}
                    helper={ADMIN_ONLY}
                  />
                  {settings.model.baseUrl ? (
                    <ReadOnlyField
                      label="Base URL"
                      value={settings.model.baseUrl}
                      helper={ADMIN_ONLY}
                    />
                  ) : null}
                </>
              ) : (
                <ReadOnlyField
                  label="Model"
                  value="No model is set for this organisation."
                  helper={ADMIN_ONLY}
                />
              )}
              <ReadOnlyField
                label="Send matter documents to the model provider"
                value={settings.matterTextToModel ? 'Allowed' : 'Off'}
                helper={ADMIN_ONLY}
              />
              <ReadOnlyField
                label="Allow personal model routes"
                value={settings.allowUserRoutes ? 'Allowed' : 'Off'}
                helper={ADMIN_ONLY}
              />
              <ReadOnlyField
                label="Send matter documents to personal model routes"
                value={settings.userRoutesMatterText ? 'Allowed' : 'Off'}
                helper={ADMIN_ONLY}
              />
            </dl>
          )
        ) : null}
      </div>
    </section>
  )
}

export interface AgentSectionProps extends OrganisationAgentSettingsSectionProps {
  user: SettingsUser
  organisation?: SettingsOrganisation | null
  userSettings?: UserAgentModelSettings | null
  userSettingsLoading?: boolean
  userSettingsError?: string | null
  userSettingsPending?: boolean
  desktopBridge?: boolean
  onUpdateUserSettings?: (
    settings: UserAgentModelSettings,
  ) => void | Promise<void>
}

export function AgentSection({
  user,
  organisation,
  active = true,
  settings,
  userSettings,
  userSettingsLoading = false,
  userSettingsError = null,
  userSettingsPending = false,
  desktopBridge = false,
  onUpdateUserSettings,
  ...organisationProps
}: AgentSectionProps) {
  if (!organisation) return null
  return (
    <>
      {desktopBridge ? null : <DeviceHistoryNotice />}
      <UserAgentModelSection
        active={active}
        settings={userSettings}
        loading={userSettingsLoading}
        error={userSettingsError}
        pending={userSettingsPending}
        onSave={onUpdateUserSettings}
      />
      <OrganisationAgentSettingsSection
        {...organisationProps}
        organisationId={organisation.id}
        role={user.role}
        active={active}
        settings={settings}
      />
    </>
  )
}

export { AgentModelForm, SavedNotice }
