export type UserRole = 'owner' | 'admin' | 'member'

export type ModuleId =
  | 'matters'
  | 'legislation'
  | 'case_law'
  | 'authority_map'
  | 'verify'
  | 'redact'
  | 'agent'
  | 'word_addin'
  | 'inbox'
  | 'playbooks'
  | 'tabular_review'

export type ModuleInstallStatus =
  'active' | 'trialing' | 'past_due' | 'grace' | 'disabled'

export type DefaultMemberAccess = 'allow' | 'deny'
export type MemberModuleEffect = 'inherit' | 'allow' | 'deny'

export interface MemberModuleOverride {
  moduleId: ModuleId
  effect: MemberModuleEffect
}

export interface SettingsUser {
  id: string
  name: string
  email: string
  role?: UserRole | null
  twoFactorEnabled?: boolean
  twoFactorEnabledAt?: string | null
}

export interface SettingsOrganisation {
  id: string
  name: string
  plan?: string
}

export interface SettingsSession {
  id: string
  token: string
  userAgent: string | null
  createdAt: string
  updatedAt: string
}

export interface LicenceStatus {
  status: 'verified' | 'pending' | 'expired' | 'revoked' | 'unverified'
}

export interface OrganisationMember {
  id: string
  name: string
  email: string
  role: UserRole
  licenceStatus?: LicenceStatus | null
  moduleOverrides?: MemberModuleOverride[] | null
}

export interface OrganisationInvite {
  id: string
  email: string
  role: UserRole
  createdAt: string
}

export interface DepartedArchiveItem {
  id: string
  entityType: string
  itemLabel: string
  archivedAt: string
  expiresAt: string
  restoredAt: string | null
  status?: 'archived' | 'restored' | 'expired'
}

export interface DepartedMember {
  id: string
  nameSnapshot: string
  emailSnapshot: string
  departedAt: string
  archiveExpiresAt: string
  transferredSharedCount: number
  archivedPrivateCount: number
  archivedItems: DepartedArchiveItem[]
}

export interface OrganisationModule {
  moduleId: ModuleId
  status: ModuleInstallStatus
  seatLimit: number | null
  seatsUsed: number
  defaultMemberAccess: DefaultMemberAccess
}

export type AuditSurface =
  'web' | 'desktop' | 'word_addin' | 'agent' | 'inbox' | 'api' | 'staff'

export type AuditEntityType =
  | 'organisation'
  | 'organisation_module'
  | 'member'
  | 'invite'
  | 'matter'
  | 'document'
  | 'document_version'
  | 'comment'
  | 'redaction_run'
  | 'verification_run'
  | 'agent_session'
  | 'agent_connection'
  | 'email_message'
  | 'auth'
  | 'billing'

export type AuditDiffValue = string | number | boolean | null

export interface AuditEvent {
  id: string
  action: string
  surface: AuditSurface
  entityType: AuditEntityType
  entityId: string
  actorName?: string | null
  actorUserId?: string | null
  createdAt: string
  beforeSha256?: string | null
  afterSha256?: string | null
  diffSummary?: Record<string, AuditDiffValue> | null
}

export type ModelTraceRouteOwner =
  'managed_eu' | 'org_byok' | 'user_byok' | 'local_ollama'

export type ModelTraceOutcome =
  'ok' | 'refused' | 'error' | 'timeout' | 'cancelled'

export type ModelTraceDataClass =
  'legislation' | 'licensed_case_law' | 'matter_private' | 'external_untrusted'

export interface ModelCallTrace {
  id: string
  moduleId: ModuleId
  operation: string
  provider: string
  model: string
  routeOwner: ModelTraceRouteOwner
  outcome: ModelTraceOutcome
  inputDataClass: ModelTraceDataClass
  outputDataClass: ModelTraceDataClass
  inputTokens: number
  outputTokens: number
  cachedTokens: number
  latencyMs: number
  costMicros: number
  createdAt: string
  promptSha256: string
  outputSha256: string | null
  evidenceIds: string[]
  pseudonymMapId: string | null
  pseudonymised: boolean
  fallbackUsed: boolean
  verificationPassed: boolean | null
  refusalCode: string | null
  errorCode: string | null
}

