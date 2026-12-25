import { Button } from '../../primitives/button'
import { formatDdMmYyyy } from '../../primitives/date-picker'
import { getCourtLabel } from './search-helpers'
import type { SearchResultType } from './types'

export interface SearchToolbarProps {
  summary: string
  court: string
  dateFrom: string
  dateTo: string
  type: SearchResultType
  onRemoveCourt: () => void
  onRemoveDateFrom: () => void
  onRemoveDateTo: () => void
  onRemoveType: () => void
  onClear: () => void
}

export function SearchToolbar({
  summary,
  court,
  dateFrom,
  dateTo,
  type,
  onRemoveCourt,
  onRemoveDateFrom,
  onRemoveDateTo,
  onRemoveType,
  onClear,
}: SearchToolbarProps) {
  const hasFilters = Boolean(court || dateFrom || dateTo || type !== 'all')
  return (
    <div className="ob-research-toolbar">
      {court ? (
        <FilterChip
          label={getCourtLabel(court)}
          removeLabel={`Remove ${getCourtLabel(court)} filter`}
          onRemove={onRemoveCourt}
        />
      ) : null}
      {dateFrom ? (
        <FilterChip
          label={`From ${formatDdMmYyyy(dateFrom)}`}
          removeLabel={`Remove from ${formatDdMmYyyy(dateFrom)} filter`}
          onRemove={onRemoveDateFrom}
        />
      ) : null}
      {dateTo ? (
        <FilterChip
          label={`To ${formatDdMmYyyy(dateTo)}`}
          removeLabel={`Remove to ${formatDdMmYyyy(dateTo)} filter`}
          onRemove={onRemoveDateTo}
        />
      ) : null}
      {type !== 'all' ? (
        <FilterChip
          label={type === 'judgments' ? 'Case law' : 'Legislation'}
          removeLabel="Remove type filter"
          onRemove={onRemoveType}
        />
      ) : null}
      {hasFilters ? (
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear all
        </Button>
      ) : null}
      <span className="ob-research-toolbar__summary">{summary}</span>
    </div>
  )
}

function FilterChip({
  label,
  removeLabel,
  onRemove,
}: {
  label: string
  removeLabel: string
  onRemove: () => void
}) {
  return (
    <span className="ob-research-toolbar__chip">
      {label}
      <button
        type="button"
        aria-label={removeLabel}
        className="ob-research-toolbar__chip-remove"
        onClick={onRemove}
      >
        ×
      </button>
    </span>
  )
}
