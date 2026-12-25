import { useState } from 'react'
import { DownloadSimple } from '../../icons'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import { Skeleton } from '../../primitives/skeleton'
import {
  MODULE_LABELS,
  ModelTraceInspector,
  ROUTE_OWNER_META,
  TRACE_OUTCOME_META,
} from './model-trace-inspector'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type {
  ModelCallTrace,
  ModelTraceOutcome,
  ModelTraceRouteOwner,
  ModuleId,
} from './types'

const MODULE_IDS: readonly ModuleId[] = [
  'matters',
  'legislation',
  'case_law',
  'authority_map',
  'verify',
  'redact',
  'agent',
  'word_addin',
  'inbox',
  'playbooks',
  'tabular_review',
]

const ROUTE_OWNERS: readonly ModelTraceRouteOwner[] = [
  'managed_eu',
  'org_byok',
  'user_byok',
  'local_ollama',
]

const OUTCOMES: readonly ModelTraceOutcome[] = [
  'ok',
  'refused',
  'error',
  'timeout',
  'cancelled',
]

const MODULE_OPTIONS = [
  { value: 'all', label: 'All modules' },
  ...MODULE_IDS.map((moduleId) => ({
    value: moduleId,
    label: MODULE_LABELS[moduleId],
  })),
]

const ROUTE_OWNER_OPTIONS = [
  { value: 'all', label: 'All routes' },
  ...ROUTE_OWNERS.map((routeOwner) => ({
    value: routeOwner,
    label: ROUTE_OWNER_META[routeOwner].label,
  })),
]

const OUTCOME_OPTIONS = [
  { value: 'all', label: 'All outcomes' },
  ...OUTCOMES.map((outcome) => ({
    value: outcome,
    label: TRACE_OUTCOME_META[outcome].label,
  })),
]

export function buildModelTracesUrl(
  filters: {
    moduleId: 'all' | ModuleId
    routeOwner: 'all' | ModelTraceRouteOwner
    outcome: 'all' | ModelTraceOutcome
    provider: string
  },
  format?: 'csv',
): string {
  const params = new URLSearchParams()
  if (filters.moduleId !== 'all') params.set('moduleId', filters.moduleId)
  if (filters.routeOwner !== 'all') params.set('routeOwner', filters.routeOwner)
  if (filters.outcome !== 'all') params.set('outcome', filters.outcome)
  const provider = filters.provider.trim()
  if (provider) params.set('provider', provider)
  if (format) params.set('format', format)
  const search = params.toString()
  return search
    ? `/api/organisations/model-traces?${search}`
    : '/api/organisations/model-traces'
}

function matchesTraceFilter(
  trace: ModelCallTrace,
  moduleId: 'all' | ModuleId,
  routeOwner: 'all' | ModelTraceRouteOwner,
  outcome: 'all' | ModelTraceOutcome,
  query: string,
): boolean {
  if (moduleId !== 'all' && trace.moduleId !== moduleId) return false
  if (routeOwner !== 'all' && trace.routeOwner !== routeOwner) return false
  if (outcome !== 'all' && trace.outcome !== outcome) return false
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return (
    trace.provider.toLowerCase().includes(needle) ||
    trace.model.toLowerCase().includes(needle) ||
    trace.operation.toLowerCase().includes(needle)
  )
}

export interface ModelTracesSectionProps {
  traces?: readonly ModelCallTrace[]
  active?: boolean
  loading?: boolean
  error?: string | null
  notAvailable?: boolean
  onDownloadCsv?: (filters: {
    moduleId: 'all' | ModuleId
    routeOwner: 'all' | ModelTraceRouteOwner
    outcome: 'all' | ModelTraceOutcome
    provider: string
  }) => void | Promise<void>
}

