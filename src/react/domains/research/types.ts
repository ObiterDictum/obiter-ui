import type { ReactNode } from 'react'

export type LegalSearchCitationStatus =
  'held_exact' | 'not_held' | 'not_citation' | 'unverified'

export type LegalSearchCitationMatch = 'exact' | 'citing' | 'none'

export type LegalSearchOutcome =
  | 'results'
  | 'no_match'
  | 'hydration_queued'
  | 'stored_browse_empty'
  | 'unsupported_source_type'
  | 'recognised_not_held'
  | 'legislation_title_unresolved'
  | 'legislation_ambiguous'
  | 'legislation_schedule_underspecified'

export interface LegislationScheduleGuidance {
  example: string | null
  actTitle: string
}

export type LegalSearchMatchReason =
  | 'exact_document_id'
  | 'exact_neutral_citation'
  | 'title_match'
  | 'partial_title_match'
  | 'body_text_match'
  | 'keyword_match'

export type LegalSearchRetrievalPath =
  'stored_exact_lookup' | 'stored_index' | 'stored_source' | 'live_provider'

export interface JudgmentHeading {
  kind: 'opinion' | 'section'
  text: string
}

export interface JudgmentParagraph {
  id: string
  paragraphNumber: number
  text: string
  label?: string
  level?: number
  style?: 'quote' | 'table'
  cells?: string[][]
  headings?: JudgmentHeading[]
  footnotes?: Array<{ marker: string; text: string; offset: number }>
  images?: Array<{ src: string; offset: number }>
  citations?: JudgmentCitation[]
}

export interface JudgmentCitation {
  offset: number
  length: number
  type: 'case' | 'legislation'
  canonical?: string
  href?: string
}

export interface CaseLawSnippet {
  evidenceId?: string
  paragraphNumber: number
  text: string
  matchedTerms: string[]
  matchReason?: LegalSearchMatchReason
}

export interface LegalSearchResult {
  id: string
  title: string
  neutralCitation: string | null
  court: string
  dateDecided: string
  sourceUrl: string
  canonicalUrl?: string
  href?: string
  matchReason?: LegalSearchMatchReason
  citationMatch?: LegalSearchCitationMatch
  retrievalPath?: LegalSearchRetrievalPath
  retrievalRank?: number
  retrievalScore?: number
  snippets?: CaseLawSnippet[]
  paragraphs?: JudgmentParagraph[]
}

export interface LegislationActSummary {
  status: 'in_force' | 'repealed'
  repealedFrom?: string
  enactmentDate?: string
  totalCount: number
  withheldCount: number
  outline: string[]
}

export interface LegislationSearchResultHit {
  id: string
  resultGroup: 'legislation'
  legislationStatus: LegislationStatus
  repealedFrom?: string
  title: string
  year?: number
  provisionLabel: string
  labelPath: string
  documentIdentity: string
  extent: string
  canonicalUrl?: string
  text?: string
  snippets?: Array<{ text: string }>
  officialUrl: string
  sourceUrl: string
  effectsCheckedAt?: string
  effectsCheckedUntil?: string
  notice?: string
  citationMatch?: LegalSearchCitationMatch
  retrievalPath?: LegalSearchRetrievalPath
  retrievalRank?: number
  act?: LegislationActSummary
}

export interface LegislationSearchGroup {
  key: 'judgments' | 'legislation'
  label: string
  hits: LegislationSearchResultHit[]
}

export interface LegalSearchFetchResponse {
  hits: LegalSearchResult[]
  groups?: LegislationSearchGroup[]
  primaryGroup?: 'judgments' | 'legislation'
  cached: boolean
  indexedCount: number
  skippedCount: number
  estimatedTotalHits?: number
  pagination?: {
    page: number
    limit: number
    estimatedTotalHits: number
    hasMore: boolean
  }
  hydrationQueued?: boolean
  outcome?: LegalSearchOutcome
  citation?: {
    recognised: boolean
    status: LegalSearchCitationStatus
  }
  diagnostics?: {
    exactLookupSearched?: boolean
    storedIndexSearched?: boolean
    storedSourceSearched?: boolean
    liveProviderSearched?: boolean
    storedOnlyBrowse?: boolean
    foregroundLiveIgnored?: boolean
    citationRecognised?: boolean
    citationStatus?: LegalSearchCitationStatus
    storedIndexStatus?: 'ok' | 'unavailable'
    legislationSearched?: boolean
    legislationSearchFailed?: boolean
    judgmentSearchFailed?: boolean
    legislationNote?: string
    legislationNotHeld?: boolean
    legislationTitleUnresolved?: boolean
    legislationAmbiguous?: boolean
    legislationScheduleGuidance?: LegislationScheduleGuidance
  }
}

