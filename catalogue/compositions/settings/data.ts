import type {
  AgentConnection,
  AgentModelSummary,
  AuditEvent,
  BreakGlassSession,
  ChannelIdentity,
  ConnectedIntegration,
  DepartedMember,
  DiscordBotPublicStatus,
  HomeAttentionItem,
  Integration,
  IntegrationConnection,
  MatterDocumentRecord,
  MatterOpenWork,
  MatterRecord,
  ModelCallTrace,
  OrganisationAgentSettings,
  OrganisationInvite,
  OrganisationMember,
  OrganisationModule,
  Playbook,
  PlaybookRule,
  SavedMatterSource,
  SettingsOrganisation,
  SettingsSession,
  SettingsUser,
  UserAgentModelSettings,
} from '@obiter/ui/settings'
import {
  INTEGRATIONS,
  integrationById,
  openWorkByMatter,
} from '@obiter/ui/settings'

export const demoUser: SettingsUser = {
  id: 'usr_alex',
  name: 'Alex Morgan',
  email: 'alex.morgan@harbourview.example',
  role: 'owner',
  twoFactorEnabled: true,
  twoFactorEnabledAt: '2026-10-04T09:12:00Z',
}

export const demoOrganisation: SettingsOrganisation = {
  id: 'org_harbourview',
  name: 'Harbourview Legal LLP',
  plan: 'private_beta',
}

export const demoSessions: SettingsSession[] = [
  {
    id: 'ses_current',
    token: 'tok_current_synthetic',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
    createdAt: '2026-12-21T08:10:00Z',
    updatedAt: '2026-12-24T08:45:00Z',
  },
  {
    id: 'ses_desktop',
    token: 'tok_desktop_synthetic',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Obiter/2.4 Electron/33.0',
    createdAt: '2026-12-18T14:30:00Z',
    updatedAt: '2026-12-23T17:20:00Z',
  },
  {
    id: 'ses_firefox',
    token: 'tok_firefox_synthetic',
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64; rv:134.0) Gecko/20100101 Firefox/134.0',
    createdAt: '2026-12-10T10:05:00Z',
    updatedAt: '2026-12-20T11:40:00Z',
  },
]

export const demoMembers: OrganisationMember[] = [
  {
    id: 'usr_alex',
    name: 'Alex Morgan',
    email: 'alex.morgan@harbourview.example',
    role: 'owner',
    licenceStatus: { status: 'verified' },
  },
  {
    id: 'usr_priya',
    name: 'Priya Shah',
    email: 'priya.shah@harbourview.example',
    role: 'admin',
    licenceStatus: { status: 'verified' },
    moduleOverrides: [{ moduleId: 'playbooks', effect: 'allow' }],
  },
  {
    id: 'usr_tom',
    name: 'Tom Okafor',
    email: 'tom.okafor@harbourview.example',
    role: 'member',
    licenceStatus: { status: 'verified' },
  },
  {
    id: 'usr_sofia',
    name: 'Sofia Reyes',
    email: 'sofia.reyes@harbourview.example',
    role: 'member',
    licenceStatus: { status: 'pending' },
    moduleOverrides: [{ moduleId: 'redact', effect: 'deny' }],
  },
  {
    id: 'usr_sam',
    name: 'Sam Whitfield',
    email: 'sam.whitfield@harbourview.example',
    role: 'member',
    licenceStatus: { status: 'unverified' },
  },
]

export const demoInvites: OrganisationInvite[] = [
  {
    id: 'inv_1',
    email: 'maya.lindqvist@harbourview.example',
    role: 'member',
    createdAt: '2026-12-20T09:15:00Z',
  },
  {
    id: 'inv_2',
    email: 'owen.bradley@harbourview.example',
    role: 'admin',
    createdAt: '2026-12-19T15:40:00Z',
  },
]

