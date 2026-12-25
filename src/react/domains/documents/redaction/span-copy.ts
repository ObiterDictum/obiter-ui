import type {
  Decisions,
  DetectionInfo,
  DecisionRecord,
  RedactionSpan,
  SpanCategory,
  SpanConfidence,
  SpanDecision,
  SpanDecisionState,
  SpanSource,
} from './types'

export const categoryLabel: Record<SpanCategory, string> = {
  person_name: 'Person name',
  email: 'Email address',
  phone: 'Phone number',
  address: 'Address',
  date: 'Date',
  government_id: 'Government ID',
  account_number: 'Account number',
  passport: 'Passport number',
  drivers_license: 'Driving licence',
  url: 'Web address',
  ip_address: 'IP address',
  national_insurance: 'National Insurance number',
  case_reference: 'Case reference',
  organisation_name: 'Organisation name',
  secret: 'Secret',
  manual: 'Manually marked text',
}

export const sourceLabel: Record<SpanSource, string> = {
  model: 'Found automatically',
  deterministic: 'Known pattern',
  uk_pattern: 'UK pattern',
  manual: 'Marked by a reviewer',
}

export const confidenceLabel: Record<SpanConfidence, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const confidenceExplanation: Record<SpanConfidence, string> = {
  high: 'the text matches what was looked for',
  medium: 'it partly matches, so read the surrounding text',
  low: 'a weak match — check it before deciding',
}

export const CONFIDENCE_CAVEAT =
  'Detection confidence is not a disclosure decision.'

export const DETECTION_COVERAGE_CAVEAT =
  'Detection finds candidates, not everything sensitive in a document.'

export const decisionLabel: Record<SpanDecision, string> = {
  accept: 'Redact',
  reject: 'Keep visible',
  override_redact: 'Override to redact',
  override_keep: 'Override to keep',
  pseudonymise: 'Pseudonymise',
}

export const decisionDescription: Record<SpanDecision, string> = {
  accept: 'Replace this text in the redacted copy.',
  reject: 'Leave this text in the copy.',
  override_redact: 'Redact it even though the detector suggested keeping it.',
  override_keep: 'Keep it even though the detector suggested redacting it.',
  pseudonymise: 'Replace it with a category token in a pseudonymised copy.',
}

export const decisionStateLabel: Record<SpanDecisionState, string> = {
  accepted: 'Redacted',
  rejected: 'Kept visible',
  pseudonymised: 'Pseudonymised',
  pending: 'Needs review',
}

export const decisionStateTone: Record<
  SpanDecisionState,
  'success' | 'neutral' | 'info' | 'warning'
> = {
  accepted: 'success',
  rejected: 'neutral',
  pseudonymised: 'info',
  pending: 'warning',
}

export function spanDecisionState(
  decision: SpanDecision | undefined,
): SpanDecisionState {
  if (!decision) return 'pending'
  if (decision === 'accept' || decision === 'override_redact') return 'accepted'
  if (decision === 'pseudonymise') return 'pseudonymised'
  return 'rejected'
}

export function confirmationDecision(span: RedactionSpan): SpanDecision {
  return span.suggestion === 'keep' ? 'override_redact' : 'accept'
}

export function keepDecision(span: RedactionSpan): SpanDecision {
  return span.suggestion === 'redact' ? 'override_keep' : 'reject'
}

export function isProposedForRedaction(
  span: RedactionSpan,
  decision: SpanDecision | undefined,
) {
  const state = spanDecisionState(decision)
  if (state === 'accepted' || state === 'pseudonymised') return true
  if (state === 'rejected') return false
  return span.suggestion !== 'keep'
}

export function isProposedForKeep(
  span: RedactionSpan,
  decision: SpanDecision | undefined,
) {
  return !isProposedForRedaction(span, decision)
}

export function spanDecision(decisions: Decisions, spanId: string) {
  return decisions[spanId]?.decision
}

export function decisionCounts(
  spans: readonly RedactionSpan[],
  decisions: Decisions,
): Record<SpanDecisionState, number> {
  const counts = {
    accepted: 0,
    rejected: 0,
    pseudonymised: 0,
    pending: 0,
  } satisfies Record<SpanDecisionState, number>
  for (const span of spans) {
    counts[spanDecisionState(decisions[span.id]?.decision)] += 1
  }
  return counts
}

export interface MixedTextGroup {
  key: string
  text: string
  category: SpanCategory
  removed: string[]
  kept: string[]
}

function textKey(value: string) {
  return value.trim().replace(/\s+/gu, ' ').toLowerCase()
}

export function sameTextOccurrences(
  spans: readonly RedactionSpan[],
  text: string,
) {
  const key = textKey(text)
  return spans.filter((span) => textKey(span.text) === key)
}

