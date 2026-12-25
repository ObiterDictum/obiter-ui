import { Badge, type BadgeTone } from '../../primitives/badge'
import { EmptyState } from '../../primitives/empty-state'
import { Select } from '../../primitives/select'
import { Skeleton } from '../../primitives/skeleton'
import { Switch } from '../../primitives/switch'
import { Table, TBody, TD, TH, THead, TR } from '../../primitives/table'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type {
  DefaultMemberAccess,
  ModuleId,
  ModuleInstallStatus,
  OrganisationModule,
} from './types'

export const MODULE_ORDER: readonly ModuleId[] = [
  'matters',
  'legislation',
  'case_law',
  'authority_map',
  'verify',
  'redact',
  'agent',
  'word_addin',
  'inbox',
  'playbooks',
  'tabular_review',
]

export const MODULE_CATALOGUE = {
  matters: ['Matters', 'Workspaces, documents and matter collaboration.'],
  legislation: ['Legislation', 'UK statutory law search and reader.'],
  case_law: ['Case law', 'Find Case Law search and judgment reader.'],
  authority_map: [
    'Authority map',
    'Citation graph and judicial treatment analysis.',
  ],
  verify: ['Verify', 'Citation and proposition verification for drafts.'],
  redact: ['Redact', 'Document redaction and pseudonymisation.'],
  agent: ['Agent', 'AI assistant and connected tool integrations.'],
  word_addin: [
    'Word add-in',
    'Microsoft Word integration for drafting and verification.',
  ],
  inbox: ['Inbox', 'Incoming matter messages and triage.'],
  playbooks: [
    'Playbooks',
    'Reusable review checklists and drafting standards.',
  ],
  tabular_review: [
    'Tabular review',
    'Structured multi-document extraction tables.',
  ],
} satisfies Record<ModuleId, readonly [label: string, description: string]>

export const MODULE_STATUS_BADGES = {
  active: { label: 'Active', tone: 'success' },
  trialing: { label: 'Trial', tone: 'info' },
  past_due: { label: 'Past due', tone: 'warning' },
  grace: { label: 'Grace period', tone: 'warning' },
  disabled: { label: 'Disabled', tone: 'neutral' },
} satisfies Record<ModuleInstallStatus, { label: string; tone: BadgeTone }>

const LICENSE_BOUND_MODULE_IDS: readonly ModuleId[] = [
  'legislation',
  'case_law',
  'authority_map',
  'verify',
]

const DEFAULT_ACCESS_OPTIONS = [
  { value: 'allow', label: 'Allow by default' },
  { value: 'deny', label: 'Deny by default' },
]

function formatSeatUsage(module: OrganisationModule): string {
  return module.seatLimit === null
    ? `${module.seatsUsed} / Unlimited`
    : `${module.seatsUsed} / ${module.seatLimit}`
}

export interface ModulesSectionProps {
  modules?: readonly OrganisationModule[]
  active?: boolean
  loading?: boolean
  error?: string | null
  notAvailable?: boolean
  onUpdate?: (
    moduleId: ModuleId,
    patch: {
      enabled?: boolean
      defaultMemberAccess?: DefaultMemberAccess
    },
  ) => void | Promise<void>
}

export function ModulesSection({
  modules = [],
  active = true,
  loading = false,
  error = null,
  notAvailable = false,
  onUpdate,
}: ModulesSectionProps) {
  return (
    <section
      hidden={!active}
      aria-label="Modules"
      className="ob-settings-section"
    >
      <SectionHeading
        id="settings-modules-heading"
        level="h2"
        title="Organisation modules"
        description="Enable or disable modules for your organisation, set default member access, and review seat usage. License-bound modules still require verified legal-professional eligibility for each member."
      />

      {error ? <ErrorNotice message={error} /> : null}

      {loading ? (
        <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
      ) : notAvailable ? (
        <EmptyState
          title="Module controls are not available yet"
          body="Organisation module management is not enabled on this server yet. Controls will appear here once the update is deployed."
        />
      ) : modules.length === 0 ? (
        <EmptyState
          title="No modules configured"
          body="No modules are currently registered for your organisation."
        />
      ) : (
        <div className="ob-settings-table-scroll">
          <Table className="ob-settings-table--wide">
            <THead>
              <TR>
                <TH>Module</TH>
                <TH>Status</TH>
                <TH>Seats</TH>
                <TH>Default member access</TH>
                <TH align="end">Enabled</TH>
              </TR>
            </THead>
            <TBody>
              {modules.map((item) => {
                const [label, description] = MODULE_CATALOGUE[item.moduleId]
                const statusBadge = MODULE_STATUS_BADGES[item.status]
                return (
                  <TR key={item.moduleId}>
                    <TD>
                      <div className="ob-settings-stack">
                        <div className="ob-settings-inline">
                          <span className="ob-settings-cell-main">{label}</span>
                          {LICENSE_BOUND_MODULE_IDS.includes(item.moduleId) ? (
                            <Badge tone="warning">
                              Verified legal-professional eligibility required
                            </Badge>
                          ) : null}
                        </div>
                        <span className="ob-settings-help">{description}</span>
                      </div>
                    </TD>
                    <TD>
                      <Badge tone={statusBadge.tone}>{statusBadge.label}</Badge>
                    </TD>
                    <TD className="ob-settings-muted">
                      {formatSeatUsage(item)}
                    </TD>
                    <TD>
                      <Select
                        ariaLabel={`Default member access for ${label}`}
                        size="compact"
                        className="ob-settings-select"
                        options={DEFAULT_ACCESS_OPTIONS}
                        value={item.defaultMemberAccess}
                        onValueChange={(next) => {
                          if (next === 'allow' || next === 'deny') {
                            void onUpdate?.(item.moduleId, {
                              defaultMemberAccess: next,
                            })
                          }
                        }}
                      />
                    </TD>
                    <TD className="ob-settings-cell-end">
                      <Switch
                        label={`Enable ${label}`}
                        checked={item.status !== 'disabled'}
                        onCheckedChange={(checked) =>
                          void onUpdate?.(item.moduleId, { enabled: checked })
                        }
                      />
                    </TD>
                  </TR>
                )
              })}
            </TBody>
          </Table>
        </div>
      )}
    </section>
  )
}