export const demoDepartedMembers: DepartedMember[] = [
  {
    id: 'dep_1',
    nameSnapshot: 'Daniel Mercer',
    emailSnapshot: 'daniel.mercer@harbourview.example',
    departedAt: '2026-12-08T16:20:00Z',
    archiveExpiresAt: '2027-01-07T16:20:00Z',
    transferredSharedCount: 4,
    archivedPrivateCount: 2,
    archivedItems: [
      {
        id: 'arc_1',
        entityType: 'document',
        itemLabel: 'Draft advice — Harbourview synthetic matter.docx',
        archivedAt: '2026-12-08T16:20:00Z',
        expiresAt: '2027-01-07T16:20:00Z',
        restoredAt: null,
        status: 'archived',
      },
      {
        id: 'arc_2',
        entityType: 'matter',
        itemLabel: 'Private research notes',
        archivedAt: '2026-12-08T16:20:00Z',
        expiresAt: '2027-01-07T16:20:00Z',
        restoredAt: null,
        status: 'archived',
      },
    ],
  },
]

export const demoModules: OrganisationModule[] = [
  {
    moduleId: 'matters',
    status: 'active',
    seatLimit: null,
    seatsUsed: 5,
    defaultMemberAccess: 'allow',
  },
  {
    moduleId: 'case_law',
    status: 'active',
    seatLimit: 5,
    seatsUsed: 4,
    defaultMemberAccess: 'allow',
  },
  {
    moduleId: 'legislation',
    status: 'active',
    seatLimit: 5,
    seatsUsed: 5,
    defaultMemberAccess: 'allow',
  },
  {
    moduleId: 'verify',
    status: 'active',
    seatLimit: 5,
    seatsUsed: 3,
    defaultMemberAccess: 'allow',
  },
  {
    moduleId: 'redact',
    status: 'active',
    seatLimit: 5,
    seatsUsed: 4,
    defaultMemberAccess: 'allow',
  },
  {
    moduleId: 'agent',
    status: 'trialing',
    seatLimit: 3,
    seatsUsed: 2,
    defaultMemberAccess: 'allow',
  },
  {
    moduleId: 'playbooks',
    status: 'active',
    seatLimit: null,
    seatsUsed: 2,
    defaultMemberAccess: 'deny',
  },
  {
    moduleId: 'tabular_review',
    status: 'disabled',
    seatLimit: null,
    seatsUsed: 0,
    defaultMemberAccess: 'deny',
  },
]

export const demoAuditEvents: AuditEvent[] = [
  {
    id: 'aud_1',
    action: 'document.version.created',
    surface: 'web',
    entityType: 'document_version',
    entityId: 'ver_0091',
    actorName: 'Alex Morgan',
    createdAt: '2026-12-24T09:10:00Z',
    beforeSha256: '41e8c9f0a2b7d4e6',
    afterSha256: '9c2f5a7b1d3e8f04',
    diffSummary: {
      versionNumber: 4,
      filename: 'Witness statement — Fenwick (synthetic).docx',
    },
  },
  {
    id: 'aud_2',
    action: 'member.module_access.updated',
    surface: 'web',
    entityType: 'member',
    entityId: 'usr_priya',
    actorName: 'Alex Morgan',
    createdAt: '2026-12-23T15:45:00Z',
    beforeSha256: null,
    afterSha256: null,
    diffSummary: { moduleId: 'playbooks', effect: 'allow' },
  },
  {
    id: 'aud_3',
    action: 'verification_run.completed',
    surface: 'desktop',
    entityType: 'verification_run',
    entityId: 'vrun_552',
    actorName: 'Priya Shah',
    createdAt: '2026-12-23T11:20:00Z',
    diffSummary: { flaggedCount: 2, reviewRequiredCount: 1 },
  },
  {
    id: 'aud_4',
    action: 'agent.connection.tested',
    surface: 'agent',
    entityType: 'agent_connection',
    entityId: 'conn_local_ollama',
    actorName: 'Tom Okafor',
    createdAt: '2026-12-22T17:05:00Z',
    diffSummary: { provider: 'ollama', ok: true, modelCount: 3 },
  },
  {
    id: 'aud_5',
    action: 'invite.sent',
    surface: 'web',
    entityType: 'invite',
    entityId: 'inv_1',
    actorName: 'Alex Morgan',
    createdAt: '2026-12-20T09:15:00Z',
    diffSummary: {
      role: 'member',
      email: 'maya.lindqvist@harbourview.example',
    },
  },
  {
    id: 'aud_6',
    action: 'redaction_run.finalised',
    surface: 'word_addin',
    entityType: 'redaction_run',
    entityId: 'rrun_441',
    actorName: 'Sofia Reyes',
    createdAt: '2026-12-19T13:30:00Z',
    diffSummary: { redactedCount: 12, keptCount: 3, totalSpans: 15 },
  },
  {
    id: 'aud_7',
    action: 'matter.title.viewed',
    surface: 'api',
    entityType: 'matter',
    entityId: 'redacted:private-matter',
    actorName: 'Priya Shah',
    createdAt: '2026-12-18T08:50:00Z',
    diffSummary: { title: 'Redacted', redacted: true },
  },
]

