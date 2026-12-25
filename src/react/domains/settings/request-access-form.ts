export type AccessRequestCategory =
  'legal_professional' | 'law_student' | 'academic_researcher'

export type AccessRequestCountry =
  'england_and_wales' | 'scotland' | 'northern_ireland'

export const CATEGORY_OPTIONS: {
  value: AccessRequestCategory
  label: string
  description: string
}[] = [
  {
    value: 'legal_professional',
    label: 'Legal professional',
    description:
      'Solicitor, barrister, advocate, legal executive, licensed conveyancer, trainee, pupil, paralegal or in-house lawyer.',
  },
  {
    value: 'law_student',
    label: 'Law student',
    description:
      'Undergraduate, postgraduate, LPC, SQE, BPTC or diploma student at a UK institution.',
  },
  {
    value: 'academic_researcher',
    label: 'Academic researcher',
    description:
      'Academic staff or research student working on law at a UK institution.',
  },
]

export const JURISDICTION_OPTIONS: {
  value: AccessRequestCountry
  label: string
}[] = [
  { value: 'england_and_wales', label: 'England and Wales' },
  { value: 'scotland', label: 'Scotland' },
  { value: 'northern_ireland', label: 'Northern Ireland' },
]

export function countryFromSelect(
  value: string | null,
): AccessRequestCountry | '' {
  if (
    value === 'england_and_wales' ||
    value === 'scotland' ||
    value === 'northern_ireland'
  ) {
    return value
  }
  return ''
}

type FieldName =
  | 'name'
  | 'email'
  | 'category'
  | 'country'
  | 'organisationName'
  | 'attestations'
  | 'form'

export type FieldErrors = Partial<Record<FieldName, string>>

export interface RequestAccessForm {
  name: string
  email: string
  category: AccessRequestCategory | ''
  country: AccessRequestCountry | ''
  organisationName: string
  setUpOrganisation: boolean
  acceptedTerms: boolean
  acceptedPrivacyNotice: boolean
  detailsAreTrue: boolean
}

export interface RequestAccessInput extends RequestAccessForm {
  botCheckToken?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateRequestAccess(form: RequestAccessForm): {
  errors: FieldErrors
  input: RequestAccessInput | null
} {
  const errors: FieldErrors = {}
  const email = form.email.trim()
  if (form.name.trim().length === 0) errors.name = 'Name is required.'
  if (email.length === 0) errors.email = 'Email is required.'
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter an email address.'
  if (!form.category) errors.category = 'Choose the category that fits you.'
  if (!form.country) errors.country = 'Choose your jurisdiction.'
  if (form.organisationName.trim().length === 0) {
    errors.organisationName = 'Organisation name is required.'
  }
  if (
    !form.acceptedTerms ||
    !form.acceptedPrivacyNotice ||
    !form.detailsAreTrue
  ) {
    errors.attestations =
      'Accept the terms of service, confirm you have read the privacy policy and confirm your details before sending.'
  }
  if (Object.keys(errors).length > 0) return { errors, input: null }
  return {
    errors,
    input: {
      ...form,
      name: form.name.trim(),
      email,
      organisationName: form.organisationName.trim(),
    },
  }
}
