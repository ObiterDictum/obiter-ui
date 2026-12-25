import { Button } from '../../primitives/button'
import { Card, CardBody, CardHead } from '../../primitives/card'
import { StatusDot } from '../../primitives/status-dot'
import { formatDate } from './format'
import type { MatterOpenWork, MatterRecord } from './types'

export function MatterOverview({
  matter,
  openWork,
  openWorkUnavailable = false,
  onReviewVerify,
  onReviewRedact,
}: {
  matter: MatterRecord
  openWork: MatterOpenWork | null
  openWorkUnavailable?: boolean
  onReviewVerify?: () => void
  onReviewRedact?: () => void
}) {
  return (
    <div className="ob-matter-overview">
      <Card className="ob-settings-card" aria-labelledby="matter-details">
        <CardHead title="Matter details" titleId="matter-details" />
        <CardBody className="ob-settings-stack">
          {matter.description ? (
            <p className="ob-settings-muted">{matter.description}</p>
          ) : null}
          <dl className="ob-matter-facts">
            <div className="ob-matter-facts__row">
              <dt>Jurisdiction</dt>
              <dd>{matter.primaryJurisdiction}</dd>
            </div>
            <div className="ob-matter-facts__row">
              <dt>Domains</dt>
              <dd>{matter.legalDomains.join(', ') || 'None recorded'}</dd>
            </div>
            <div className="ob-matter-facts__row">
              <dt>Opened</dt>
              <dd>{formatDate(matter.createdAt)}</dd>
            </div>
            <div className="ob-matter-facts__row">
              <dt>Updated</dt>
              <dd>{formatDate(matter.updatedAt)}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>

      <Card className="ob-settings-card" aria-labelledby="matter-open-work">
        <CardHead title="Open work" titleId="matter-open-work" />
        <CardBody>
          {openWorkUnavailable ? (
            <p className="ob-settings-muted">
              Open work could not be loaded. Check your connection and try
              again.
            </p>
          ) : openWork === null ? (
            <p className="ob-settings-subtle">Reading open work…</p>
          ) : openWork.total === 0 ? (
            <p className="ob-settings-muted">Nothing is waiting on a person.</p>
          ) : (
            <div className="ob-settings-stack">
              <ul className="ob-settings-stack ob-settings-stack--tight">
                {openWork.flaggedFindings > 0 ? (
                  <li>
                    <StatusDot tone="danger">
                      {`${openWork.flaggedFindings} flagged`}
                    </StatusDot>
                  </li>
                ) : null}
                {openWork.reviewFindings > 0 ? (
                  <li>
                    <StatusDot tone="warning">
                      {`${openWork.reviewFindings} need review`}
                    </StatusDot>
                  </li>
                ) : null}
                {openWork.redactionDecisions > 0 ? (
                  <li>
                    <StatusDot tone="info">
                      {`${openWork.redactionDecisions} redaction ${
                        openWork.redactionDecisions === 1
                          ? 'decision'
                          : 'decisions'
                      }`}
                    </StatusDot>
                  </li>
                ) : null}
                {openWork.failed > 0 ? (
                  <li>
                    <StatusDot tone="danger">
                      {`${openWork.failed} failed`}
                    </StatusDot>
                  </li>
                ) : null}
              </ul>
              <div className="ob-settings-inline">
                {openWork.flaggedFindings + openWork.reviewFindings > 0 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onReviewVerify}
                  >
                    Review in Verify
                  </Button>
                ) : null}
                {openWork.redactionDecisions + openWork.failed > 0 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onReviewRedact}
                  >
                    Review in Redact
                  </Button>
                ) : null}
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
