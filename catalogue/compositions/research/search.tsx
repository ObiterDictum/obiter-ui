import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { Button, IconButton, SegmentedControl, SidePanel } from '@obiter/ui'
import { X } from '@obiter/ui/icons'
import {
  SearchCommandBar,
  SearchFacets,
  SearchFeedbackPanel,
  SearchKeyboardShortcuts,
  SearchLanding,
  SearchNotices,
  SearchPagination,
  SearchPreview,
  SearchResultList,
  SearchToolbar,
  countActiveLegalSearchFilters,
  filterSearchResultRows,
  formatResultSummary,
  getCourtLabel,
  getLegalSearchEmptyFeedback,
  getLegalSearchElsewhereLinks,
  searchResultRows,
  type LegalSearchFetchResponse,
  type LegalSearchRequestFilters,
  type SearchResultRow,
  type SearchResultType,
} from '@obiter/ui/research'
import { syntheticRecentSearches, syntheticSearchResponse } from './data'

type SearchScenario = 'results' | 'landing' | 'loading' | 'empty' | 'error'

const scenarioOptions: Array<{ value: SearchScenario; label: string }> = [
  { value: 'results', label: 'Results' },
  { value: 'landing', label: 'Landing' },
  { value: 'loading', label: 'Searching' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
]

const courtShortcuts = [
  { code: 'uksc', label: 'UKSC' },
  { code: 'ewca/civ', label: 'EWCA Civ' },
  { code: 'ewhc/kb', label: 'EWHC KB' },
]

function responseFromRows(
  rows: SearchResultRow[],
  base: LegalSearchFetchResponse,
): LegalSearchFetchResponse {
  return {
    ...base,
    hits: rows.flatMap((row) => (row.kind === 'judgment' ? [row.hit] : [])),
    groups: [
      {
        key: 'legislation',
        label: 'Legislation',
        hits: rows.flatMap((row) =>
          row.kind === 'legislation' ? [row.hit] : [],
        ),
      },
    ],
  }
}

export function SearchComposition() {
  const [scenario, setScenario] = useState<SearchScenario>('results')
  const [query, setQuery] = useState('synthetic duty of care')
  const [submittedQuery, setSubmittedQuery] = useState('synthetic duty of care')
  const [type, setType] = useState<SearchResultType>('all')
  const [filters, setFilters] = useState<LegalSearchRequestFilters>({
    court: '',
    dateFrom: '',
    dateTo: '',
  })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [recentSearches, setRecentSearches] = useState([
    ...syntheticRecentSearches,
  ])
  const [pageNote, setPageNote] = useState('')
  const filtersId = useId()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== '?' || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.closest('input, textarea, select, [contenteditable="true"]') ||
          target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      setShortcutsOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filteredRows = useMemo(() => {
    let rows = searchResultRows(syntheticSearchResponse)
    if (filters.court) {
      rows = rows.filter(
        (row) => row.kind === 'judgment' && row.hit.court === filters.court,
      )
    }
    if (filters.dateFrom) {
      rows = rows.filter(
        (row) =>
          row.kind === 'judgment' && row.hit.dateDecided >= filters.dateFrom,
      )
    }
    if (filters.dateTo) {
      rows = rows.filter(
        (row) =>
          row.kind === 'judgment' && row.hit.dateDecided <= filters.dateTo,
      )
    }
    return rows
  }, [filters])
  const filteredResponse = useMemo(
    () => responseFromRows(filteredRows, syntheticSearchResponse),
    [filteredRows],
  )
  const rows = useMemo(
    () => filterSearchResultRows(filteredRows, type),
    [filteredRows, type],
  )
  const safeIndex = Math.min(selectedIndex, Math.max(rows.length - 1, 0))
  const selectedRow = rows[safeIndex]
  const activeFilterCount = countActiveLegalSearchFilters(filters)
  const hasToolbarFilters = Boolean(
    filters.court || filters.dateFrom || filters.dateTo || type !== 'all',
  )

  function clearFilters() {
    setFilters({ court: '', dateFrom: '', dateTo: '' })
    setType('all')
    setSelectedIndex(0)
  }

  function changeFilters(next: LegalSearchRequestFilters) {
    setFilters(next)
    setSelectedIndex(0)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = query.trim()
    if (!next) {
      setScenario('landing')
      return
    }
    setSubmittedQuery(next)
    setRecentSearches((current) => [
      next,
      ...current.filter((item) => item !== next),
    ])
    setScenario('results')
    setSelectedIndex(0)
  }

  const emptyFeedback = getLegalSearchEmptyFeedback({
    query: submittedQuery,
    filtersActive: activeFilterCount > 0,
  })

  return (
    <div className="ob-research-searchview">
      <div className="ob-research-searchview__head">
        <div>
          <h3 className="ob-research-searchview__heading">Search</h3>
          <p className="ob-research-searchview__lede">
            UK case law and legislation. Every result links to the source.
            Synthetic catalogue data only.
          </p>
        </div>
        <div className="ob-research-searchview__controls">
          <SearchCommandBar
            isSearching={scenario === 'loading'}
            query={query}
            onQueryChange={setQuery}
            onClear={() => {
              setQuery('')
              setSubmittedQuery('')
              setScenario('landing')
            }}
            onSubmit={submit}
          />
          <div className="ob-research-searchview__scenario-row">
            <SegmentedControl
              label="Search scenario"
              size="sm"
              value={scenario}
              onValueChange={(value) => {
                setScenario(value as SearchScenario)
                setPageNote('')
              }}
              options={scenarioOptions}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShortcutsOpen(true)}
            >
              Keyboard shortcuts
            </Button>
          </div>
        </div>
      </div>

      {scenario === 'landing' ? (
        <SearchLanding
          courtLabel="All courts and tribunals"
          courtShortcuts={courtShortcuts}
          recentSearches={recentSearches}
          onCourtShortcut={(court) => {
            changeFilters({ ...filters, court })
            setScenario('results')
          }}
          onRecentSearch={(value) => {
            setQuery(value)
            setSubmittedQuery(value)
            setScenario('results')
          }}
          onRunQuery={(value) => {
            setQuery(value)
            setSubmittedQuery(value)
            setScenario('results')
          }}
          onClearRecents={() => setRecentSearches([])}
        />
      ) : scenario === 'results' ? (
        <>
          <SearchToolbar
            court={filters.court}
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            type={type}
            summary={formatResultSummary(filteredResponse, undefined, type)}
            onClear={clearFilters}
            onRemoveCourt={() => changeFilters({ ...filters, court: '' })}
            onRemoveDateFrom={() => changeFilters({ ...filters, dateFrom: '' })}
            onRemoveDateTo={() => changeFilters({ ...filters, dateTo: '' })}
            onRemoveType={() => {
              setType('all')
              setSelectedIndex(0)
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            className="ob-research-searchview__filters-toggle"
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            {activeFilterCount > 0
              ? `Filters (${String(activeFilterCount)})`
              : 'Filters'}
          </Button>
          <div className="ob-research-searchview__grid">
            <div
              id={filtersId}
              className="ob-research-searchview__filters"
              data-open={filtersOpen}
            >
              <SearchFacets
                response={syntheticSearchResponse}
                filters={filters}
                type={type}
                onTypeChange={(nextType) => {
                  setType(nextType)
                  setSelectedIndex(0)
                }}
                onFiltersChange={changeFilters}
                onClear={clearFilters}
              />
            </div>
            <div className="ob-research-searchview__results">
              <SearchNotices response={syntheticSearchResponse} />
              {rows.length > 0 ? (
                <SearchResultList
                  rows={rows}
                  selectedIndex={safeIndex}
                  onSelectIndex={setSelectedIndex}
                  onPreview={(index) => {
                    setSelectedIndex(index)
                    setPreviewOpen(true)
                  }}
                />
              ) : (
                <SearchFeedbackPanel
                  eyebrow="Filters"
                  title="No results with these filters"
                  body="This synthetic dataset has no results matching the current type, court or date filters. Clear the filters to see the full set."
                  action={{
                    label: hasToolbarFilters ? 'Clear filters' : 'Reset search',
                    onClick: () => {
                      clearFilters()
                      if (!hasToolbarFilters) setScenario('results')
                    },
                  }}
                />
              )}
              {type !== 'legislation' ? (
                <SearchPagination
                  response={filteredResponse}
                  onLoadMore={() =>
                    setPageNote(
                      'Loading more results is handled by the application. This synthetic fixture stops here.',
                    )
                  }
                />
              ) : null}
              {pageNote ? (
                <p role="status" className="ob-research-section-panel__note">
                  {pageNote}
                </p>
              ) : null}
            </div>
            <aside className="ob-research-searchview__preview">
              <SearchPreview row={selectedRow} />
            </aside>
          </div>
          {activeFilterCount > 0 ? (
            <p className="ob-research-section-panel__note">
              {activeFilterCount === 1
                ? '1 filter active:'
                : `${String(activeFilterCount)} filters active:`}{' '}
              {filters.court ? getCourtLabel(filters.court) : ''}
            </p>
          ) : null}
        </>
      ) : scenario === 'loading' ? (
        <p role="status" className="ob-research-case-controls__status">
          Searching…
        </p>
      ) : scenario === 'empty' ? (
        <SearchFeedbackPanel
          eyebrow={emptyFeedback.eyebrow}
          title={emptyFeedback.title}
          body={emptyFeedback.body}
          tone="warning"
          action={
            activeFilterCount > 0
              ? { label: 'Clear filters', onClick: clearFilters }
              : {
                  label: 'Try an example search',
                  onClick: () => {
                    setQuery('synthetic duty of care')
                    setSubmittedQuery('synthetic duty of care')
                    setScenario('results')
                  },
                }
          }
          searchLinks={getLegalSearchElsewhereLinks(submittedQuery)}
        />
      ) : (
        <SearchFeedbackPanel
          eyebrow="Search error"
          title="Search could not complete"
          body="The synthetic search service did not answer. Nothing was guessed in its place; try again in a moment."
          tone="error"
          action={{
            label: 'Retry search',
            onClick: () => setScenario('results'),
          }}
        />
      )}

      <SidePanel
        open={previewOpen && scenario === 'results'}
        onOpenChange={setPreviewOpen}
        title="Result preview"
        action={
          <IconButton
            label="Close result preview"
            tooltip={false}
            icon={<X size={16} aria-hidden="true" />}
            onClick={() => setPreviewOpen(false)}
          />
        }
      >
        <SearchPreview row={selectedRow} embedded />
      </SidePanel>

      {shortcutsOpen ? (
        <SearchKeyboardShortcuts onClose={() => setShortcutsOpen(false)} />
      ) : null}
    </div>
  )
}
