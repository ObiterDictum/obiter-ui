import { Badge } from '../../primitives/badge'
import { cn } from '../../lib/cn'

export interface CompareDifference {
  id: string
  kind: 'added' | 'removed' | 'changed'
  label: string
  before?: string
  after?: string
  meta?: string
}

const differenceCopy: Record<
  CompareDifference['kind'],
  { label: string; tone: 'success' | 'danger' | 'warning' }
> = {
  added: { label: 'Added', tone: 'success' },
  removed: { label: 'Removed', tone: 'danger' },
  changed: { label: 'Changed', tone: 'warning' },
}

export interface DocumentCompareDifferencesProps {
  differences: readonly CompareDifference[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  headingLevel?: 2 | 3 | 4
  className?: string
}

export function DocumentCompareDifferences({
  differences,
  selectedId = null,
  onSelect,
  headingLevel = 4,
  className,
}: DocumentCompareDifferencesProps) {
  const Heading = (
    headingLevel === 2 ? 'h2' : headingLevel === 4 ? 'h4' : 'h3'
  ) as 'h2' | 'h3' | 'h4'
  const counts = {
    added: differences.filter((item) => item.kind === 'added').length,
    removed: differences.filter((item) => item.kind === 'removed').length,
    changed: differences.filter((item) => item.kind === 'changed').length,
  }
  return (
    <section
      className={cn('ob-doc-differences', className)}
      aria-label="Document differences"
    >
      <div className="ob-doc-differences__head">
        <Heading className="ob-doc-differences__title">Differences</Heading>
        <p className="ob-doc-differences__counts" role="status">
          {counts.added} added · {counts.removed} removed · {counts.changed}{' '}
          changed
        </p>
      </div>
      {differences.length === 0 ? (
        <p className="ob-doc-panel__empty">
          No differences were found between these versions.
        </p>
      ) : (
        <ol className="ob-doc-differences__list">
          {differences.map((difference) => {
            const copy = differenceCopy[difference.kind]
            const selected = selectedId === difference.id
            const inner = (
              <>
                <span className="ob-doc-differences__top">
                  <span className="ob-doc-differences__label">
                    {difference.label}
                  </span>
                  <Badge tone={copy.tone}>{copy.label}</Badge>
                </span>
                {difference.before ? (
                  <del className="ob-doc-differences__before">
                    {difference.before}
                  </del>
                ) : null}
                {difference.after ? (
                  <ins className="ob-doc-differences__after">
                    {difference.after}
                  </ins>
                ) : null}
                {difference.meta ? (
                  <span className="ob-doc-differences__meta">
                    {difference.meta}
                  </span>
                ) : null}
              </>
            )
            return (
              <li key={difference.id}>
                {onSelect ? (
                  <button
                    type="button"
                    className="ob-doc-differences__item is-interactive"
                    data-selected={selected ? 'true' : 'false'}
                    aria-pressed={selected}
                    onClick={() => onSelect(difference.id)}
                  >
                    {inner}
                  </button>
                ) : (
                  <div className="ob-doc-differences__item">{inner}</div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export interface RedlineSegment {
  id: string
  text: string
  change: 'same' | 'added' | 'removed'
}

export interface DocumentCompareRedlineProps {
  segments: readonly RedlineSegment[]
  title?: string
  headingLevel?: 2 | 3 | 4
  className?: string
}

export function DocumentCompareRedline({
  segments,
  title = 'Redline',
  headingLevel = 4,
  className,
}: DocumentCompareRedlineProps) {
  const Heading = (
    headingLevel === 2 ? 'h2' : headingLevel === 4 ? 'h4' : 'h3'
  ) as 'h2' | 'h3' | 'h4'
  const added = segments.filter((segment) => segment.change === 'added').length
  const removed = segments.filter(
    (segment) => segment.change === 'removed',
  ).length
  return (
    <section
      className={cn('ob-doc-redline', className)}
      aria-label="Redline comparison"
    >
      <div className="ob-doc-redline__head">
        <Heading className="ob-doc-redline__title">{title}</Heading>
        <p className="ob-doc-redline__counts" role="status">
          {added} added · {removed} removed
        </p>
      </div>
      <p className="ob-doc-redline__text">
        {segments.map((segment) =>
          segment.change === 'added' ? (
            <ins key={segment.id} className="ob-doc-redline__added">
              {segment.text}
            </ins>
          ) : segment.change === 'removed' ? (
            <del key={segment.id} className="ob-doc-redline__removed">
              {segment.text}
            </del>
          ) : (
            <span key={segment.id}>{segment.text}</span>
          ),
        )}
      </p>
      <p className="ob-doc-redline__legend">
        <span className="ob-doc-redline__legend-item ob-doc-redline__legend-item--added">
          Underlined text was added
        </span>
        <span className="ob-doc-redline__legend-item ob-doc-redline__legend-item--removed">
          Struck text was removed
        </span>
      </p>
    </section>
  )
}
