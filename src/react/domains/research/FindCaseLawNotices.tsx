import { Info } from '../../icons'
import { cn } from '../../lib/cn'

export interface FindCaseLawNoticesProps {
  className?: string
}

export function FindCaseLawNotices({ className }: FindCaseLawNoticesProps) {
  return (
    <details
      open
      aria-label="Find Case Law licence notices"
      className={cn('ob-research-notices', className)}
    >
      <summary className="ob-research-notices__summary">
        <Info aria-hidden size={16} className="ob-research-notices__icon" />
        <span>Find Case Law notices</span>
        <span className="ob-research-notices__toggle" aria-hidden>
          +
        </span>
      </summary>
      <div className="ob-research-notices__body">
        <p>
          <strong>
            This material only partially represents court and tribunal activity.
          </strong>{' '}
          Find Case Law does not contain every judgment or decision.
        </p>
        <p>
          Crown copyright material reproduced by permission of The National
          Archives. The contents of the judgment can be used under the Open
          Justice - Licence.
        </p>
      </div>
    </details>
  )
}
