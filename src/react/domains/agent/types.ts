export type AgentThinkingLevel = 'off' | 'low' | 'medium' | 'high'

export type AgentProvider =
  'anthropic' | 'openai' | 'gemini' | 'openai_compatible' | 'ollama'

export interface AgentAvailableModel {
  id: string
  provider: AgentProvider
  group?: string
  label: string
  description: string
  thinkingLevels: AgentThinkingLevel[]
  defaultThinking: AgentThinkingLevel
}

export interface AgentCorpusParagraphEvidence {
  kind: 'corpus_paragraph'
  evidenceId: string
  authorityId: string
  title: string
  neutralCitation: string | null
  paragraphNumber: number
}

export interface AgentCaseLawParagraphEvidence {
  kind: 'case_law_paragraph'
  evidenceId: string
  authorityId: string
  title: string
  neutralCitation: string | null
  paragraphNumber: number
  court: string | null
  decisionDate: string | null
  speaker: string | null
  passageType: 'reasoning' | 'submission' | 'dissent' | 'unclassified'
  treatmentStatus: 'not_checked' | 'no_adverse' | 'adverse'
  treatmentNote: string | null
  excerpt?: string | null
}

export interface AgentLegislationProvisionEvidence {
  kind: 'legislation_provision'
  evidenceId: string
  authorityId: string
  title: string
  provisionPath: string
  status: string
  currencyVerified: boolean
}

export interface AgentDocumentSpanEvidence {
  kind: 'document_span'
  evidenceId: string
  documentId: string
  versionId: string
  documentName: string
  start: number
  end: number
  excerpt: string
}

export interface AgentSearchEvidenceItem {
  kind: 'search'
  evidenceId: string
  query: string
  scope: string
  hitCount: number
  failed: boolean
}

export interface AgentMcpResultEvidence {
  kind: 'mcp_result'
  evidenceId: string
  serverSlug: string
  toolName: string
  summary: string
}

export type AgentEvidence =
  | AgentCorpusParagraphEvidence
  | AgentCaseLawParagraphEvidence
  | AgentLegislationProvisionEvidence
  | AgentDocumentSpanEvidence
  | AgentSearchEvidenceItem
  | AgentMcpResultEvidence

export interface AgentSessionClaimModelCheck {
  verdict: 'supported' | 'overstated' | 'not_addressed'
  checkerModel: string
}

export interface AgentSessionClaimCheck {
  deterministic: 'passed'
  model: AgentSessionClaimModelCheck | null
  modelCheckStatus?: 'unconfirmed' | 'skipped' | 'not_needed'
}

interface AgentSessionClaimBase {
  claimId: string
  text: string
  check: AgentSessionClaimCheck | null
  use?: 'support' | 'reported'
}

export interface AgentQuotedClaim extends AgentSessionClaimBase {
  kind: 'quoted'
  evidenceId: string
  quote: string
}

export interface AgentParaphraseClaim extends AgentSessionClaimBase {
  kind: 'paraphrase'
  evidenceIds: string[]
}

export interface AgentInferenceClaim extends AgentSessionClaimBase {
  kind: 'inference'
  restsOn: string[]
}

export interface AgentNegativeClaim extends AgentSessionClaimBase {
  kind: 'negative'
  searchIds: string[]
}

export interface AgentFramingClaim extends AgentSessionClaimBase {
  kind: 'framing'
}

export type AgentSessionClaim =
  | AgentQuotedClaim
  | AgentParaphraseClaim
  | AgentInferenceClaim
  | AgentNegativeClaim
  | AgentFramingClaim

export interface AgentProseBlock {
  kind: 'prose'
  claims: AgentSessionClaim[]
}

export interface AgentTableBlock {
  kind: 'table'
  headers: string[]
  rows: AgentSessionClaim[][]
}

export interface AgentScopeCaveatsBlock {
  kind: 'scope_caveats'
  caveats: string[]
}

export interface AgentSearchRecordBlock {
  kind: 'search_record'
  corpusScope: string
  searches: Array<{
    searchId: string
    query: string
    scope: string
    hitCount: number
    failed: boolean
  }>
}

export interface AgentRemovedClaimsBlock {
  kind: 'removed_claims'
  items: Array<{
    text: string
    reason: 'unsupported' | 'contradicted' | 'depends_on_removed'
  }>
}

export interface AgentDocumentChangeSetBlock {
  kind: 'document_change_set'
  documentId: string
  baseVersionId: string
  trackedCount: number
  untrackedStructuralCount: number
}

export interface AgentDiagramNodeDetail {
  label: string
  description?: string
  badge?: string
}

