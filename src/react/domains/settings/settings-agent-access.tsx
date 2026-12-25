import { ProgressBar } from '../../primitives/progress-bar'
import { SegmentedControl } from '../../primitives/segmented-control'
import { Switch } from '../../primitives/switch'
import { ReadOnlyField, SectionHeading } from './settings-fields'
import type {
  AgentAccessMode,
  AgentMonthlyUsage,
  OrganisationAgentSettings,
  OrganisationAgentSettingsUpdate,
} from './types'

const ACCESS_MODE_OPTIONS = [
  { value: 'managed_eu' as const, label: 'Managed EU' },
  { value: 'byok' as const, label: 'BYOK' },
  { value: 'disabled' as const, label: 'Disabled' },
]

const ACCESS_MODE_LABELS = {
  managed_eu: 'Managed EU',
  byok: 'Bring your own key (BYOK)',
  disabled: 'Disabled',
} as const satisfies Record<AgentAccessMode, string>

function formatMicros(micros: number): string {
  return `$${(micros / 1_000_000).toFixed(2)}`
}

export function effectiveAccessMode(
  settings: OrganisationAgentSettings,
): AgentAccessMode {
  return settings.accessMode ?? (settings.model ? 'byok' : 'managed_eu')
}

export function MonthlyUsageCard({ usage }: { usage: AgentMonthlyUsage }) {
  const consumed = usage.usedMicros + usage.reservedMicros
  const ratio =
    usage.capMicros > 0
      ? Math.min(100, Math.round((consumed / usage.capMicros) * 100))
      : 0

  return (
    <div data-testid="agent-monthly-usage" className="ob-settings-usage">
      <div className="ob-settings-spread">
        <span className="ob-settings-item">
          Monthly Managed EU usage ({usage.periodYm})
        </span>
        <span className="ob-settings-caption">
          {formatMicros(usage.usedMicros)} / {formatMicros(usage.capMicros)} (
          {ratio}%)
        </span>
      </div>
      <ProgressBar value={ratio} label={`${ratio}% used`} />
      {usage.reservedMicros > 0 ? (
        <p className="ob-settings-caption">
          {formatMicros(usage.reservedMicros)} currently reserved by active
          runs.
        </p>
      ) : null}
    </div>
  )
}

export function OrganisationAgentAccessSection({
  settings,
  pending = false,
  onUpdate,
}: {
  settings: OrganisationAgentSettings
  pending?: boolean
  onUpdate?: (update: OrganisationAgentSettingsUpdate) => void | Promise<void>
}) {
  const mode = effectiveAccessMode(settings)
  const locked = settings.strictLockdown === true
  const optedOut = settings.managedMatterOptOut === true

  return (
    <div className="ob-settings-block ob-settings-divider">
      <SectionHeading
        id="settings-agent-access-heading"
        level="h2"
        title="Access mode & EU sovereignty"
        description="Choose whether agent runs use Obiter Managed EU models, your organisation’s own provider key, or are disabled."
      />
      <SegmentedControl<AgentAccessMode>
        label="Agent access mode"
        value={mode}
        options={ACCESS_MODE_OPTIONS}
        onValueChange={(nextMode) => {
          if (pending || nextMode === mode) return
          if (locked && nextMode !== 'managed_eu') return
          void onUpdate?.({ accessMode: nextMode })
        }}
      />
      {locked ? (
        <p className="ob-settings-caption">
          EU sovereign lockdown is active — external BYOK routes are blocked
          while lockdown is enabled.
        </p>
      ) : null}
      <Switch
        label="EU sovereign lockdown"
        checked={locked}
        disabled={pending}
        onCheckedChange={(checked) =>
          void onUpdate?.(
            checked
              ? { strictLockdown: true, accessMode: 'managed_eu' }
              : { strictLockdown: false },
          )
        }
      >
        EU sovereign lockdown (Managed EU only)
      </Switch>
      {mode === 'managed_eu' ? (
        <Switch
          label="Opt out of sending matter documents to Managed EU"
          checked={optedOut}
          disabled={pending}
          onCheckedChange={(checked) =>
            void onUpdate?.({ managedMatterOptOut: checked })
          }
        >
          Opt out of sending matter documents to Managed EU
        </Switch>
      ) : null}
      {settings.monthlyUsage ? (
        <MonthlyUsageCard usage={settings.monthlyUsage} />
      ) : null}
    </div>
  )
}

export function OrganisationAgentAccessReadOnly({
  settings,
  helper,
}: {
  settings: OrganisationAgentSettings
  helper: string
}) {
  const mode = effectiveAccessMode(settings)
  return (
    <>
      <ReadOnlyField
        label="Access mode"
        value={ACCESS_MODE_LABELS[mode]}
        helper={helper}
      />
      <ReadOnlyField
        label="EU sovereign lockdown"
        value={settings.strictLockdown ? 'Enabled (Managed EU only)' : 'Off'}
        helper={helper}
      />
      {mode === 'managed_eu' ? (
        <ReadOnlyField
          label="Managed EU matter document opt-out"
          value={settings.managedMatterOptOut ? 'Opted out' : 'Allowed'}
          helper={helper}
        />
      ) : null}
      {settings.monthlyUsage ? (
        <MonthlyUsageCard usage={settings.monthlyUsage} />
      ) : null}
    </>
  )
}