export interface LegalSearchRequestFilters {
  court: string
  dateFrom: string
  dateTo: string
  sourceType?: string
  sourceFamily?: string
  legalDomain?: string
  provider?: string
  topic?: string
  asAtDate?: string
  legislationVersion?: string
}

export interface SearchCourtShortcut {
  code: string
  label: string
}

export interface CourtOptionGroup {
  label: string
  options: Array<{ code: string; label: string }>
}

export type SearchResultRow =
  | { kind: 'judgment'; hit: LegalSearchResult }
  | { kind: 'legislation'; hit: LegislationSearchResultHit }

export type SearchResultType = 'all' | 'judgments' | 'legislation'

export interface JudgmentCoverLine {
  kind:
    | 'term'
    | 'citation'
    | 'appeal'
    | 'title'
    | 'label'
    | 'judge'
    | 'date'
    | 'heard'
    | 'text'
  text: string
  parties?: Array<{ name: string; role?: string }>
}

export interface JudgmentCover {
  lines: JudgmentCoverLine[]
  counsel?: string[][]
}

export interface JudgmentPage {
  pdfPage?: number
  page: number
  paragraphNumber: number
  offset: number
  paragraphId?: string
}

export interface PlacedPage extends JudgmentPage {
  at: number
}

export interface CaseLawDocument {
  id: string
  title: string
  neutralCitation: string | null
  court: string
  dateDecided: string
  sourceUrl: string
  paragraphs?: JudgmentParagraph[]
  cover?: JudgmentCover
}

export interface CaseLawSummaryResponse {
  kind: 'press_summary'
  paragraphs: string[]
  sourceUrl: string
}

export interface CaseLawWithdrawnNotice {
  withdrawn: true
  withdrawnAt: string
  officialUrl: string
  message: string
}

export interface CaseLawDocumentResponse {
  document: CaseLawDocument
  pages?: JudgmentPage[]
  pageCount?: number
  courtParagraphNumbers?: boolean
  acquiredAt?: string | null
  judges?: string[]
  summary?: CaseLawSummaryResponse | null
  withdrawn?: CaseLawWithdrawnNotice
}

export interface JudgmentPreviewTarget {
  authorityId: string
  title: string
  neutralCitation: string | null
  paragraphNumber: number | null
}

export type LegislationStatus = 'current' | 'amended_not_held' | 'repealed'

export interface LegislationProvisionSubsection {
  label: string
  labelPath: string
  versionNote?: string
  href?: string
  legislationStatus: LegislationStatus
  repealedFrom?: string
  text?: string
  children: LegislationProvisionSubsection[]
}

interface LegislationProvisionLinks {
  officialUrl: string
  canonicalUrl: string
  effectsCheckedAt?: string
}

export type LegislationProvisionWording =
  | (LegislationProvisionLinks & {
      legislationStatus: 'current'
      text: string
      subsections?: LegislationProvisionSubsection[]
    })
  | (LegislationProvisionLinks & {
      legislationStatus: 'amended_not_held'
      notice: string
      text?: string
      subsections?: LegislationProvisionSubsection[]
    })
  | (LegislationProvisionLinks & {
      legislationStatus: 'repealed'
      repealedFrom?: string
      notice: string
    })

export type LegislationActContentsKind =
  | 'part'
  | 'chapter'
  | 'schedule'
  | 'crossheading'
  | 'P1'
  | 'P2'
  | 'P3'
  | 'P4'
  | 'P5'

export interface LegislationActContentsNode {
  label: string
  docOrder?: number
  labelPath: string
  versionNote?: string
  href?: string
  extent: string
  withheld: boolean
  repealed?: boolean
  repealedFrom?: string
  kind: LegislationActContentsKind
  text?: string
  heading?: string
  children: LegislationActContentsNode[]
}

export interface LegislationActDocument {
  identity: string
  title: string
  year: number
  number: number
  chapter: string
  extent: string
  officialUrl: string
  sourceUrl: string
  acquiredAt?: string
  effectsCheckedAt?: string
  effectsCheckedUntil?: string
  canonicalUrl?: string
  status?: 'in_force' | 'repealed'
  repealedFrom?: string
  enactmentDate?: string
  totalCount: number
  withheldCount: number
  repealedCount?: number
  contents: LegislationActContentsNode[]
}

export interface LegislationActTextEntry {
  labelPath: string
  provision?: LegislationProvisionWording
}

export interface LegislationProvisionDocument {
  id: string
  documentIdentity: string
  title: string
  year: number
  provisionLabel: string
  labelPath: string
  versionNote?: string
  heading?: string
  extent: string
  legislationStatus: LegislationStatus
  repealedFrom?: string
  text?: string
  subsections?: LegislationProvisionSubsection[]
  officialUrl: string
  sourceUrl: string
  acquiredAt?: string
  effectsCheckedAt?: string
  effectsCheckedUntil?: string
  notice?: string
  canonicalUrl?: string
  amendments?: LegislationAmendmentHistory
}