export interface AgentDiagramNodeTarget {
  evidenceId: string
  citation?: string
  pinpoint?: string
}

export interface AgentDiagramNode {
  id: string
  label: string
  subtitle?: string
  group?: string
  status?: 'active' | 'qualified' | 'superseded' | 'neutral'
  target?: AgentDiagramNodeTarget
  details?: AgentDiagramNodeDetail[]
}

export interface AgentDiagramEdge {
  id: string
  from: string
  to: string
  label: string
  relation?: 'primary' | 'support' | 'refine' | 'contrast' | 'supersede'
  note?: string
  evidenceIds: string[]
}

export interface AgentDiagramBlock {
  kind: 'diagram'
  title: string
  layout: 'hierarchy' | 'timeline' | 'graph'
  nodes: AgentDiagramNode[]
  edges: AgentDiagramEdge[]
}

export type AgentDeliverableBlock =
  | AgentProseBlock
  | AgentTableBlock
  | AgentScopeCaveatsBlock
  | AgentSearchRecordBlock
  | AgentRemovedClaimsBlock
  | AgentDocumentChangeSetBlock
  | AgentDiagramBlock

export interface AgentMissingItem {
  kind: 'setting' | 'context' | 'permission'
  id: string
  label: string
}

export interface AgentRefusal {
  code: string
  ruleId: string
  message: string
  missing: AgentMissingItem | null
}

export interface StagedDocumentPreview {
  title: string
  filename: string
  sectionCount: number
  wordCount?: number
}

export interface AgentPendingApproval {
  id: string
  kind: 'document_changes' | 'document_creation' | 'mcp_egress'
  payloadSha256: string
  baseVersionId: string | null
  documentPreview?: StagedDocumentPreview
  expiresAt: string
}

interface AgentSessionRunBase {
  id: string
  goal: string
  matterId: string | null
  createdAt?: string
  modelGroup?: string
  modelLabel?: string
  thinking?: AgentThinkingLevel
}

export type AgentSessionRun =
  | (AgentSessionRunBase & {
      status: 'queued' | 'running'
      stopReason: null
    })
  | (AgentSessionRunBase & {
      status: 'waiting_for_approval'
      stopReason: null
      pendingApproval: AgentPendingApproval
    })
  | (AgentSessionRunBase & {
      status: 'completed'
      stopReason: 'completed' | 'insufficient_evidence'
      deliverables: AgentDeliverableBlock[]
      evidence: AgentEvidence[]
    })
  | (AgentSessionRunBase & {
      status: 'failed'
      stopReason:
        | 'weak_evidence'
        | 'model_unavailable'
        | 'system_error'
        | 'limit_exceeded'
        | 'provider_quota_exhausted'
      message: string
    })
  | (AgentSessionRunBase & {
      status: 'refused'
      stopReason: string
      refusal: AgentRefusal
    })
  | (AgentSessionRunBase & {
      status: 'cancelled'
      stopReason: 'user_cancelled'
    })

export type AgentCompletedSessionRun = Extract<
  AgentSessionRun,
  { status: 'completed' }
>

export interface AgentAnswerSentence {
  text: string
  evidenceIds: string[]
}

export interface AgentAnswer {
  sentences: AgentAnswerSentence[]
  evidence: AgentEvidence[]
  droppedSentenceCount: number
}

export interface AgentRun {
  id: string
  matterId: string | null
  goal: string
  status:
    | 'queued'
    | 'running'
    | 'waiting_for_approval'
    | 'completed'
    | 'failed'
    | 'cancelled'
    | 'refused'
  stopReason: string | null
  message?: string
  refusal?: AgentRefusal
  answer?: AgentAnswer
  sourcesRead: number
  startedAt: string | null
  finishedAt: string | null
  createdAt: string
}

export interface AgentTraceEvent {
  event: string
  step: number
  kind?: 'model' | 'tool'
  tool?: string
  status?: string
  finish?: string
  reason?: string
  seq?: number
}

export type AgentTimelineStatus = 'running' | 'done' | 'error' | 'refused'

export interface AgentTimelineRow {
  step: number
  label: string
  status: AgentTimelineStatus
}

export interface AgentConversationSummary {
  id: string
  title: string
  updatedAt: string
}

export interface RunLiveProgress {
  stage: string
  detail?: string
}

export interface AgentWithheldQuoteReference {
  authorityId: string
  paragraphNumber: number
  citation?: string
  href?: string
}

export interface AgentProposedEdit {
  searchText: string
  replacementText: string
  rationale?: string
}

export interface AgentWordAddinMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  edits: AgentProposedEdit[]
}