export const demoModelTraces: ModelCallTrace[] = [
  {
    id: 'tr_1',
    moduleId: 'agent',
    operation: 'answer_question',
    provider: 'anthropic',
    model: 'claude-sonnet-4-5',
    routeOwner: 'managed_eu',
    outcome: 'ok',
    inputDataClass: 'licensed_case_law',
    outputDataClass: 'licensed_case_law',
    inputTokens: 2480,
    outputTokens: 640,
    cachedTokens: 860,
    latencyMs: 1840,
    costMicros: 11250,
    createdAt: '2026-12-24T08:58:00Z',
    promptSha256: '4a1c9f0b2d6e8a305f7c91b4d2e6a803',
    outputSha256: 'b7e2d4a91c0f3856e2a4d7b1f9c3e6a0',
    evidenceIds: ['case-law-1:p:7', 'legislation-1:s:4'],
    pseudonymMapId: 'pmap_204',
    pseudonymised: true,
    fallbackUsed: false,
    verificationPassed: true,
    refusalCode: null,
    errorCode: null,
  },
  {
    id: 'tr_2',
    moduleId: 'verify',
    operation: 'check_citations',
    provider: 'openai-compatible',
    model: 'gpt-4.1-mini',
    routeOwner: 'org_byok',
    outcome: 'ok',
    inputDataClass: 'matter_private',
    outputDataClass: 'matter_private',
    inputTokens: 6120,
    outputTokens: 920,
    cachedTokens: 0,
    latencyMs: 2260,
    costMicros: 4870,
    createdAt: '2026-12-23T11:18:00Z',
    promptSha256: 'e8d2c0a94f1b7c36a5d2e8f104c9b7a3',
    outputSha256: '1f6a9c2e8b4d7053c9a2e6f8d1b4c7a0',
    evidenceIds: ['case-law-2:p:14'],
    pseudonymMapId: null,
    pseudonymised: false,
    fallbackUsed: false,
    verificationPassed: false,
    refusalCode: null,
    errorCode: null,
  },
  {
    id: 'tr_3',
    moduleId: 'redact',
    operation: 'detect_spans',
    provider: 'ollama',
    model: 'qwen2.5:7b-instruct',
    routeOwner: 'local_ollama',
    outcome: 'ok',
    inputDataClass: 'matter_private',
    outputDataClass: 'matter_private',
    inputTokens: 1840,
    outputTokens: 320,
    cachedTokens: 0,
    latencyMs: 940,
    costMicros: 0,
    createdAt: '2026-12-23T09:42:00Z',
    promptSha256: '7c3a5e9d1f2b8046c5a7e9d1f3b5c7a9',
    outputSha256: '2d4f6a8c0e2b1357d4f6a8c0e2b4d6f8',
    evidenceIds: [],
    pseudonymMapId: null,
    pseudonymised: false,
    fallbackUsed: false,
    verificationPassed: null,
    refusalCode: null,
    errorCode: null,
  },
  {
    id: 'tr_4',
    moduleId: 'case_law',
    operation: 'summarise_judgment',
    provider: 'anthropic',
    model: 'claude-sonnet-4-5',
    routeOwner: 'user_byok',
    outcome: 'refused',
    inputDataClass: 'licensed_case_law',
    outputDataClass: 'licensed_case_law',
    inputTokens: 9210,
    outputTokens: 120,
    cachedTokens: 2040,
    latencyMs: 620,
    costMicros: 1840,
    createdAt: '2026-12-22T16:30:00Z',
    promptSha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90',
    outputSha256: null,
    evidenceIds: [],
    pseudonymMapId: null,
    pseudonymised: false,
    fallbackUsed: false,
    verificationPassed: null,
    refusalCode: 'copyright_limitation',
    errorCode: null,
  },
]

