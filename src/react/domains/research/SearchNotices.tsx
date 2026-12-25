import { Card, CardBody } from '../../primitives/card'
import {
  getLegislationScheduleGuidanceFeedback,
  getLegislationScheduleResubmitQuery,
} from './search-helpers'
import type { LegalSearchFetchResponse } from './types'

export interface SearchNoticesProps {
  response: LegalSearchFetchResponse
  onResubmit?: (query: string) => void
}

export function SearchNotices({ response, onResubmit }: SearchNoticesProps) {
  const legislationNote = response.diagnostics?.legislationNote
  const guidance = response.diagnostics?.legislationScheduleGuidance
  const guidanceFeedback = guidance
    ? getLegislationScheduleGuidanceFeedback(guidance)
    : null
  const resubmitQuery = guidance
    ? getLegislationScheduleResubmitQuery(guidance)
    : null
  const legislationVerdict =
    Boolean(guidance) ||
    ((response.diagnostics?.legislationNotHeld === true ||
      response.diagnostics?.legislationTitleUnresolved === true ||
      response.diagnostics?.legislationAmbiguous === true) &&
      Boolean(legislationNote))
  const judgmentFailed = response.diagnostics?.judgmentSearchFailed === true
  const legislationFailed =
    response.diagnostics?.legislationSearchFailed === true
  const hasLegislation = (response.groups ?? []).some(
    (group) => group.hits.length > 0,
  )

  return (
    <>
      {judgmentFailed || legislationFailed ? (
        <Card role="status">
          <CardBody className="ob-research-notices__card">
            {incompleteCoverageMessage(judgmentFailed, legislationFailed)}
          </CardBody>
        </Card>
      ) : null}
      {legislationVerdict && !hasLegislation ? (
        <Card role="status">
          <CardBody className="ob-research-notices__card ob-research-notices__card--stack">
            <p>{guidanceFeedback ? guidanceFeedback.body : legislationNote}</p>
            {resubmitQuery && onResubmit ? (
              <button
                type="button"
                className="ob-research-notices__action"
                onClick={() => onResubmit(resubmitQuery)}
              >
                Use this citation
              </button>
            ) : null}
          </CardBody>
        </Card>
      ) : null}
    </>
  )
}

function incompleteCoverageMessage(
  judgmentSearchFailed: boolean,
  legislationSearchFailed: boolean,
) {
  if (judgmentSearchFailed && legislationSearchFailed) {
    return 'Part of this search failed, so these results may be incomplete.'
  }
  if (legislationSearchFailed) {
    return 'Legislation could not be searched this time, so these results may be incomplete.'
  }
  return 'Case law could not be searched this time, so these results may be incomplete.'
}
