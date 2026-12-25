import type { StatusTone } from '../primitives/status-dot'

export const REVIEW_SPAN_CATEGORY_LABELS = {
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
} as const

export type ReviewSpanCategory = keyof typeof REVIEW_SPAN_CATEGORY_LABELS

export function reviewCategoryLabel(category: string): string {
  return REVIEW_SPAN_CATEGORY_LABELS[category as ReviewSpanCategory] ?? category
}

export const REVIEW_SOURCE_LABELS = {
  rampart_model: 'Found automatically',
  rampart_deterministic: 'Known pattern',
  uk_supplement: 'UK pattern',
} as const

export type ReviewSpanSource = keyof typeof REVIEW_SOURCE_LABELS

export function reviewSourceLabel(source: string): string {
  return REVIEW_SOURCE_LABELS[source as ReviewSpanSource] ?? source
}

export const REVIEW_CONFIDENCE_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
} as const

export type ReviewSpanConfidence = keyof typeof REVIEW_CONFIDENCE_LABELS

export function reviewConfidenceLabel(confidence: string): string {
  return (
    REVIEW_CONFIDENCE_LABELS[confidence as ReviewSpanConfidence] ?? confidence
  )
}

export type ReviewSpanDecisionState =
  'accepted' | 'rejected' | 'pseudonymised' | 'pending'

export const REVIEW_DECISION_STATE_LABELS = {
  accepted: 'Redacted',
  rejected: 'Kept visible',
  pseudonymised: 'Pseudonymised',
  pending: 'Needs review',
} satisfies Record<ReviewSpanDecisionState, string>

export const REVIEW_DECISION_STATE_TONES = {
  accepted: 'success',
  rejected: 'neutral',
  pseudonymised: 'info',
  pending: 'warning',
} satisfies Record<ReviewSpanDecisionState, StatusTone>

export interface ReviewSpanCounts {
  accepted: number
  rejected: number
  pseudonymised: number
  pending: number
}

export function reviewDetectionSummary(bySource: {
  rampartModel: number
  rampartDeterministic: number
  ukSupplement: number
}): string | null {
  const parts = [
    bySource.rampartModel > 0
      ? `${bySource.rampartModel} found automatically`
      : null,
    bySource.rampartDeterministic > 0
      ? `${bySource.rampartDeterministic} matched a known pattern`
      : null,
    bySource.ukSupplement > 0
      ? `${bySource.ukSupplement} matched a UK pattern`
      : null,
  ].filter((part): part is string => part !== null)
  return parts.length ? `Detection: ${parts.join(' · ')}.` : null
}
