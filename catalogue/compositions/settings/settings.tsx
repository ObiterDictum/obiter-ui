import { useState } from 'react'
import {
  Button,
  SegmentedControl,
  setAppTheme,
  useThemeChoice,
} from '@obiter/ui'
import {
  AcceptInviteRouteView,
  AccessSetupRouteView,
  AccountSection,
  AgentSection,
  AuditLogSection,
  AuthHeading,
  AuthLayout,
  FirstRunChecklist,
  ForgotPasswordRouteView,
  HomeRouteView,
  IntegrationsSection,
  MatterRouteView,
  MattersRouteView,
  MembersSection,
  ModelTracesSection,
  ModulesSection,
  MyActivitySection,
  OrganisationSection,
  PlaybooksRouteView,
  PreferencesSection,
  RequestAccessConfirmRouteView,
  RequestAccessRouteView,
  ResetPasswordRouteView,
  SecuritySection,
  SettingsRouteView,
  SignInRouteView,
  SignInTwoFactorView,
  WelcomeGuideSteps,
  attentionSummaryText,
  firstRunSteps,
  settingsSectionsFor,
  type AcceptFailure,
  type AgentConnection,
  type AuditEvent,
  type BreakGlassSession,
  type ChannelIdentity,
  type DepartedMember,
  type HomeAttentionItem,
  type IntegrationConnection,
  type IntegrationProvider,
  type MatterExportPack,
  type OrganisationAgentSettingsUpdate,
  type OrganisationInvite,
  type OrganisationMember,
  type OrganisationModule,
  type Playbook,
  type PlaybookRule,
  type SavedMatterSource,
  type SettingsOrganisation,
  type SettingsSectionId,
  type UserAgentModelSettings,
} from '@obiter/ui/settings'
import { INTEGRATIONS } from '@obiter/ui/settings'
import { WordAddinComposition } from '../documents/word-addin'
import { EmbedHostSampleComposition } from './embed-host-sample'
import {
  demoAgentConnections,
  demoAgentSettings,
  demoAttentionItems,
  demoAuditEvents,
  demoBreakGlassSessions,
  demoChannelIdentities,
  demoConnectedIntegrations,
  demoDepartedMembers,
  demoDiscordStatus,
  demoDocumentsByMatter,
  demoIntegrationConnections,
  demoInvites,
  demoMatterDocuments,
  demoMatterSummaries,
  demoMatters,
  demoMembers,
  demoModelTraces,
  demoModules,
  demoOpenWorkByMatter,
  demoOrganisation,
  demoPlaybookRules,
  demoPlaybooks,
  demoProviderModels,
  demoRecentDocuments,
  demoSavedSources,
  demoSessions,
  demoUser,
  demoUserAgentSettings,
} from './data'

type Scenario =
  | 'settings'
  | 'integrations'
  | 'home'
  | 'matters'
  | 'onboarding'
  | 'auth'
  | 'word-addin'
  | 'playbooks'

const SCENARIOS = [
  { value: 'settings' as const, label: 'Settings' },
  { value: 'integrations' as const, label: 'Integrations' },
  { value: 'home' as const, label: 'Home' },
  { value: 'matters' as const, label: 'Matters' },
  { value: 'onboarding' as const, label: 'Onboarding' },
  { value: 'auth' as const, label: 'Auth and access' },
  { value: 'word-addin' as const, label: 'Word add-in' },
  { value: 'playbooks' as const, label: 'Playbooks' },
]

type AuthView =
  | 'sign-in'
  | 'two-factor'
  | 'forgot'
  | 'reset'
  | 'request'
  | 'confirm'
  | 'accept'
  | 'setup'
  | 'host'

const AUTH_VIEWS = [
  { value: 'sign-in' as const, label: 'Sign in' },
  { value: 'two-factor' as const, label: 'Two-factor' },
  { value: 'forgot' as const, label: 'Forgot password' },
  { value: 'reset' as const, label: 'Reset password' },
  { value: 'request' as const, label: 'Request access' },
  { value: 'confirm' as const, label: 'Confirmation' },
  { value: 'accept' as const, label: 'Accept invite' },
  { value: 'setup' as const, label: 'Account setup' },
  { value: 'host' as const, label: 'Host sample' },
]