export const demoAgentSettings: OrganisationAgentSettings = {
  accessMode: 'managed_eu',
  strictLockdown: false,
  managedMatterOptOut: true,
  model: {
    provider: 'anthropic',
    modelId: 'claude-sonnet-4-5',
    snapshot: null,
    baseUrl: null,
  },
  keyLastFour: '4f2a',
  keySetAt: '2026-11-02T10:30:00Z',
  thinking: 'medium',
  matterTextToModel: false,
  allowUserRoutes: true,
  userRoutesMatterText: false,
  monthlyUsage: {
    periodYm: '2026-12',
    usedMicros: 64_500_000,
    reservedMicros: 4_200_000,
    capMicros: 150_000_000,
  },
}

export const demoProviderModels: AgentModelSummary[] = [
  {
    id: 'claude-sonnet-4-5',
    label: 'Claude Sonnet 4.5',
    thinkingLevels: ['off', 'low', 'medium', 'high'],
  },
  {
    id: 'claude-haiku-4-5',
    label: 'Claude Haiku 4.5',
    thinkingLevels: ['off', 'low', 'medium'],
  },
]

export const demoUserAgentSettings: UserAgentModelSettings = {
  provider: 'ollama',
  model: 'qwen2.5:7b-instruct',
  baseUrl: 'http://127.0.0.1:11434/v1',
  keyConfigured: false,
}

export const demoAgentConnections: AgentConnection[] = [
  {
    id: 'conn_demo',
    name: 'Harbourview OpenAI-compatible gateway',
    baseUrl: 'https://models.harbourview.example/v1',
    keyLastFour: '9b3c',
    modelIds: ['gpt-4.1-mini', 'gpt-4.1'],
    modelCount: 2,
  },
  {
    id: 'conn_local',
    name: 'Private Ollama network',
    baseUrl: 'http://127.0.0.1:11434/v1',
    keyLastFour: '',
    modelIds: ['qwen2.5:7b-instruct', 'llama3.1:8b-instruct'],
    modelCount: 2,
  },
]

export const demoDiscordStatus: DiscordBotPublicStatus = {
  available: true,
  botName: 'Heilbron',
  primaryCommand: 'ask',
  activityEnabled: true,
  inviteUrl: 'https://discord.example/oauth2/authorize?client_id=synthetic',
}

export const demoIntegrationConnections: IntegrationConnection[] = [
  {
    id: 'ic_1',
    displayLabel: 'Microsoft 365 Outlook',
    provider: 'microsoft_365',
    scope: 'org',
    status: 'connected',
    readOnlyOverride: true,
    toolPolicy: { read_mail: true, draft_reply: false },
    hasCredentials: true,
  },
  {
    id: 'ic_2',
    displayLabel: 'Practice MCP server',
    provider: 'custom_mcp',
    scope: 'personal',
    status: 'connected',
    readOnlyOverride: false,
    toolPolicy: { read_matters: true, log_time: true },
    hasCredentials: true,
  },
  {
    id: 'ic_3',
    displayLabel: 'IMAP archive',
    provider: 'imap_smtp',
    scope: 'personal',
    status: 'revoked',
    readOnlyOverride: true,
    toolPolicy: { read_mail: false },
    hasCredentials: false,
  },
]

export const demoChannelIdentities: ChannelIdentity[] = [
  {
    id: 'ci_1',
    platform: 'slack',
    externalHandle: '@alex.morgan',
    externalTenantId: 'T-HARBOURVIEW-01',
    externalUserId: 'U-ALEX-204',
  },
  {
    id: 'ci_2',
    platform: 'discord',
    externalHandle: 'alexmorgan#0',
    externalTenantId: 'G-HARBOURVIEW-07',
    externalUserId: 'D-ALEX-118',
  },
]

