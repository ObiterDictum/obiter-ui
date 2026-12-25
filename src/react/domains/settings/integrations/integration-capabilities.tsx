import { Info } from '../../../icons'
import { Switch } from '../../../primitives/switch'
import { cn } from '../../../lib/cn'
import { CAPABILITY_ICONS } from './integration-capability-icons'
import { SectionHeading } from '../settings-fields'
import type { Integration } from '../types'

export const BARE_SWITCH = 'ob-settings-switch--bare'

function ignore() {}

export function IntegrationCapabilities({
  integration,
  enabled,
  planned,
}: {
  integration: Integration
  enabled: boolean
  planned: boolean
}) {
  return (
    <section
      aria-labelledby="integration-capabilities-heading"
      className="ob-settings-stack"
    >
      <SectionHeading
        id="integration-capabilities-heading"
        level="h3"
        title="What the agent can do"
        description="Each ability you allow is one the agent may use in your matters."
      />
      {planned ? (
        <p className="ob-integration-info">
          <Info size={14} aria-hidden className="ob-integration-info__icon" />
          Coming with {integration.name}. These abilities switch on when it
          ships.
        </p>
      ) : null}
      <ul className="ob-integration-capabilities">
        {integration.capabilities.map((capability, index) => {
          const Icon = CAPABILITY_ICONS[capability.icon]
          return (
            <li
              key={capability.title}
              className={cn(
                'ob-integration-capability',
                index > 0 && 'ob-integration-capability--divided',
              )}
            >
              <span aria-hidden className="ob-integration-capability__icon">
                <Icon size={16} />
              </span>
              <div className="ob-integration-capability__copy">
                <p className="ob-settings-item">{capability.title}</p>
                <p className="ob-settings-caption">{capability.description}</p>
              </div>
              <Switch
                label={capability.title}
                checked={enabled}
                onCheckedChange={ignore}
                disabled
                className={cn(
                  BARE_SWITCH,
                  !enabled && 'ob-settings-switch--dim',
                )}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
