import { ArrowRight, ShareNetwork } from '../../../icons'
import { buttonClassName } from '../../../primitives/button'
import { IntegrationRule } from './integration-rule'
import { IntegrationStatusBadge } from './integration-status'
import { IntegrationTile, brandWash } from './integration-tile'
import { integrationHref } from './integration-card'
import type { Integration } from '../types'

export interface ConnectedIntegration {
  integration: Integration
  facts: readonly string[]
}

export function ConnectedStrip({
  connected,
  firstAvailable,
  onOpen,
}: {
  connected: readonly ConnectedIntegration[]
  firstAvailable: Integration | undefined
  onOpen?: (integration: Integration) => void
}) {
  if (connected.length === 0) {
    return <ConnectedEmpty firstAvailable={firstAvailable} onOpen={onOpen} />
  }
  return (
    <section
      aria-labelledby="integrations-connected-heading"
      className="ob-settings-stack"
    >
      <IntegrationRule
        id="integrations-connected-heading"
        label="Connected"
        count={connected.length}
      />
      <ul className="ob-integration-connected-grid">
        {connected.map(({ integration, facts }) => (
          <li
            key={integration.id}
            className="ob-integration-connected-grid__item"
          >
            <ConnectedCard
              integration={integration}
              facts={facts}
              onOpen={onOpen}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ConnectedCard({
  integration,
  facts,
  onOpen,
}: {
  integration: Integration
  facts: readonly string[]
  onOpen?: (integration: Integration) => void
}) {
  const href = integrationHref(integration)
  return (
    <article
      style={{ backgroundImage: brandWash(integration, '12%') }}
      className="ob-integration-connected-card"
    >
      <a
        href={href}
        aria-label={`Open ${integration.name}`}
        className="ob-integration-card__overlay"
        onClick={
          onOpen
            ? (event) => {
                event.preventDefault()
                onOpen(integration)
              }
            : undefined
        }
      />
      <IntegrationTile integration={integration} size="featured" />
      <div className="ob-integration-connected-card__copy">
        <div className="ob-integration-card__head">
          <h4 className="ob-integration-card__title">{integration.name}</h4>
          <IntegrationStatusBadge status="connected" />
        </div>
        {facts.length > 0 ? (
          <p className="ob-integration-connected-card__facts">
            {facts.map((fact) => (
              <span key={fact} className="ob-integration-fact">
                {fact}
              </span>
            ))}
          </p>
        ) : null}
        <p className="ob-integration-card__summary">{integration.summary}</p>
      </div>
      <span className="ob-integration-card__more ob-integration-card__more--wide">
        Open
        <ArrowRight size={12} aria-hidden />
      </span>
    </article>
  )
}

function ConnectedEmpty({
  firstAvailable,
  onOpen,
}: {
  firstAvailable: Integration | undefined
  onOpen?: (integration: Integration) => void
}) {
  return (
    <aside className="ob-integration-empty-strip">
      <span aria-hidden className="ob-integration-empty-strip__icon">
        <ShareNetwork size={18} />
      </span>
      <div className="ob-integration-empty-strip__copy">
        <p className="ob-integration-card__title">Nothing connected yet</p>
        <p className="ob-integration-card__summary">
          Connect a tool and the agent works where your team already does,
          inside the permissions you set here.
        </p>
      </div>
      {firstAvailable ? (
        <a
          href={integrationHref(firstAvailable)}
          onClick={
            onOpen
              ? (event) => {
                  event.preventDefault()
                  onOpen(firstAvailable)
                }
              : undefined
          }
          className={buttonClassName({
            variant: 'ghost',
            size: 'sm',
            className: 'ob-integration-empty-strip__link',
          })}
        >
          Start with {firstAvailable.name}
        </a>
      ) : null}
    </aside>
  )
}