export interface LegislationAmendment {
  id: string
  effect: string
  changedProvision?: string
  changedLabelPath?: string | null
  affecting: {
    identity: string
    citation: string
    provision: string
    href?: string | null
    officialUrl: string
  }
  inForceDate?: string | null
  applied?: boolean | null
  prospective?: boolean | null
}

export interface LegislationAmendmentHistory {
  items: LegislationAmendment[]
  truncated?: boolean
}

export type VerificationRunStatus =
  'queued' | 'running' | 'completed' | 'failed'

export type VerificationFailureCode =
  | 'model_unavailable'
  | 'pdf_text_unavailable'
  | 'text_unavailable'
  | 'version_not_ready'
  | 'execution_failed'
  | 'interrupted'

export type VerificationFindingType =
  'authority_existence' | 'citation_resolution' | 'quote_fidelity'

export type VerificationFindingState =
  'clear' | 'flagged' | 'not_checked' | 'review_required'

export type VerificationReviewReason =
  | 'citation_ambiguous'
  | 'citation_unresolved'
  | 'authority_not_held'
  | 'evidence_unavailable'
  | 'check_inconclusive'

export type VerificationSeverity = 'high' | 'medium' | 'low'

export type DocumentStoryKind =
  'document' | 'footnotes' | 'endnotes' | 'header' | 'footer' | 'comments'

export interface VerificationTextLocation {
  kind: 'text'
  start: number
  end: number
  page?: number
}

export interface VerificationWordLocation {
  kind?: 'word'
  paragraphId: string
  storyKind?: DocumentStoryKind
  storyPartName?: string
  start: number
  end: number
}

export type VerificationFindingLocation =
  VerificationTextLocation | VerificationWordLocation

export interface VerificationEvidenceSource {
  url: string | null
  canonicalUrl: string | null
  pinpoint: string | null
  anchor: string | null
}

export interface VerificationEvidenceView {
  id: string
  sourceId: string
  label: string
  source: VerificationEvidenceSource
}

export interface VerificationFindingDismissal {
  reason: string | null
  dismissedBy: string
  dismissedByName: string | null
  dismissedByFormerMember?: boolean | null
  dismissedAt: string
}

export interface VerificationFindingView {
  id: string
  type: VerificationFindingType
  state: VerificationFindingState
  dismissal: VerificationFindingDismissal | null
  reviewReason: VerificationReviewReason | null
  severity: VerificationSeverity | null
  confidence: VerificationSeverity | null
  requiresReview: boolean
  explanation: string
  excerpt: string
  location: VerificationFindingLocation
  authorityLabel: string
  authorityName: string | null
  evidence: VerificationEvidenceView[]
}

export interface VerificationRunSummary {
  findingCount: number
  flaggedCount: number
  reviewRequiredCount: number
  notCheckedCount: number
  dismissedCount: number
}

export interface VerificationRun {
  id: string
  organisationId?: string
  matterId: string
  documentId: string
  documentVersionId: string
  status: VerificationRunStatus
  failureCode: VerificationFailureCode | null
  createdBy?: string
  createdAt: string
  startedAt: string | null
  completedAt: string | null
  summary: VerificationRunSummary
  documentCurrentVersionId?: string | null
  stale: boolean
}

export interface VerificationEvidencePassage {
  evidenceId: string
  text: string
}

export interface SaveableSource {
  kind: 'judgment' | 'legislation'
  sourceId: string
  title: string
  citation: string | null
  sourceUrl: string | null
}

export interface CitationTarget {
  documentId: string
  matterId?: string
  filename: string
  matterName: string
  canEdit: boolean
  fileType?: string
  refusal?: string | null
}

export interface MatterOption {
  id: string
  name: string
  clientReference?: string | null
}

export interface AuthorityMapTarget {
  citation?: string | null
  statute?: string | null
  title: string
}

export type AuthorityMapState =
  | { status: 'idle' | 'loading' }
  | { status: 'error' }
  | { status: 'empty' }
  | { status: 'ready'; content: ReactNode }

export interface AuthorityMapCatalogItem {
  id: string
  kind: 'concept' | 'test' | 'authority'
  label: string
  subtitle?: string | null
  edgeCount: number
}

export interface AuthorityMapStats {
  authorities: number
  concepts: number
  tests: number
  edges: number
}

export interface VerificationMarker {
  id: string
  findingId: string
  label: string
  state: VerificationFindingState
  marker: { left: number; top: number }
  boxes?: Array<{
    left: number
    top: number
    width: number
    height: number
  }>
}
