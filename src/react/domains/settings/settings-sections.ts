import type { UserRole } from './types'

export type SettingsSectionId =
  | 'account'
  | 'security'
  | 'preferences'
  | 'activity'
  | 'organisation'
  | 'members'
  | 'modules'
  | 'audit-log'
  | 'model-traces'
  | 'integrations'
  | 'agent'

export interface SettingsSectionContext {
  hasOrganisation: boolean
  role?: UserRole | null
  hasAgentEntitlement?: boolean
}

export interface SettingsSectionDefinition {
  id: SettingsSectionId
  label: string
  description: string
  available: (context: SettingsSectionContext) => boolean
}

const always = () => true
const inOrganisation = (context: SettingsSectionContext) =>
  context.hasOrganisation
const isOrganisationAdmin = (context: SettingsSectionContext) =>
  context.hasOrganisation &&
  (context.role === 'owner' || context.role === 'admin')
const hasAgentEntitlement = (context: SettingsSectionContext) =>
  context.hasOrganisation && context.hasAgentEntitlement !== false

export const SETTINGS_SECTIONS: readonly SettingsSectionDefinition[] = [
  {
    id: 'account',
    label: 'Account',
    description:
      'Your name, sign-in email and the devices you are signed in on.',
    available: always,
  },
  {
    id: 'security',
    label: 'Security',
    description: 'Your password and two-factor authentication.',
    available: always,
  },
  {
    id: 'preferences',
    label: 'Preferences',
    description: 'Appearance and other choices kept on this device.',
    available: always,
  },
  {
    id: 'activity',
    label: 'My activity',
    description:
      'Your chronological activity history across web, desktop, Word add-in and agent surfaces.',
    available: always,
  },
  {
    id: 'organisation',
    label: 'Organisation',
    description:
      'The organisation you work in, your role and the update policy.',
    available: always,
  },
  {
    id: 'members',
    label: 'Members',
    description:
      'Who is in your organisation and the invitations you have sent.',
    available: inOrganisation,
  },
  {
    id: 'modules',
    label: 'Modules',
    description:
      'Which modules are enabled for your organisation and who can access them by default.',
    available: isOrganisationAdmin,
  },
  {
    id: 'audit-log',
    label: 'Audit log',
    description:
      'Chronological record of auditable actions across your organisation and CSV export.',
    available: isOrganisationAdmin,
  },
  {
    id: 'model-traces',
    label: 'Model traces',
    description:
      'Content-free ledger of every AI model call across Agent, Redact and Verify.',
    available: isOrganisationAdmin,
  },
  {
    id: 'integrations',
    label: 'Integrations',
    description:
      'Connect the tools your team already uses so the agent can work where you do.',
    available: hasAgentEntitlement,
  },
  {
    id: 'agent',
    label: 'Agent',
    description:
      "The model provider your organisation's agent uses and what it may send.",
    available: hasAgentEntitlement,
  },
]

export function settingsSectionsFor(
  context: SettingsSectionContext,
): SettingsSectionDefinition[] {
  return SETTINGS_SECTIONS.filter((section) => section.available(context))
}

export function settingsSectionFrom(
  value: unknown,
  context: SettingsSectionContext,
): SettingsSectionId {
  return (
    SETTINGS_SECTIONS.find(
      (section) => section.id === value && section.available(context),
    )?.id ?? 'account'
  )
}

export function validateSettingsSearch(search: Record<string, unknown>) {
  const section = SETTINGS_SECTIONS.find((item) => item.id === search.section)
  const integration =
    typeof search.integration === 'string' &&
    /^[a-z0-9-]{1,64}$/.test(search.integration)
      ? search.integration
      : undefined
  return {
    ...(section ? { section: section.id } : {}),
    ...(integration ? { integration } : {}),
  }
}