const demoIntegration = (id: string): Integration => {
  const integration = integrationById(id)
  if (!integration) throw new Error(`Missing demo integration ${id}`)
  return integration
}

export const demoConnectedIntegrations: ConnectedIntegration[] = [
  {
    integration: demoIntegration('discord'),
    facts: ['Heilbron', '/ask · /map', 'Discord Activity'],
  },
]

export const demoMatters: MatterRecord[] = [
  {
    id: 'mat_1',
    name: 'Foxglove Logistics Ltd',
    clientReference: 'FG-1042',
    description:
      'Review of a carrier liability exclusion clause in a synthetic haulage contract.',
    primaryJurisdiction: 'England and Wales',
    legalDomains: ['Commercial', 'Transport'],
    status: 'active',
    createdAt: '2026-11-12T09:00:00Z',
    updatedAt: '2026-12-24T09:10:00Z',
    createdBy: 'usr_alex',
  },
  {
    id: 'mat_2',
    name: 'Harrowgate Housing Association',
    clientReference: 'HHA-221',
    description:
      'Employment and procurement review for a synthetic housing association.',
    primaryJurisdiction: 'England and Wales',
    legalDomains: ['Employment', 'Public law'],
    status: 'active',
    createdAt: '2026-12-01T11:30:00Z',
    updatedAt: '2026-12-23T15:40:00Z',
    createdBy: 'usr_priya',
  },
  {
    id: 'mat_3',
    name: 'Meadowbank Foods Ltd',
    clientReference: 'MF-088',
    description:
      'Supply agreement and labelling compliance review (synthetic).',
    primaryJurisdiction: 'England and Wales',
    legalDomains: ['Commercial', 'Regulatory'],
    status: 'active',
    createdAt: '2026-10-20T14:00:00Z',
    updatedAt: '2026-12-20T11:20:00Z',
    createdBy: 'usr_alex',
  },
  {
    id: 'mat_4',
    name: 'Trellis & Co (Synthetic)',
    clientReference: 'TC-014',
    description: 'Synthetic professional negligence claim for training.',
    primaryJurisdiction: 'England and Wales',
    legalDomains: ['Dispute resolution'],
    status: 'active',
    createdAt: '2026-09-05T10:00:00Z',
    updatedAt: '2026-12-15T16:45:00Z',
    createdBy: 'usr_tom',
  },
]

export const demoMatterDocuments: MatterDocumentRecord[] = [
  {
    id: 'doc_1',
    matterId: 'mat_1',
    filename: 'witness-statement-fenwick-synthetic.docx',
    displayName: 'Witness statement — Fenwick (synthetic).docx',
    currentVersion: {
      id: 'ver_0091',
      versionNumber: 4,
      createdAt: '2026-12-24T09:10:00Z',
      updatedAt: '2026-12-24T09:10:00Z',
      redaction: null,
    },
  },
  {
    id: 'doc_2',
    matterId: 'mat_1',
    filename: 'haulage-terms-synthetic.pdf',
    displayName: 'Haulage terms — synthetic.pdf',
    currentVersion: {
      id: 'ver_0088',
      versionNumber: 2,
      createdAt: '2026-12-18T16:25:00Z',
      updatedAt: '2026-12-19T09:05:00Z',
      redaction: { status: 'accepted' },
    },
  },
  {
    id: 'doc_3',
    matterId: 'mat_2',
    filename: 'grievance-summary-synthetic.docx',
    displayName: 'Grievance summary (synthetic).docx',
    currentVersion: {
      id: 'ver_0085',
      versionNumber: 1,
      createdAt: '2026-12-20T10:15:00Z',
      updatedAt: '2026-12-20T10:15:00Z',
      redaction: null,
    },
  },
  {
    id: 'doc_4',
    matterId: 'mat_3',
    filename: 'supply-agreement-synthetic.docx',
    displayName: 'Supply agreement (synthetic).docx',
    currentVersion: {
      id: 'ver_0081',
      versionNumber: 3,
      createdAt: '2026-12-15T12:00:00Z',
      updatedAt: '2026-12-15T12:00:00Z',
      redaction: { status: 'accepted' },
    },
  },
]

