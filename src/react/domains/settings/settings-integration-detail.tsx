import { ArrowLeft } from '../../icons'
import { Skeleton } from '../../primitives/skeleton'
import { DiscordIntegrationSetup } from './integrations/discord-integration-setup'
import { IntegrationAccess } from './integrations/integration-access'
import { IntegrationCapabilities } from './integrations/integration-capabilities'
import { IntegrationDetailHeader } from './integrations/integration-detail-header'
import type {
  DiscordBotPublicStatus,
  Integration,
  IntegrationStatus,
} from './types'

export interface IntegrationDetailProps {
  integration: Integration
  status: IntegrationStatus
  organisationName: string
  canManage: boolean
  discordStatus?: DiscordBotPublicStatus | null
  onBack?: () => void
}

export function IntegrationDetail({
  integration,
  status,
  organisationName,
  canManage,
  discordStatus = null,
  onBack,
}: IntegrationDetailProps) {
  const live = status === 'connected' || status === 'available'
  const planned = status === 'planned'

  return (
    <div className="ob-integration-detail">
      <div>
        <a
          href="#settings-integrations"
          onClick={
            onBack
              ? (event) => {
                  event.preventDefault()
                  onBack()
                }
              : undefined
          }
          className="ob-integration-back"
        >
          <ArrowLeft size={14} aria-hidden />
          All integrations
        </a>
      </div>

      <IntegrationDetailHeader
        integration={integration}
        status={status}
        action={<DetailAction status={status} />}
      />

      <div className="ob-integration-detail__body">
        <div className="ob-integration-detail__main">
          <p className="ob-integration-detail__description">
            {integration.description}
          </p>
          {integration.id === 'discord' ? (
            <DiscordIntegrationSetup status={discordStatus} />
          ) : null}
          <IntegrationCapabilities
            integration={integration}
            enabled={status === 'connected'}
            planned={planned}
          />
        </div>
        <IntegrationAccess
          integration={integration}
          organisationName={organisationName}
          canManage={canManage}
          approvalOn={live}
        />
      </div>
    </div>
  )
}

function DetailAction({ status }: { status: IntegrationStatus }) {
  if (status === 'checking') {
    return <Skeleton className="ob-integration-detail__action-skeleton" />
  }
  if (status === 'planned') {
    return (
      <span className="ob-integration-detail__planned">
        Planned. Not available yet.
      </span>
    )
  }
  return null
}
