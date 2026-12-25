export type SpanCategory =
  | 'person_name'
  | 'email'
  | 'phone'
  | 'address'
  | 'date'
  | 'government_id'
  | 'account_number'
  | 'passport'
  | 'drivers_license'
  | 'url'
  | 'ip_address'
  | 'national_insurance'
  | 'case_reference'
  | 'organisation_name'
  | 'secret'
  | 'manual'

export type SpanConfidence = 'high' | 'medium' | 'low'

export type SpanSource = 'model' | 'deterministic' | 'uk_pattern' | 'manual'

export type SpanDecision =
  'accept' | 'reject' | 'override_redact' | 'override_keep' | 'pseudonymise'

export type SpanDecisionState =
  'accepted' | 'rejected' | 'pseudonymised' | 'pending'

export interface NormalizedRect {
  x: number
  y: number
  width: number
  height: number
}

export interface SpanRect {
  pageIndex: number
  rect: NormalizedRect
}

export interface DecisionRecord {
  decision: SpanDecision
  decidedBy?: string
  decidedAt?: string
}

export type Decisions = Record<string, DecisionRecord | undefined>

export interface RedactionSpan {
  id: string
  start: number
  end: number
  text: string
  category: SpanCategory
  source?: SpanSource
  confidence?: SpanConfidence
  suggestion?: 'redact' | 'keep'
  rects?: readonly SpanRect[]
}

export interface CoveredArea {
  id: string
  pageIndex: number
  rect: NormalizedRect
}

export interface PdfPageGeometry {
  index: number
  widthPt: number
  heightPt: number
  label?: string
}

export interface TextPageRange {
  index: number
  start: number
  end: number
}

export type DetectionStatus =
  | 'idle'
  | 'running'
  | 'complete'
  | 'partial'
  | 'unavailable'
  | 'failed'
  | 'cancelled'

export type DetectionMode =
  'model+supplement' | 'heuristics+supplement' | 'unknown'

export interface DetectionInfo {
  status: DetectionStatus
  mode: DetectionMode
  completed?: number
  total?: number
  warnings?: readonly string[]
  error?: string | null
  detectorVersion?: string | null
  durationMs?: number | null
}

export interface ExportSummary {
  outputFilename: string
  outputMimeType:
    | 'application/pdf'
    | 'text/plain'
    | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  outputBytes: number
  outputSha256: string
  sourceSha256: string
  createdAt: string
  pageCount: number
  outputMode: 'redacted' | 'pseudonymised'
  securePdf: boolean
  detectionMode: DetectionMode
  detectionStatus: DetectionStatus
  detectorVersion?: string | null
  policyVersion?: string
  totalSpans: number
  confirmedCount: number
  keptCount: number
  pseudonymisedCount?: number
  manualSpanCount?: number
  areaCount?: number
  lowConfidenceCount?: number
  durationMs?: number | null
  countsByCategory?: Partial<Record<SpanCategory, number>>
}

export interface RedactionDocumentModel {
  name: string
  kind: 'pdf' | 'docx' | 'text'
  pageCount: number
  byteLength?: number
  processingNote?: string
  text?: string
  pageRanges?: readonly TextPageRange[]
  pages?: readonly PdfPageGeometry[]
  sha256?: string
  warnings?: readonly string[]
}

export interface FinalizeInput {
  outputMode: 'redacted' | 'pseudonymised'
  degradedDetectionAcknowledged?: boolean
  unknownDetectionAcknowledged?: boolean
  pagesReviewed: boolean
}

export interface RunSummary {
  id: string
  documentId?: string
  documentVersion?: number | null
  sourceFilename: string
  sourceMimeType?: string | null
  matterName?: string | null
  status:
    | 'pending'
    | 'detecting'
    | 'ready_for_review'
    | 'reviewing'
    | 'finalized'
    | 'failed'
  detectionMode?: DetectionMode
  reviewedCount: number
  totalSpans: number
  createdAt: string
  updatedAt?: string
  failureReason?: string
  replacementRunId?: string | null
  outputFilename?: string | null
  outputMode?: 'redacted' | 'pseudonymised'
  returnedVersionNumber?: number | null
}

export interface RedactionModelOption {
  id: string
  label: string
  description: string
  sizeMb: number
  fp16SizeMb?: number
  webgpuDtype?: string
}