export const demoDocumentsByMatter = new Map<
  string,
  readonly MatterDocumentRecord[]
>([
  ['mat_1', demoMatterDocuments.filter((doc) => doc.matterId === 'mat_1')],
  ['mat_2', demoMatterDocuments.filter((doc) => doc.matterId === 'mat_2')],
  ['mat_3', demoMatterDocuments.filter((doc) => doc.matterId === 'mat_3')],
  ['mat_4', []],
])

export const demoAttentionItems: HomeAttentionItem[] = [
  {
    id: 'att_1',
    kind: 'verify_flagged',
    runId: 'vrun_552',
    matterId: 'mat_1',
    matterName: 'Foxglove Logistics Ltd',
    matterReference: 'FG-1042',
    documentId: 'doc_1',
    filename: 'Witness statement — Fenwick (synthetic).docx',
    waitingSince: '2026-12-23T11:20:00Z',
    flaggedCount: 2,
    reviewRequiredCount: 1,
    failureCode: null,
  },
  {
    id: 'att_2',
    kind: 'redact_decision',
    runId: 'rrun_441',
    matterId: 'mat_2',
    matterName: 'Harrowgate Housing Association',
    matterReference: 'HHA-221',
    documentId: 'doc_3',
    filename: 'Grievance summary (synthetic).docx',
    waitingSince: '2026-12-23T09:00:00Z',
    undecidedCount: 4,
    totalSpans: 12,
    redactedCount: 6,
    keptCount: 2,
  },
  {
    id: 'att_3',
    kind: 'verify_review',
    runId: 'vrun_549',
    matterId: 'mat_3',
    matterName: 'Meadowbank Foods Ltd',
    matterReference: 'MF-088',
    documentId: 'doc_4',
    filename: 'Supply agreement (synthetic).docx',
    waitingSince: '2026-12-22T14:30:00Z',
    flaggedCount: 0,
    reviewRequiredCount: 1,
    failureCode: null,
  },
  {
    id: 'att_4',
    kind: 'redact_failed',
    runId: 'rrun_439',
    matterId: 'mat_4',
    matterName: 'Trellis & Co (Synthetic)',
    matterReference: 'TC-014',
    filename: 'Claim summary (synthetic).pdf',
    waitingSince: '2026-12-21T10:10:00Z',
  },
]

export const demoOpenWorkByMatter: Map<string, MatterOpenWork> =
  openWorkByMatter(demoAttentionItems)

export const demoRecentDocuments = demoMatterDocuments
  .filter((document) => document.currentVersion)
  .map((document) => {
    const matter = demoMatters.find((item) => item.id === document.matterId)!
    const version = document.currentVersion!
    return {
      documentId: document.id,
      matterId: document.matterId,
      matterName: matter.name,
      filename: document.displayName ?? document.filename,
      updatedAt: version.updatedAt,
      redaction: version.redaction ?? null,
      versionCreatedAt: version.createdAt,
    }
  })

export const demoMatterSummaries = demoMatters.slice(0, 3).map((matter) => ({
  id: matter.id,
  name: matter.name,
  clientReference: matter.clientReference,
  updatedAt: matter.updatedAt,
  documentCount: demoDocumentsByMatter.get(matter.id)?.length ?? 0,
}))

export const demoSavedSources: SavedMatterSource[] = [
  {
    id: 'src_1',
    kind: 'case_law',
    sourceId: 'case-law-1',
    title: 'Foxglove Logistics Ltd v Harrowgate HA (Synthetic)',
    citation: '[2026] EWHC 114 (Synthetic)',
  },
  {
    id: 'src_2',
    kind: 'legislation',
    sourceId: 'legislation-1',
    title: 'Carriage of Goods by Road Act 1965 (Synthetic extract)',
    citation: 's. 4',
  },
  {
    id: 'src_3',
    kind: 'case_law',
    sourceId: 'case-law-2',
    title: 'Meadowbank Foods Ltd v Trellis & Co (Synthetic)',
    citation: '[2025] EWCA Civ 42 (Synthetic)',
  },
]

