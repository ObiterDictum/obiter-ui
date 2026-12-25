import { useState } from 'react'
import { Button } from '../../primitives/button'
import { DatePicker } from '../../primitives/date-picker'
import {
  filterSearchResultRows,
  getReadableCourtLabel,
  searchResultRows,
} from './search-helpers'
import type {
  LegalSearchFetchResponse,
  LegalSearchRequestFilters,
  SearchResultType,
} from './types'

export interface SearchFacetsProps {
  response: LegalSearchFetchResponse
  filters: LegalSearchRequestFilters
  type: SearchResultType
  onTypeChange: (type: SearchResultType) => void
  onFiltersChange: (filters: LegalSearchRequestFilters) => void
  onClear: () => void
}

export function SearchFacets({
  response,
  filters,
  type,
  onTypeChange,
  onFiltersChange,
  onClear,
}: SearchFacetsProps) {
  const rows = searchResultRows(response)
  const judgments = filterSearchResultRows(rows, 'judgments')
  const legislation = filterSearchResultRows(rows, 'legislation')
  const courts = courtCounts(response.hits.map((hit) => hit.court))
  if (filters.court && !courts.includes(filters.court)) {
    courts.push(filters.court)
  }
  const hasFilters = Boolean(
    filters.court || filters.dateFrom || filters.dateTo || type !== 'all',
  )
  const [showAllCourts, setShowAllCourts] = useState(false)
  const visibleCourts = showAllCourts ? courts : courts.slice(0, 5)
  const shownCourts =
    filters.court && !visibleCourts.includes(filters.court)
      ? [filters.court, ...visibleCourts]
      : visibleCourts

  return (
    <aside aria-label="Filters" className="ob-research-facets">
      <div className="ob-research-facets__head">
        <h2 className="ob-research-facets__title">Filters</h2>
        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={onClear}>
            Clear
          </Button>
        ) : null}
      </div>

      <fieldset className="ob-research-facets__group">
        <legend className="ob-research-facets__legend">Type</legend>
        {(
          [
            ['all', 'All results', rows.length],
            ['judgments', 'Case law', judgments.length],
            ['legislation', 'Legislation', legislation.length],
          ] as const
        ).map(([value, label, count]) => (
          <label key={value} className="ob-research-facets__option">
            <input
              type="radio"
              name="search-type"
              value={value}
              checked={type === value}
              disabled={count === 0 && value !== 'all'}
              onChange={() => onTypeChange(value)}
              className="ob-research-facets__control"
            />
            <span className="ob-research-facets__label">{label}</span>
            <span className="ob-research-facets__count">{count}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="ob-research-facets__group">
        <legend className="ob-research-facets__legend">Court</legend>
        <CourtFacet
          value={filters.court}
          courts={shownCourts}
          onChange={(court) => onFiltersChange({ ...filters, court })}
        />
        {courts.length > 5 ? (
          <button
            type="button"
            className="ob-research-facets__more"
            onClick={() => setShowAllCourts((shown) => !shown)}
          >
            {showAllCourts
              ? 'Show fewer courts'
              : `Show ${courts.length - visibleCourts.length} more courts`}
          </button>
        ) : null}
      </fieldset>

      <fieldset className="ob-research-facets__group">
        <legend className="ob-research-facets__legend">Date decided</legend>
        <DatePicker
          label="From"
          value={filters.dateFrom}
          name="search-date-from"
          onChange={(dateFrom) => onFiltersChange({ ...filters, dateFrom })}
        />
        <DatePicker
          label="To"
          value={filters.dateTo}
          name="search-date-to"
          onChange={(dateTo) => onFiltersChange({ ...filters, dateTo })}
        />
      </fieldset>
    </aside>
  )
}

function CourtFacet({
  value,
  courts,
  onChange,
}: {
  value: string
  courts: string[]
  onChange: (court: string) => void
}) {
  return (
    <div className="ob-research-facets__options">
      <label className="ob-research-facets__option">
        <input
          type="radio"
          name="search-court"
          value=""
          checked={value === ''}
          onChange={() => onChange('')}
          className="ob-research-facets__control"
        />
        <span className="ob-research-facets__label">
          All courts and tribunals
        </span>
      </label>
      {courts.map((court) => (
        <label key={court} className="ob-research-facets__option">
          <input
            type="radio"
            name="search-court"
            value={court}
            checked={value === court}
            onChange={() => onChange(court)}
            className="ob-research-facets__control"
          />
          <span className="ob-research-facets__label">
            {getReadableCourtLabel(court)}
          </span>
        </label>
      ))}
    </div>
  )
}

function courtCounts(courts: string[]) {
  const counts = new Map<string, number>()
  for (const court of courts) counts.set(court, (counts.get(court) ?? 0) + 1)
  return [...counts.entries()]
    .sort(
      (a, b) =>
        b[1] - a[1] ||
        getReadableCourtLabel(a[0]).localeCompare(getReadableCourtLabel(b[0])),
    )
    .map(([court]) => court)
}