export function SettingsCatalogue() {
  const [scenario, setScenario] = useState<Scenario>('settings')
  const [settingsSection, setSettingsSection] =
    useState<SettingsSectionId>('account')
  const [authView, setAuthView] = useState<AuthView>('sign-in')
  const [mattersView, setMattersView] = useState<'directory' | 'detail'>(
    'directory',
  )
  const themeChoice = useThemeChoice()

  const [organisation, setOrganisation] =
    useState<SettingsOrganisation>(demoOrganisation)
  const [requireUpdates, setRequireUpdates] = useState(true)
  const [lifecycle, setLifecycle] = useState<{
    status: 'active' | 'pending_purge'
    deletedAt: string | null
    purgeAfter: string | null
    reason: string | null
  }>({ status: 'active', deletedAt: null, purgeAfter: null, reason: null })
  const [breakGlassSessions, setBreakGlassSessions] = useState<
    BreakGlassSession[]
  >(demoBreakGlassSessions)

  const [members, setMembers] = useState<OrganisationMember[]>(demoMembers)
  const [invites, setInvites] = useState<OrganisationInvite[]>(demoInvites)
  const [departedMembers, setDepartedMembers] =
    useState<DepartedMember[]>(demoDepartedMembers)
  const [modules, setModules] = useState<OrganisationModule[]>(demoModules)
  const [agentSettings, setAgentSettings] = useState(demoAgentSettings)
  const [userSettings, setUserSettings] = useState<UserAgentModelSettings>(
    demoUserAgentSettings,
  )
  const [agentConnections, setAgentConnections] =
    useState<AgentConnection[]>(demoAgentConnections)

  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(
    null,
  )
  const [integrationConnections, setIntegrationConnections] = useState<
    IntegrationConnection[]
  >(demoIntegrationConnections)
  const [identities, setIdentities] = useState<ChannelIdentity[]>(
    demoChannelIdentities,
  )
  const [savedSources, setSavedSources] =
    useState<SavedMatterSource[]>(demoSavedSources)
  const [playbooks, setPlaybooks] = useState<Playbook[]>(demoPlaybooks)
  const [playbookRules, setPlaybookRules] =
    useState<Record<string, PlaybookRule[]>>(demoPlaybookRules)
  const [compileError, setCompileError] = useState<string | null>(null)
  const [checklistDismissed, setChecklistDismissed] = useState(false)

  const settingsSections = settingsSectionsFor({
    hasOrganisation: true,
    role: 'owner',
    hasAgentEntitlement: true,
  })

  function updateAgentSettings(update: OrganisationAgentSettingsUpdate) {
    setAgentSettings((previous) => {
      const next = { ...previous }
      if (update.accessMode !== undefined) next.accessMode = update.accessMode
      if (update.strictLockdown !== undefined) {
        next.strictLockdown = update.strictLockdown
      }
      if (update.managedMatterOptOut !== undefined) {
        next.managedMatterOptOut = update.managedMatterOptOut
      }
      if (update.matterTextToModel !== undefined) {
        next.matterTextToModel = update.matterTextToModel
      }
      if (update.allowUserRoutes !== undefined) {
        next.allowUserRoutes = update.allowUserRoutes
      }
      if (update.userRoutesMatterText !== undefined) {
        next.userRoutesMatterText = update.userRoutesMatterText
      }
      if (update.model !== undefined) next.model = update.model
      if (update.thinking !== undefined) next.thinking = update.thinking
      if (update.key?.action === 'replace') {
        next.keyLastFour = update.key.value.slice(-4)
        next.keySetAt = '2026-12-24T09:30:00Z'
      } else if (update.key?.action === 'remove') {
        next.keyLastFour = null
        next.keySetAt = null
      }
      if (update.strictLockdown === true) next.accessMode = 'managed_eu'
      if (update.allowUserRoutes === false) next.userRoutesMatterText = false
      return next
    })
  }

  function renderSettingsSection() {
    switch (settingsSection) {
      case 'account':
        return (
          <AccountSection
            user={demoUser}
            sessions={demoSessions}
            currentSessionId="ses_current"
            onSaveProfile={() => undefined}
          />
        )
      case 'security':
        return (
          <SecuritySection
            enabled
            enabledAt={demoUser.twoFactorEnabledAt}
            setup={{
              totpURI:
                'otpauth://totp/Obiter:alex.morgan@harbourview.example?secret=SYNTHETICDEMO2FASECRET&issuer=Obiter',
              secret: 'SYNTHETICDEMO2FASECRET',
              backupCodes: [
                '4F2A-91BC-7D0E',
                'A83C-55F1-9B21',
                '7E4D-2A6F-C103',
                '91B7-D4E2-6A8F',
              ],
            }}
            backupCodes={[
              '4F2A-91BC-7D0E',
              'A83C-55F1-9B21',
              '7E4D-2A6F-C103',
              '91B7-D4E2-6A8F',
            ]}
          />
        )
      case 'preferences':
        return (
          <PreferencesSection
            themeChoice={themeChoice}
            onThemeChange={setAppTheme}
          />
        )
      case 'activity':
        return <MyActivitySection events={demoAuditEvents} />
      case 'organisation':
        return (
          <OrganisationSection
            user={demoUser}
            organisation={organisation}
            requireUpdates={requireUpdates}
            lifecycle={lifecycle}
            breakGlassSessions={breakGlassSessions}
            onRename={async (name) => {
              setOrganisation((current) => ({ ...current, name }))
            }}
            onRequireUpdatesChange={async (value) => {
              setRequireUpdates(value)
            }}
            onSoftDelete={async (reason) => {
              setLifecycle({
                status: 'pending_purge',
                deletedAt: '2026-12-24T09:30:00Z',
                purgeAfter: '2027-01-23T09:30:00Z',
                reason: reason || null,
              })
            }}
            onRestore={async () => {
              setLifecycle({
                status: 'active',
                deletedAt: null,
                purgeAfter: null,
                reason: null,
              })
            }}
            onStartBreakGlass={async (input) => {
              setBreakGlassSessions((current) => [
                {
                  id: `bg_${current.length + 1}`,
                  entityType: input.entityType,
                  entityId: input.entityId,
                  reason: input.reason,
                  startedAt: '2026-12-24T09:35:00Z',
                  endedAt: null,
                },
                ...current,
              ])
            }}
            onEndBreakGlass={async (sessionId) => {
              setBreakGlassSessions((current) =>
                current.map((session) =>
                  session.id === sessionId
                    ? { ...session, endedAt: '2026-12-24T09:45:00Z' }
                    : session,
                ),
              )
            }}
          />
        )
      case 'members':
        return (
          <MembersSection
            members={members}
            pendingInvites={invites}
            departedMembers={departedMembers}
            role="owner"
            selfId="usr_alex"
            onUpdateRole={(userId, role) => {
              setMembers((current) =>
                current.map((member) =>
                  member.id === userId ? { ...member, role } : member,
                ),
              )
            }}
            onUpdateModuleAccess={(userId, moduleId, effect) => {
              setMembers((current) =>
                current.map((member) => {
                  if (member.id !== userId) return member
                  const overrides = (member.moduleOverrides ?? []).filter(
                    (item) => item.moduleId !== moduleId,
                  )
                  if (effect !== 'inherit') {
                    overrides.push({ moduleId, effect })
                  }
                  return { ...member, moduleOverrides: overrides }
                }),
              )
            }}
            onRemoveMember={(member) => {
              setMembers((current) =>
                current.filter((item) => item.id !== member.id),
              )
            }}
            onInvite={async (input) => {
              setInvites((current) => [
                ...current,
                {
                  id: `inv_${current.length + 1}`,
                  email: input.email,
                  role: input.role,
                  createdAt: '2026-12-24T09:40:00Z',
                },
              ])
            }}
            onRevokeInvite={async (inviteId) => {
              setInvites((current) =>
                current.filter((invite) => invite.id !== inviteId),
              )
            }}
            onRestoreArchive={async (archiveId) => {
              setDepartedMembers((current) =>
                current.map((departure) => ({
                  ...departure,
                  archivedItems: departure.archivedItems.map((archive) =>
                    archive.id === archiveId
                      ? {
                          ...archive,
                          restoredAt: '2026-12-24T09:42:00Z',
                          status: 'restored',
                        }
                      : archive,
                  ),
                })),
              )
            }}
          />
        )
      case 'modules':
        return (
          <ModulesSection
            modules={modules}
            onUpdate={(moduleId, patch) => {
              setModules((current) =>
                current.map((item) => {
                  if (item.moduleId !== moduleId) return item
                  const next = { ...item }
                  if (patch.enabled !== undefined) {
                    next.status = patch.enabled ? 'active' : 'disabled'
                  }
                  if (patch.defaultMemberAccess !== undefined) {
                    next.defaultMemberAccess = patch.defaultMemberAccess
                  }
                  return next
                }),
              )
            }}
          />
        )
      case 'audit-log':
        return <AuditLogSection events={demoAuditEvents} />
      case 'model-traces':
        return <ModelTracesSection traces={demoModelTraces} />
      case 'integrations':
        return renderIntegrations()
      case 'agent':
        return (
          <AgentSection
            user={demoUser}
            organisation={organisation}
            settings={agentSettings}
            userSettings={userSettings}
            connections={agentConnections}
            providerModels={demoProviderModels}
            onUpdate={updateAgentSettings}
            onSaveModel={updateAgentSettings}
            onRemoveKey={() => {
              updateAgentSettings({ key: { action: 'remove' } })
            }}
            onUpdateUserSettings={async (next) => {
              setUserSettings(next)
            }}
            onTestConnection={() => undefined}
            onRefreshModels={() => undefined}
            onSaveConnection={async (connection) => {
              setAgentConnections((current) => [
                ...current.filter((item) => item.id !== connection.id),
                {
                  id: connection.id ?? `conn_${current.length + 1}`,
                  name: connection.name,
                  baseUrl: connection.baseUrl,
                  keyLastFour: connection.key?.slice(-4) ?? '1a2b',
                  modelIds: connection.modelIds ?? ['gpt-4.1-mini'],
                  supportsReasoningEffort: connection.supportsReasoningEffort,
                },
              ])
            }}
            onRemoveConnection={async (connectionId) => {
              setAgentConnections((current) =>
                current.filter((item) => item.id !== connectionId),
              )
            }}
          />
        )
    }
  }

  function renderIntegrations() {
    return (
      <IntegrationsSection
        integrations={INTEGRATIONS}
        selectedIntegrationId={selectedIntegration}
        onSelectIntegration={setSelectedIntegration}
        canManage
        organisationName={organisation.name}
        discordStatus={demoDiscordStatus}
        connected={demoConnectedIntegrations}
        connections={integrationConnections}
        identities={identities}
        onUpdateConnectionPolicy={(connectionId, readOnlyOverride) => {
          setIntegrationConnections((current) =>
            current.map((connection) =>
              connection.id === connectionId
                ? { ...connection, readOnlyOverride }
                : connection,
            ),
          )
        }}
        onRevokeConnection={(connectionId) => {
          setIntegrationConnections((current) =>
            current.map((connection) =>
              connection.id === connectionId
                ? {
                    ...connection,
                    status: 'revoked',
                    hasCredentials: false,
                  }
                : connection,
            ),
          )
        }}
        onCreateConnection={(input) => {
          setIntegrationConnections((current) => [
            ...current,
            {
              id: `ic_${current.length + 1}`,
              displayLabel: input.displayLabel,
              provider: input.provider as IntegrationProvider,
              scope: input.scope,
              status: 'connected',
              readOnlyOverride: input.readOnlyOverride,
              toolPolicy: { read: true },
              hasCredentials: true,
            },
          ])
        }}
        onDeleteIdentity={(identityId) => {
          setIdentities((current) =>
            current.filter((identity) => identity.id !== identityId),
          )
        }}
        onCreateIdentity={(input) => {
          setIdentities((current) => [
            ...current,
            { ...input, id: `ci_${current.length + 1}` },
          ])
        }}
      />
    )
  }

  const attentionSummary = attentionSummaryText({
    queue: demoAttentionItems.length,
    flagged: 2,
    reviews: 1,
    redactDecisions: 1,
    failed: 1,
  })

  const syntheticExportPack: MatterExportPack = {
    matterName: demoMatters[0]!.name,
    documents: demoMatterDocuments
      .filter((document) => document.matterId === demoMatters[0]!.id)
      .map((document) => ({
        documentId: document.id,
        filename: document.filename,
      })),
    redactionSchedule: [{ runId: 'rrun_441', status: 'finalised' }],
    verificationReport: [{ runId: 'vrun_552', status: 'completed' }],
    signatureAlgorithm: 'ed25519',
    keyId: 'obiter-export-2026',
    manifestSha256:
      '9c2f5a7b1d3e8f04a1b2c3d4e5f60718293a4b5c6d7e8f9012345678abcdef90',
  }

  return (
    <section className="catalogue-section" id="settings">
      <div className="catalogue-section__head">
        <h2>Settings and app-shell</h2>
        <p>
          Settings sections, auth and access screens, onboarding, home queue,
          matters, playbooks and governed integrations with synthetic firm data
          only. All components are presentation plus callbacks: auth, network,
          billing and storage stay in the app.
        </p>
      </div>

      <div className="catalogue-scenario-bar catalogue-settings-bar">
        <SegmentedControl<Scenario>
          label="Settings and app-shell scenarios"
          value={scenario}
          onValueChange={setScenario}
          options={SCENARIOS}
          className="catalogue-settings-tabs"
        />
        <span className="catalogue-small">
          Harbourview Legal LLP · alex.morgan@harbourview.example
        </span>
      </div>

      <div
        className="catalogue-settings-stage"
        id="settings-scenario-panel"
        role="tabpanel"
        aria-label={`${scenario} scenario`}
      >
        {scenario === 'settings' ? (
          <SettingsRouteView
            sections={settingsSections}
            current={settingsSection}
            onSelect={setSettingsSection}
            navLabel="Settings panel sections"
          >
            {renderSettingsSection()}
          </SettingsRouteView>
        ) : null}

        {scenario === 'integrations' ? (
          <div className="catalogue-settings-pane">{renderIntegrations()}</div>
        ) : null}

        {scenario === 'home' ? (
          <HomeRouteView
            eyebrow="Wednesday 24 December 2026"
            title="Good morning, Alex"
            description={attentionSummary}
            actions={
              <>
                <Button variant="secondary">New matter</Button>
                <Button variant="ghost">Search the law</Button>
              </>
            }
            attention={{
              items: demoAttentionItems.slice(0, 5),
              total: demoAttentionItems.length,
            }}
            recentDocuments={demoRecentDocuments}
            matters={demoMatterSummaries}
            totalMatters={demoMatters.length}
          />
        ) : null}

        {scenario === 'matters' ? (
          <div className="catalogue-settings-pane">
            <div className="catalogue-settings-subbar">
              <SegmentedControl
                label="Matters view"
                size="sm"
                value={mattersView}
                onValueChange={setMattersView}
                options={[
                  { value: 'directory' as const, label: 'Matters directory' },
                  { value: 'detail' as const, label: 'Matter detail' },
                ]}
              />
            </div>
            {mattersView === 'directory' ? (
              <MattersRouteView
                matters={demoMatters}
                documentsByMatter={demoDocumentsByMatter}
                openWork={demoOpenWorkByMatter}
                onOpenMatter={() => setMattersView('detail')}
              />
            ) : (
              <MatterRouteView
                matter={demoMatters[0]!}
                documents={demoMatterDocuments.filter(
                  (document) => document.matterId === demoMatters[0]!.id,
                )}
                openWork={demoOpenWorkByMatter.get(demoMatters[0]!.id) ?? null}
                sources={savedSources}
                isOwner
                exportPackEnabled
                onBack={() => setMattersView('directory')}
                onGenerateExportPack={async () => syntheticExportPack}
                onRemoveSource={(source) => {
                  setSavedSources((current) =>
                    current.filter((item) => item.id !== source.id),
                  )
                }}
              />
            )}
          </div>
        ) : null}

        {scenario === 'onboarding' ? (
          <div className="catalogue-settings-pane ob-settings-stack ob-settings-stack--loose">
            {checklistDismissed ? null : (
              <FirstRunChecklist
                steps={firstRunSteps('admin', {
                  hasInviteOrSecondMember: true,
                  hasMatter: true,
                  hasDocument: true,
                  hasVerificationRun: false,
                  hasRedactionRun: true,
                  hasRecentSearch: true,
                })}
                onDismiss={() => setChecklistDismissed(true)}
              />
            )}
            <PreferencesSection
              themeChoice={themeChoice}
              onThemeChange={setAppTheme}
            />
            <section aria-labelledby="welcome-guide-catalogue">
              <div className="ob-home-section-head">
                <h2
                  id="welcome-guide-catalogue"
                  className="ob-home-section-title"
                >
                  Welcome guide
                </h2>
                <span className="ob-settings-caption">
                  Shown in Preferences and the command palette
                </span>
              </div>
              <WelcomeGuideSteps />
            </section>
          </div>
        ) : null}

        {scenario === 'auth' ? (
          <div className="catalogue-settings-pane">
            <div className="catalogue-settings-subbar">
              <SegmentedControl
                label="Auth screens"
                size="sm"
                value={authView}
                onValueChange={setAuthView}
                options={AUTH_VIEWS}
                className="ob-settings-wrap"
              />
            </div>
            <div className="catalogue-settings-auth-frame">
              {authView === 'sign-in' ? (
                <SignInRouteView
                  embedded
                  initialMode="password"
                  initialEmail="alex.morgan@harbourview.example"
                  onPasswordSignIn={async () => ({
                    ok: true,
                    twoFactor: false,
                  })}
                  onForgotPassword={() => setAuthView('forgot')}
                  onRequestAccess={() => setAuthView('request')}
                />
              ) : null}
              {authView === 'two-factor' ? (
                <SignInTwoFactorView
                  embedded
                  onVerify={async () => ({ ok: true })}
                  onRestart={() => setAuthView('sign-in')}
                />
              ) : null}
              {authView === 'forgot' ? (
                <ForgotPasswordRouteView
                  embedded
                  onBackToSignIn={() => setAuthView('sign-in')}
                  onRequestReset={async () => ({ ok: true })}
                />
              ) : null}
              {authView === 'reset' ? (
                <ResetPasswordRouteView
                  embedded
                  onBackToSignIn={() => setAuthView('sign-in')}
                  onRequestNew={() => setAuthView('forgot')}
                />
              ) : null}
              {authView === 'request' ? (
                <RequestAccessRouteView
                  embedded
                  botCheckSiteKey="synthetic-site-key"
                  botCheckState={{
                    status: 'passed',
                    token: 'synthetic-bot-token',
                  }}
                  onSignIn={() => setAuthView('sign-in')}
                  onSubmit={() => undefined}
                />
              ) : null}
              {authView === 'confirm' ? (
                <RequestAccessConfirmRouteView
                  embedded
                  outcome={{ status: 'verified', next: 'sign_in' }}
                  onSignIn={() => setAuthView('sign-in')}
                  onRequestAgain={() => setAuthView('request')}
                />
              ) : null}
              {authView === 'accept' ? (
                <AcceptInviteRouteView
                  embedded
                  signedIn
                  token="synthetic-invite-token"
                  preview={{
                    organisationName: 'Harbourview Legal LLP',
                    invitedByName: 'Priya Shah',
                    invitedEmail: 'alex.morgan@harbourview.example',
                    matchesSessionEmail: true,
                  }}
                  onAccept={() => undefined}
                  onBackToSignIn={() => setAuthView('sign-in')}
                />
              ) : null}
              {authView === 'setup' ? (
                <AccessSetupRouteView
                  embedded
                  status="verified"
                  approvedEmail="alex.morgan@harbourview.example"
                />
              ) : null}
              {authView === 'host' ? <EmbedHostSampleComposition /> : null}
            </div>
          </div>
        ) : null}

        {scenario === 'word-addin' ? (
          <div className="catalogue-settings-pane">
            <WordAddinComposition />
          </div>
        ) : null}

        {scenario === 'playbooks' ? (
          <div className="catalogue-settings-pane">
            <PlaybooksRouteView
              playbooks={playbooks}
              rulesByPlaybook={playbookRules}
              error={compileError}
              onCompile={async (input) => {
                const id = `pb_${playbooks.length + 1}`
                setPlaybooks((current) => [
                  ...current,
                  {
                    id,
                    name: input.name,
                    jurisdiction: input.jurisdiction,
                    sourceFilename: input.sourceFilename,
                    description:
                      'Compiled demo playbook with synthetic clause rules.',
                    ruleCount: 2,
                  },
                ])
                setPlaybookRules((current) => ({
                  ...current,
                  [id]: [
                    {
                      id: `${id}_1`,
                      clauseArea: 'Limitation of liability',
                      severity: 'standard',
                      position: 'Cap liability at 12 months fees.',
                      guidance:
                        'Keep direct loss capped and exclude indirect loss.',
                      sourceReference: '§ 4.2',
                    },
                    {
                      id: `${id}_2`,
                      clauseArea: 'Termination',
                      severity: 'escalation',
                      position: 'Refer convenience termination.',
                      escalationOwner: 'Head of Commercial',
                      guidance:
                        'Refer any convenience termination request to the deal lead.',
                      sourceReference: 'Table 2',
                    },
                  ],
                }))
                setCompileError(null)
              }}
              onDelete={async (playbookId) => {
                setPlaybooks((current) =>
                  current.filter((playbook) => playbook.id !== playbookId),
                )
              }}
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}
