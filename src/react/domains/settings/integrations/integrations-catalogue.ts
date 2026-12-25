import type {
  Integration,
  IntegrationGroupId,
  IntegrationLifecycle,
  IntegrationStatus,
} from '../types'
import { INTEGRATIONS as ENTRIES } from './integration-entries'

export type IntegrationFilter = 'all' | 'connected' | IntegrationLifecycle

export interface IntegrationGroup {
  id: IntegrationGroupId
  title: string
}

export const INTEGRATION_GROUPS: readonly IntegrationGroup[] = [
  { id: 'team-chat', title: 'Team chat' },
  { id: 'email-calendar', title: 'Email and calendar' },
  { id: 'documents', title: 'Documents and storage' },
  { id: 'practice', title: 'Practice management' },
  { id: 'signing', title: 'Signing' },
  { id: 'public-sources', title: 'Public sources' },
]

export const INTEGRATIONS: readonly Integration[] = ENTRIES

const WORKS_WITH = {
  'team-chat': ['Matters', 'Research'],
  'email-calendar': ['Matters', 'Deadlines'],
  documents: ['Matters', 'Documents'],
  practice: ['Matters', 'Billing'],
  signing: ['Matters', 'Signatures'],
  'public-sources': ['Research', 'Due diligence'],
} as const satisfies Record<IntegrationGroupId, readonly string[]>

export function integrationWorksWith(integration: Integration) {
  return WORKS_WITH[integration.group]
}

export function integrationGroupTitle(integration: Integration) {
  const group = INTEGRATION_GROUPS.find((item) => item.id === integration.group)
  return group ? group.title : integration.group
}

export const INTEGRATION_FILTERS: readonly {
  id: IntegrationFilter
  label: string
}[] = [
  { id: 'all', label: 'All' },
  { id: 'connected', label: 'Connected' },
  { id: 'available', label: 'Available' },
  { id: 'planned', label: 'Planned' },
]

export function integrationById(
  id: string,
  integrations: readonly Integration[] = INTEGRATIONS,
): Integration | undefined {
  return integrations.find((integration) => integration.id === id)
}

export function filterIntegrations(
  integrations: readonly Integration[],
  {
    filter,
    query,
    statusOf,
  }: {
    filter: IntegrationFilter
    query: string
    statusOf: (integration: Integration) => IntegrationStatus
  },
): Integration[] {
  const term = query.trim().toLowerCase()
  return integrations.filter((integration) => {
    if (term && !integration.name.toLowerCase().includes(term)) return false
    return filter === 'all' || statusOf(integration) === filter
  })
}

export function integrationCounts(
  integrations: readonly Integration[],
  statusOf: (integration: Integration) => IntegrationStatus,
) {
  const counts = {
    all: integrations.length,
    connected: 0,
    available: 0,
    planned: 0,
    checking: 0,
  }
  for (const integration of integrations) counts[statusOf(integration)] += 1
  return counts
}

export { INTEGRATION_MARKS, type IntegrationMarkKey } from './integration-marks'