export type AgentAccessMode = 'managed_eu' | 'byok' | 'disabled'
export type AgentProvider = 'anthropic' | 'openai_compatible' | 'ollama'
export type AgentSessionProvider = 'anthropic' | 'openai_compatible' | 'ollama'
export type AgentThinkingLevel = 'off' | 'low' | 'medium' | 'high'

export interface AgentMonthlyUsage {
  periodYm: string
  usedMicros: number
  reservedMicros: number
  capMicros: number
}

export interface OrganisationAgentModel {
  provider: AgentProvider
  modelId: string
  snapshot: string | null
  baseUrl: string | null
}

export interface OrganisationAgentSettings {
  accessMode?: AgentAccessMode
  strictLockdown?: boolean
  managedMatterOptOut?: boolean
  model?: OrganisationAgentModel | null
  keyLastFour?: string | null
  keySetAt?: string | null
  thinking?: AgentThinkingLevel
  matterTextToModel: boolean
  allowUserRoutes: boolean
  userRoutesMatterText: boolean
  monthlyUsage?: AgentMonthlyUsage
}

export interface OrganisationAgentSettingsUpdate {
  accessMode?: AgentAccessMode
  strictLockdown?: boolean
  managedMatterOptOut?: boolean
  matterTextToModel?: boolean
  allowUserRoutes?: boolean
  userRoutesMatterText?: boolean
  model?: OrganisationAgentModel | null
  thinking?: AgentThinkingLevel
  key?: { action: 'replace'; value: string } | { action: 'remove' } | undefined
}

export interface UserAgentModelSettings {
  provider: AgentSessionProvider
  model: string
  baseUrl?: string | null
  keyConfigured: boolean
}

export interface AgentConnectionModel {
  id: string
  name?: string | null
}

export interface AgentConnection {
  id: string
  name: string
  baseUrl: string
  keyLastFour: string
  modelIds: string[]
  modelCount?: number
  supportsReasoningEffort?: boolean
}

export type IntegrationGroupId =
  | 'team-chat'
  | 'email-calendar'
  | 'documents'
  | 'practice'
  | 'signing'
  | 'public-sources'

export type IntegrationIconId =
  | 'channel'
  | 'mention'
  | 'post-update'
  | 'direct-message'
  | 'read-mail'
  | 'draft'
  | 'attachment'
  | 'diary'
  | 'find-time'
  | 'deadline'
  | 'files'
  | 'save'
  | 'index'
  | 'matter'
  | 'time'
  | 'task'
  | 'envelope'
  | 'signature'
  | 'company'
  | 'filing'
  | 'title'
  | 'title-plan'
  | 'notice'
  | 'search'
  | 'watch'
  | 'legislation'
  | 'commencement'

export type IntegrationMarkKey =
  | 'slack'
  | 'googlechat'
  | 'discord'
  | 'gmail'
  | 'googlecalendar'
  | 'googledrive'
  | 'dropbox'
  | 'box'
  | 'docusign'
  | 'adobe'

export interface IntegrationCapability {
  title: string
  description: string
  icon: IntegrationIconId
}

export type IntegrationVisual =
  | { kind: 'mark'; key: IntegrationMarkKey }
  | { kind: 'lettermark'; letters: string; hex: string }

export type IntegrationLifecycle = 'available' | 'planned'
export type IntegrationStatus = 'connected' | IntegrationLifecycle | 'checking'

export interface Integration {
  id: string
  name: string
  group: IntegrationGroupId
  status: IntegrationLifecycle
  summary: string
  description: string
  visual: IntegrationVisual
  capabilities: readonly IntegrationCapability[]
  dataLeaves: string
  leaves: string
}

