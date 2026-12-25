import type { ReactNode } from 'react'
import {
  integrationGroupTitle,
  integrationWorksWith,
} from './integrations-catalogue'
import { IntegrationStatusBadge } from './integration-status'
import { IntegrationTile, brandWash } from './integration-tile'
import type { Integration, IntegrationStatus } from '../types'

export function IntegrationDetailHeader({
  integration,
  status,
  action,
}: {
  integration: Integration
  status: IntegrationStatus
  action?: ReactNode
}) {
  return (
    <header
      aria-labelledby="integration-name"
      className="ob-integration-detail-header"
    >
      <div
        aria-hidden
        className="ob-integration-detail-header__wash"
        style={{ background: brandWash(integration, '16%') }}
      />
      <div className="ob-integration-detail-header__inner">
        <div className="ob-integration-detail-header__top">
          <div className="ob-integration-detail-header__main">
            <IntegrationTile integration={integration} size="detail" />
            <div className="ob-integration-detail-header__copy">
              <div className="ob-integration-detail-header__title-row">
                <h2 id="integration-name" className="ob-integration-title">
                  {integration.name}
                </h2>
                <IntegrationStatusBadge status={status} />
              </div>
              <p className="ob-integration-detail-header__summary">
                {integration.summary}
              </p>
            </div>
          </div>
          {action ? (
            <div className="ob-integration-detail-header__action">{action}</div>
          ) : null}
        </div>
        <dl className="ob-integration-detail-header__facts">
          <div className="ob-integration-fact-row">
            <dt>Category</dt>
            <dd>{integrationGroupTitle(integration)}</dd>
          </div>
          <div className="ob-integration-fact-row">
            <dt>Works with</dt>
            <dd className="ob-integration-fact-row__tags">
              {integrationWorksWith(integration).map((tag) => (
                <span key={tag} className="ob-integration-fact">
                  {tag}
                </span>
              ))}
            </dd>
          </div>
          <div className="ob-integration-fact-row ob-integration-fact-row__leaves">
            <dt>Leaves Obiter</dt>
            <dd>{integration.leaves}</dd>
          </div>
        </dl>
      </div>
    </header>
  )
}