export const demoBreakGlassSessions: BreakGlassSession[] = [
  {
    id: 'bg_1',
    entityType: 'matter',
    entityId: 'mat_1',
    reason: 'Synthetic compliance audit ref #2026-44',
    startedAt: '2026-12-22T09:30:00Z',
    endedAt: '2026-12-22T09:55:00Z',
  },
]

export const demoPlaybooks: Playbook[] = [
  {
    id: 'pb_1',
    name: 'Commercial supply agreements (synthetic)',
    description:
      'Review positions for a synthetic commercial supply agreement, grounded in the firm guide.',
    jurisdiction: 'England and Wales',
    sourceFilename: 'Commercial-Supply-Guide-2026.pdf',
    ruleCount: 5,
  },
  {
    id: 'pb_2',
    name: 'SaaS reseller guide (synthetic)',
    description:
      'Fallback and escalation positions for a synthetic SaaS reseller negotiation.',
    jurisdiction: 'England and Wales',
    sourceFilename: 'SaaS-Reseller-Playbook.md',
    ruleCount: 3,
  },
]

export const demoPlaybookRules: Record<string, PlaybookRule[]> = {
  pb_1: [
    {
      id: 'r1',
      clauseArea: 'Limitation of liability',
      severity: 'standard',
      position: 'Cap aggregate liability at 12 months fees.',
      escalationOwner: 'Head of Commercial',
      guidance:
        'Cap direct loss at fees paid in the preceding 12 months and exclude indirect loss.',
      sampleClause:
        'The Supplier’s total aggregate liability shall not exceed the fees paid in the twelve months preceding the claim.',
      sourceReference: '§ 4.2',
    },
    {
      id: 'r2',
      clauseArea: 'Limitation of liability',
      severity: 'fallback',
      position: '24 months fees for enterprise tiers.',
      escalationOwner: null,
      guidance:
        'Accept a 24-month cap only where the customer commits to a three-year term.',
      sourceReference: '§ 4.2.1',
    },
    {
      id: 'r3',
      clauseArea: 'Indemnities',
      severity: 'unacceptable',
      position: 'Uncapped IP infringement indemnity.',
      escalationOwner: 'Risk partner',
      guidance:
        'Do not accept uncapped indemnities. Require an aggregate cap and exclusions for modifications.',
      sourceReference: '§ 5.4',
    },
    {
      id: 'r4',
      clauseArea: 'Termination',
      severity: 'escalation',
      position: 'Termination for convenience on 30 days’ notice.',
      escalationOwner: 'Head of Commercial',
      guidance:
        'Refer any customer request for convenience termination to the deal lead.',
      sourceReference: 'Table 2, row 3',
    },
    {
      id: 'r5',
      clauseArea: 'Payment terms',
      severity: 'standard',
      position: 'Monthly in advance, 30 days from invoice.',
      escalationOwner: null,
      guidance:
        'Standard billing is monthly in advance. Annual prepay is the fallback.',
      sourceReference: '§ 3.1',
    },
  ],
  pb_2: [
    {
      id: 'r6',
      clauseArea: 'Data processing',
      severity: 'standard',
      position: 'Use customer data only to provide the service.',
      guidance:
        'Keep the data processing schedule aligned to the service scope.',
      sourceReference: '§ 8.1',
    },
    {
      id: 'r7',
      clauseArea: 'Uptime service level',
      severity: 'fallback',
      position: '99.9% monthly uptime with service credits.',
      escalationOwner: 'CTO',
      guidance:
        'Service credits are the sole remedy. Refer bespoke SLAs to the CTO.',
      sourceReference: 'Table 1',
    },
    {
      id: 'r8',
      clauseArea: 'Audit rights',
      severity: 'escalation',
      position: 'Annual audit on reasonable notice.',
      escalationOwner: 'Risk partner',
      guidance:
        'Accept one annual audit on 30 days’ notice during business hours.',
      sourceReference: '§ 10.3',
    },
  ],
}

export const demoAgentConnectionsResult = ''

export { INTEGRATIONS }