export interface DiscordBotPublicStatus {
  available: boolean
  botName: string
  primaryCommand: string
  activityEnabled: boolean
  inviteUrl: string | null
}

export type ChannelPlatform = 'slack' | 'teams' | 'discord'
export type IntegrationConnectionScope = 'personal' | 'org'
export type IntegrationProvider =
  'microsoft_365' | 'slack' | 'imap_smtp' | 'custom_mcp'

export interface IntegrationConnection {
  id: string
  displayLabel: string
  provider: IntegrationProvider
  scope: IntegrationConnectionScope
  status: 'connected' | 'error' | 'revoked'
  readOnlyOverride: boolean
  toolPolicy: Record<string, boolean>
  hasCredentials: boolean
}

export interface ChannelIdentity {
  id: string
  platform: ChannelPlatform
  externalHandle: string
  externalTenantId: string
  externalUserId: string
}

export interface MatterRecord {
  id: string
  name: string
  clientReference: string
  description?: string | null
  primaryJurisdiction: string
  legalDomains: string[]
  status: 'active' | 'archived' | 'deleted'
  createdAt: string
  updatedAt: string
  createdBy?: string
}

export interface MatterDocumentRecord {
  id: string
  matterId: string
  filename: string
  displayName?: string
  currentVersion: {
    id: string
    versionNumber: number
    createdAt: string
    updatedAt: string
    redaction?: { status: string } | null
  } | null
}

export interface MatterOpenWork {
  flaggedFindings: number
  reviewFindings: number
  redactionDecisions: number
  failed: number
  total: number
}

export interface MatterRow {
  matter: MatterRecord
  lastActivity: string
  documentCount: number | null
  openWork: MatterOpenWork | null
}

export type HomeAttentionKind =
  | 'verify_flagged'
  | 'verify_review'
  | 'redact_decision'
  | 'verify_failed'
  | 'redact_failed'

export interface HomeAttentionItem {
  id: string
  kind: HomeAttentionKind
  runId: string
  matterId: string | null
  matterName: string | null
  matterReference: string | null
  documentId?: string
  filename: string | null
  waitingSince: string
  flaggedCount?: number
  reviewRequiredCount?: number
  failureCode?: string | null
  undecidedCount?: number | null
  totalSpans?: number | null
  redactedCount?: number | null
  keptCount?: number | null
}

export interface HomeAttentionSummary {
  queue: number
  total: number
  verify: number
  redact: number
  flagged: number
  redactDecisions: number
  reviews: number
  failed: number
}

export interface RecentDocument {
  documentId: string
  matterId: string
  matterName: string
  filename: string
  updatedAt: string
  redaction: { status: string } | null
  versionCreatedAt: string
}

export interface MatterSummary {
  id: string
  name: string
  clientReference: string
  updatedAt: string
  documentCount: number | null
}

export interface Playbook {
  id: string
  name: string
  description?: string | null
  jurisdiction?: string | null
  sourceFilename?: string | null
  ruleCount: number
}

export type PlaybookRuleSeverity =
  'standard' | 'fallback' | 'unacceptable' | 'escalation'

export interface PlaybookRule {
  id: string
  clauseArea: string
  severity: PlaybookRuleSeverity
  position: string
  escalationOwner?: string | null
  guidance: string
  sampleClause?: string | null
  sourceReference: string
}

export interface SavedMatterSource {
  id: string
  kind: 'case_law' | 'legislation'
  sourceId: string
  title: string
  citation?: string | null
}

export interface MatterExportPack {
  matterName: string
  documents: readonly { documentId?: string; filename?: string }[]
  redactionSchedule: readonly unknown[]
  verificationReport: readonly unknown[]
  signatureAlgorithm?: 'ed25519' | null
  keyId?: string | null
  manifestSha256: string
}
