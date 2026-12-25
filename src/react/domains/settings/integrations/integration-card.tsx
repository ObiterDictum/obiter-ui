import type { MouseEvent } from 'react'
import { ArrowRight } from '../../../icons'
import { buttonClassName } from '../../../primitives/button'
import { cn } from '../../../lib/cn'
import { IntegrationStatusChip } from './integration-status'
import { IntegrationTile } from './integration-tile'
import type { Integration, IntegrationStatus } from '../types'

export function integrationSearch(integration: Integration) {
  return { section: 'integrations', integration: integration.id }
}

export function integrationHref(integration: Integration) {
  return `#settings-integration-${integration.id}`
}

export function IntegrationCard({
  integration,
  status,
  canConnect,
  href,
  onOpen,
}: {
  integration: Integration
  status: IntegrationStatus
  canConnect: boolean
  href?: string
  onOpen?: (integration: Integration) => void
}) {
  const planned = status === 'planned'
  const connect = status === 'available' && canConnect
  const target = href ?? integrationHref(integration)
  const handleOpen = onOpen
    ? (event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        onOpen(integration)
      }
    : undefined
  return (
    <article className="ob-integration-card">
      <a
        href={target}
        onClick={handleOpen}
        aria-label={`Open ${integration.name}`}
        className="ob-integration-card__overlay"
      />
      <div className="ob-integration-card__head">
        <IntegrationTile
          integration={integration}
          tone={planned ? 'quiet' : 'solid'}
        />
        <h4 className="ob-integration-card__title">{integration.name}</h4>
      </div>
      <p
        className={cn(
          'ob-integration-card__summary',
          planned && 'ob-integration-card__summary--quiet',
        )}
      >
        {integration.summary}
      </p>
      <div className="ob-integration-card__foot">
        <IntegrationStatusChip status={status} />
        {connect ? (
          <a
            href={target}
            onClick={handleOpen}
            aria-label={`Connect ${integration.name}`}
            className={buttonClassName({
              variant: 'secondary',
              size: 'sm',
              className: 'ob-integration-card__action',
            })}
          >
            Connect
            <ArrowRight size={14} aria-hidden />
          </a>
        ) : (
          <span className="ob-integration-card__more">
            <span aria-hidden>Open</span>
            <ArrowRight size={12} aria-hidden />
          </span>
        )}
      </div>
    </article>
  )
}
