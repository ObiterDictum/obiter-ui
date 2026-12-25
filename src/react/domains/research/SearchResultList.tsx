import { Button } from '../../primitives/button'
import { StatusDot } from '../../primitives/status-dot'
import { cn } from '../../lib/cn'
import { ActSearchActions, ActSearchDetails } from './ActSearchDetails'
import { FindCaseLawNotices } from './FindCaseLawNotices'
import {
  judgmentHref,
  provisionHref,
  getReadableCourtLabel,
  isFindCaseLawSource,
} from './search-helpers'
import {
  JudgmentExtractProvenance,
  LegislationExtractProvenance,
  SearchSnippet,
} from './SearchSnippet'
import { formatDate } from './format'
import { legislationStatusDisplay } from './legislation-helpers'
import type { SearchResultRow } from './types'

export interface SearchResultListProps {
  rows: SearchResultRow[]
  selectedIndex: number
  onSelectIndex: (index: number) => void
  onPreview: (index: number) => void
}

export function SearchResultList({
  rows,
  selectedIndex,
  onSelectIndex,
  onPreview,
}: SearchResultListProps) {
  return (
    <ul className="ob-research-results" aria-label="Search results">
      {rows.map((row, index) => (
        <li
          key={`${row.kind}-${row.hit.id}`}
          className="ob-research-results__cell"
        >
          {row.kind === 'judgment' ? (
            <JudgmentResult
              row={row}
              index={index}
              selected={selectedIndex === index}
              onSelect={() => onSelectIndex(index)}
              onPreview={() => onPreview(index)}
            />
          ) : (
            <LegislationResult
              row={row}
              index={index}
              selected={selectedIndex === index}
              onSelect={() => onSelectIndex(index)}
              onPreview={() => onPreview(index)}
            />
          )}
        </li>
      ))}
    </ul>
  )
}

function JudgmentResult({
  row,
  index,
  selected,
  onSelect,
  onPreview,
}: {
  row: Extract<SearchResultRow, { kind: 'judgment' }>
  index: number
  selected: boolean
  onSelect: () => void
  onPreview: () => void
}) {
  const hit = row.hit
  const snippet = hit.snippets?.[0]
  return (
    <article
      aria-current={selected ? 'true' : undefined}
      data-result-index={index}
      data-current={selected ? 'true' : undefined}
      className={cn('ob-research-result', selected && 'is-selected')}
      onFocus={onSelect}
      onMouseEnter={onSelect}
    >
      <div className="ob-research-result__head">
        <h3 className="ob-research-result__title">
          <a href={judgmentHref(hit)} className="ob-research-result__link">
            {hit.title}
          </a>
        </h3>
        <Button
          variant="secondary"
          size="sm"
          className="ob-research-result__preview"
          onClick={onPreview}
        >
          Preview
        </Button>
      </div>
      <p className="ob-research-result__meta">
        <span>{hit.neutralCitation ?? 'No neutral citation'}</span>
        <span aria-hidden>·</span>
        <span>{getReadableCourtLabel(hit.court)}</span>
        <span aria-hidden>·</span>
        <span className="ob-research-tabular">
          {formatDate(hit.dateDecided)}
        </span>
      </p>
      {snippet ? (
        <>
          <SearchSnippet
            snippet={snippet}
            className="ob-research-result__snippet"
          />
          <JudgmentExtractProvenance hit={hit} snippet={snippet} />
        </>
      ) : (
        <p className="ob-research-result__empty">
          No extracted text for this result. Open the judgment to read the
          source.
        </p>
      )}
      <div className="ob-research-result__actions">
        <a href={judgmentHref(hit)} className="ob-research-text-link">
          Open judgment
        </a>
      </div>
      {isFindCaseLawSource(hit.sourceUrl) ? (
        <FindCaseLawNotices className="ob-research-result__notices" />
      ) : null}
    </article>
  )
}

function LegislationResult({
  row,
  index,
  selected,
  onSelect,
  onPreview,
}: {
  row: Extract<SearchResultRow, { kind: 'legislation' }>
  index: number
  selected: boolean
  onSelect: () => void
  onPreview: () => void
}) {
  const hit = row.hit
  const isAct = !hit.labelPath
  const status = legislationStatusDisplay(
    hit.legislationStatus,
    hit.repealedFrom,
  )
  const extract = hit.snippets?.[0]?.text ?? hit.text
  const href = provisionHref(hit)
  return (
    <article
      aria-current={selected ? 'true' : undefined}
      data-result-index={index}
      data-current={selected ? 'true' : undefined}
      className={cn('ob-research-result', selected && 'is-selected')}
      onFocus={onSelect}
      onMouseEnter={onSelect}
    >
      <div className="ob-research-result__head">
        <h3 className="ob-research-result__title">
          <a href={href} className="ob-research-result__link">
            {isAct ? hit.title : `${hit.provisionLabel} · ${hit.title}`}
          </a>
        </h3>
        <Button
          variant="secondary"
          size="sm"
          className="ob-research-result__preview"
          onClick={onPreview}
        >
          Preview
        </Button>
      </div>
      {isAct ? (
        <div className="ob-research-result__act">
          <ActSearchDetails hit={hit} />
          <ActSearchActions hit={hit} />
        </div>
      ) : (
        <>
          <div className="ob-research-result__meta">
            <span>{hit.extent ? hit.extent : 'Extent not recorded'}</span>
            <span aria-hidden>·</span>
            <StatusDot tone={status.tone}>{status.label}</StatusDot>
          </div>
          {extract ? (
            <>
              <p className="ob-research-result__extract">
                {hit.legislationStatus === 'amended_not_held' ? (
                  <span className="ob-research-result__warning">
                    May not be up to date:{' '}
                  </span>
                ) : null}
                {extract}
              </p>
              <LegislationExtractProvenance hit={hit} />
            </>
          ) : (
            <p className="ob-research-result__empty">{hit.notice}</p>
          )}
        </>
      )}
    </article>
  )
}