export function ModelTracesSection({
  traces = [],
  active = true,
  loading = false,
  error = null,
  notAvailable = false,
  onDownloadCsv,
}: ModelTracesSectionProps) {
  const [moduleFilter, setModuleFilter] = useState<'all' | ModuleId>('all')
  const [routeFilter, setRouteFilter] = useState<'all' | ModelTraceRouteOwner>(
    'all',
  )
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | ModelTraceOutcome>(
    'all',
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [downloadingCsv, setDownloadingCsv] = useState(false)
  const [csvError, setCsvError] = useState<string | null>(null)

  const trimmedQuery = searchQuery.trim()
  const hasFilters =
    moduleFilter !== 'all' ||
    routeFilter !== 'all' ||
    outcomeFilter !== 'all' ||
    trimmedQuery.length > 0
  const filteredTraces = traces.filter((trace) =>
    matchesTraceFilter(
      trace,
      moduleFilter,
      routeFilter,
      outcomeFilter,
      trimmedQuery,
    ),
  )

  async function handleDownloadCsv() {
    setDownloadingCsv(true)
    setCsvError(null)
    try {
      await onDownloadCsv?.({
        moduleId: moduleFilter,
        routeOwner: routeFilter,
        outcome: outcomeFilter,
        provider: trimmedQuery,
      })
    } catch {
      setCsvError('Could not download the model traces CSV.')
    } finally {
      setDownloadingCsv(false)
    }
  }

  return (
    <section
      hidden={!active}
      aria-label="Model traces"
      className="ob-settings-section"
    >
      <div className="ob-settings-spread">
        <SectionHeading
          id="settings-model-traces-heading"
          level="h2"
          title="Model call traces"
          description="Content-free ledger of every AI model call across Agent, Redact and Verify with cryptographic prompt hashes, data classes, cache hits and egress routing."
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={downloadingCsv}
          disabled={notAvailable}
          onClick={() => void handleDownloadCsv()}
          iconStart={<DownloadSimple size={14} aria-hidden />}
        >
          Download CSV
        </Button>
      </div>

      <div className="ob-settings-filters">
        <div className="ob-settings-filter-small">
          <Select
            label="Module"
            ariaLabel="Filter by module"
            options={MODULE_OPTIONS}
            value={moduleFilter}
            onValueChange={(next) => {
              if (next === 'all') {
                setModuleFilter('all')
                return
              }
              if (next && MODULE_IDS.includes(next as ModuleId)) {
                setModuleFilter(next as ModuleId)
              }
            }}
          />
        </div>
        <div className="ob-settings-filter-small">
          <Select
            label="Route"
            ariaLabel="Filter by route"
            options={ROUTE_OWNER_OPTIONS}
            value={routeFilter}
            onValueChange={(next) => {
              if (next === 'all') {
                setRouteFilter('all')
                return
              }
              if (next && ROUTE_OWNERS.includes(next as ModelTraceRouteOwner)) {
                setRouteFilter(next as ModelTraceRouteOwner)
              }
            }}
          />
        </div>
        <div className="ob-settings-filter-small">
          <Select
            label="Outcome"
            ariaLabel="Filter by outcome"
            options={OUTCOME_OPTIONS}
            value={outcomeFilter}
            onValueChange={(next) => {
              if (next === 'all') {
                setOutcomeFilter('all')
                return
              }
              if (next && OUTCOMES.includes(next as ModelTraceOutcome)) {
                setOutcomeFilter(next as ModelTraceOutcome)
              }
            }}
          />
        </div>
        <div className="ob-settings-grow">
          <Input
            label="Provider or model"
            type="search"
            placeholder="Filter by provider, model or operation…"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
      </div>

      {csvError || error ? (
        <ErrorNotice message={csvError ?? error ?? ''} />
      ) : null}

      {loading ? (
        <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
      ) : notAvailable ? (
        <EmptyState
          title="Model trace ledger is not available yet"
          body="Organisation model call tracing is not enabled on this server yet. Traces will appear here once the update is deployed."
        />
      ) : (
        <ModelTraceInspector
          traces={filteredTraces}
          emptyTitle={
            hasFilters
              ? 'No model traces match your filters'
              : 'No model traces recorded yet'
          }
          emptyBody={
            hasFilters
              ? 'Try clearing or widening your module, route, outcome or provider filters.'
              : 'Model calls across Agent, Redact and Verify will appear here automatically.'
          }
        />
      )}
    </section>
  )
}
