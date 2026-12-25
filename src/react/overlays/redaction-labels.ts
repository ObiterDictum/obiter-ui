export type RedactionDecision =
  'accept' | 'reject' | 'pseudonymise' | 'override_redact' | 'override_keep'

export const CATEGORY_LABELS: Record<string, string> = {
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
}

export function categoryLabel(category: string) {
  return CATEGORY_LABELS[category] ?? category
}

export const CONFIDENCE_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
} as const

export const CONFIDENCE_EXPLANATIONS = {
  high: 'the text matches what was looked for',
  medium: 'it partly matches, so read the surrounding text',
  low: 'a weak match — check it before deciding',
} as const

export const CONFIDENCE_CAVEAT =
  'Detection confidence is not a disclosure decision.'

export const SOURCE_LABELS: Record<string, string> = {
  model: 'Found automatically',
  pattern: 'Known pattern',
  uk: 'UK pattern',
  rampart_model: 'Found automatically',
  rampart_deterministic: 'Known pattern',
  uk_supplement: 'UK pattern',
}

export function sourceLabel(source: string) {
  return SOURCE_LABELS[source] ?? source
}

export type SpanDecisionState =
  'accepted' | 'rejected' | 'pseudonymised' | 'pending'

export function spanDecisionState(
  decision: RedactionDecision | undefined,
): SpanDecisionState {
  if (!decision) return 'pending'
  if (decision === 'accept' || decision === 'override_redact') return 'accepted'
  if (decision === 'pseudonymise') return 'pseudonymised'
  return 'rejected'
}

export const DECISION_STATE_LABELS: Record<SpanDecisionState, string> = {
  accepted: 'Redacted',
  rejected: 'Kept visible',
  pseudonymised: 'Pseudonymised',
  pending: 'Needs review',
}

export const DECISION_STATE_TONES: Record<
  SpanDecisionState,
  'success' | 'neutral' | 'info' | 'warning'
> = {
  accepted: 'success',
  rejected: 'neutral',
  pseudonymised: 'info',
  pending: 'warning',
}

export const DECISION_LABELS: Record<RedactionDecision, string> = {
  accept: 'Redact',
  reject: 'Keep visible',
  override_redact: 'Override to redact',
  override_keep: 'Override to keep',
  pseudonymise: 'Pseudonymise',
}

export const DECISION_DESCRIPTIONS: Record<RedactionDecision, string> = {
  accept: 'Replace this text in the redacted copy.',
  reject: 'Leave this text in the copy.',
  override_redact: 'Redact it even though the detector suggested keeping it.',
  override_keep: 'Keep it even though the detector suggested redacting it.',
  pseudonymise: 'Replace it with a category token in a pseudonymised copy.',
}
