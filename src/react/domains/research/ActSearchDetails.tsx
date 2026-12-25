import { buttonClassName } from '../../primitives/button'
import { cn } from '../../lib/cn'
import { formatDate } from './format'
import { legislationStatusDisplay } from './legislation-helpers'
import { provisionHref } from './search-helpers'
import type { LegislationSearchResultHit } from './types'

export function ActSearchDetails({ hit }: { hit: LegislationSearchResultHit }) {
  const act = hit.act
  return (
    <div className="ob-research-act-details">
      <ul aria-label="Act details" className="ob-research-act-details__list">
        <li>{hit.provisionLabel}</li>
        <li>{hit.extent || 'Extent not recorded'}</li>
        <li>
          {act?.enactmentDate
            ? `Royal Assent ${formatDate(act.enactmentDate)}`
            : 'Enactment date not recorded'}
        </li>
        {act ? (
          <>
            <li>
              {act.status === 'repealed'
                ? legislationStatusDisplay('repealed', act.repealedFrom).label
                : 'In force'}
            </li>
            <li>
              {act.totalCount}{' '}
              {act.totalCount === 1 ? 'provision' : 'provisions'} ·{' '}
              {act.withheldCount} may not be up to date
            </li>
          </>
        ) : null}
      </ul>
      {act?.outline.length ? (
        <ul
          aria-label="Act outline"
          className="ob-research-act-details__outline"
        >
          {act.outline.map((part) => (
            <li key={part}>{part}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export interface ActSearchActionsProps {
  hit: LegislationSearchResultHit
  className?: string
}

export function ActSearchActions({ hit, className }: ActSearchActionsProps) {
  return (
    <div className={cn('ob-research-act-actions', className)}>
      <a
        href={provisionHref(hit)}
        className={buttonClassName({ variant: 'primary', size: 'sm' })}
      >
        Read the Act
      </a>
      <a
        href={hit.officialUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="ob-research-text-link"
      >
        legislation.gov.uk
      </a>
    </div>
  )
}
