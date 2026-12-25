import { ArrowSquareOut } from '../../../icons'
import { buttonClassName } from '../../../primitives/button'
import { SectionHeading } from '../settings-fields'
import type { DiscordBotPublicStatus } from '../types'

export function DiscordIntegrationSetup({
  status,
}: {
  status: DiscordBotPublicStatus | null
}) {
  const botName = status?.botName ?? 'Heilbron'
  const primaryCommand = status?.primaryCommand ?? 'ask'
  const inviteUrl = status?.available ? status.inviteUrl : null

  return (
    <section
      aria-labelledby="discord-setup-heading"
      className="ob-integration-setup"
    >
      <div className="ob-integration-setup__head">
        <SectionHeading
          id="discord-setup-heading"
          level="h3"
          title={`Add ${botName} to Discord`}
          description="Obiter runs one shared Discord bot. Once Obiter staff approves your server, members can ask legal questions and open ontology maps directly in Discord."
        />
        {inviteUrl ? (
          <a
            href={inviteUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonClassName({
              variant: 'primary',
              size: 'sm',
              className: 'ob-integration-setup__action',
            })}
          >
            Add to Discord
            <ArrowSquareOut size={14} aria-hidden />
          </a>
        ) : (
          <span className="ob-integration-setup__managed">
            Managed by Obiter staff
          </span>
        )}
      </div>

      <dl className="ob-integration-setup__facts">
        <div>
          <dt className="ob-settings-subtle">Slash commands</dt>
          <dd className="ob-settings-mono ob-settings-item">
            /{primaryCommand}, /research, /map
          </dd>
        </div>
        <div>
          <dt className="ob-settings-subtle">Ontology maps</dt>
          <dd className="ob-settings-item">
            {status?.activityEnabled
              ? 'Interactive Discord Activity + browser link'
              : 'Preview + browser link'}
          </dd>
        </div>
        <div>
          <dt className="ob-settings-subtle">Server approval</dt>
          <dd className="ob-settings-item">
            Enrolled and managed by Obiter staff
          </dd>
        </div>
      </dl>
    </section>
  )
}