export function mixedTextGroups(
  spans: readonly RedactionSpan[],
  decisions: Decisions,
): MixedTextGroup[] {
  const groups = new Map<
    string,
    { text: string; category: SpanCategory; removed: string[]; kept: string[] }
  >()
  for (const span of spans) {
    const key = textKey(span.text)
    const state = spanDecisionState(decisions[span.id]?.decision)
    if (state === 'pending') continue
    const group = groups.get(key) ?? {
      text: span.text,
      category: span.category,
      removed: [],
      kept: [],
    }
    if (state === 'rejected') group.kept.push(span.id)
    else group.removed.push(span.id)
    groups.set(key, group)
  }
  return [...groups.entries()]
    .filter(([, group]) => group.removed.length > 0 && group.kept.length > 0)
    .map(([key, group]) => ({ key, ...group }))
}

export function excerpt(value: string, max = 88) {
  const flat = value.replace(/\s+/gu, ' ').trim()
  if (flat.length <= max) return flat
  return `${flat.slice(0, Math.max(1, max - 1))}…`
}

export function pageLabel(pageIndex: number, pageCount: number) {
  return `Page ${String(pageIndex + 1)} of ${String(pageCount)}`
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${String(bytes)} B`
  if (bytes < 1024 * 1024) return `${String(Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date)
}

export function formatDateTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateTimeFormat.format(date)
}

export function decisionRecord(record: DecisionRecord, currentUserId?: string) {
  const verb =
    record.decision === 'accept' || record.decision === 'override_redact'
      ? 'Redacted'
      : record.decision === 'pseudonymise'
        ? 'Pseudonymised'
        : 'Kept visible'
  const who =
    currentUserId && record.decidedBy === currentUserId
      ? 'you'
      : (record.decidedBy ?? 'a reviewer')
  return record.decidedAt
    ? `${verb} by ${who} · ${formatDateTime(record.decidedAt)}`
    : `${verb} by ${who}`
}

export function detectionSummary(detection: DetectionInfo) {
  if (detection.status === 'unavailable')
    return 'Automatic checking was unavailable for this document'
  if (detection.status === 'cancelled')
    return 'Automatic checking was cancelled'
  if (detection.status === 'failed') return 'Automatic checking failed'
  if (detection.status === 'running') return 'Checking this document'
  if (detection.status === 'idle') return 'Not checked yet'
  if (detection.mode === 'model+supplement' && detection.status === 'complete')
    return 'Automatic model check completed on this device'
  if (detection.mode === 'model+supplement' && detection.status === 'partial')
    return 'Model check completed on some pages'
  if (detection.status === 'partial')
    return 'Limited check completed on this device; some pages had no text layer'
  return 'Limited local check completed on this device'
}

export function detectionFailureMessage({
  filename,
  mimeType,
  reason,
}: {
  filename: string
  mimeType?: string | null
  reason?: string | null
}) {
  const lowerName = filename.toLowerCase()
  const lowerType = (mimeType ?? '').toLowerCase()
  const format =
    lowerType.includes('pdf') || lowerName.endsWith('.pdf')
      ? 'pdf'
      : lowerType.includes('wordprocessingml') || lowerName.endsWith('.docx')
        ? 'docx'
        : 'txt'
  const patterns = {
    pdf: /pdf|text layer|scanned/iu,
    docx: /word|docx/iu,
    txt: /plain text|\.txt/iu,
  } as const
  const defaults = {
    pdf: 'Obiter could not read text in this PDF. A scanned document needs OCR, which Obiter does not do yet.',
    docx: 'Obiter could not read this Word document. It may be damaged or use a layout Obiter cannot read. Try another copy of the file.',
    txt: 'Obiter could not read this text file.',
  } as const
  const stored = reason?.trim()
  const namesAnotherFormat =
    stored !== undefined &&
    Object.entries(patterns).some(
      ([other, pattern]) => other !== format && pattern.test(stored),
    )
  return stored && !namesAnotherFormat ? stored : defaults[format]
}

export function zeroSpanBody(detection: DetectionInfo) {
  if (detection.mode === 'heuristics+supplement')
    return 'Only the fixed patterns ran: automatic reading of the text did not run, so check the document yourself for names, addresses and dates of birth before finalising.'
  if (detection.mode === 'unknown')
    return 'No matching patterns were recorded, and the detection mode is unknown. Check the document yourself for names, addresses and dates of birth before relying on this run.'
  return 'Automatic detection found no matching patterns. Check the document yourself before finalising.'
}

export function spanRects(span: RedactionSpan) {
  return span.rects ?? []
}
