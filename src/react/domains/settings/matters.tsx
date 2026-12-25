import { useState } from 'react'
import { PageScaffold } from '../../shell/page-scaffold'
import { MagnifyingGlass } from '../../icons'
import { Button } from '../../primitives/button'
import { Card, CardFoot } from '../../primitives/card'
import { EmptyState } from '../../primitives/empty-state'
import { Skeleton } from '../../primitives/skeleton'
import { cn } from '../../lib/cn'
import { formatDateTime } from './format'
import { MatterPreview } from './matters-preview'
import { MattersTable } from './matters-table'
import {
  buildMatterRows,
  filterMatterRows,
  legalDomainOptions,
  type MatterFilter,
} from './matters-rows'
import type {
  MatterDocumentRecord,
  MatterOpenWork,
  MatterRecord,
} from './types'

export interface MattersRouteViewProps {
  matters?: readonly MatterRecord[]
  documentsByMatter?: ReadonlyMap<
    string,
    readonly MatterDocumentRecord[] | undefined
  >
  openWork?: ReadonlyMap<string, MatterOpenWork> | null
  loading?: boolean
  error?: string | null
  openWorkUnavailable?: boolean
  initialSelectedId?: string | null
  onOpenMatter?: (matterId: string) => void
  onOpenDocument?: (matterId: string, documentId: string) => void
  onCreateMatter?: () => void
  onConflictCheck?: () => void
  onUpload?: (matterId: string) => void
}

export function MattersRouteView({
  matters = [],
  documentsByMatter,
  openWork = null,
  loading = false,
  error = null,
  openWorkUnavailable = false,
  initialSelectedId = null,
  onOpenMatter,
  onOpenDocument,
  onCreateMatter,
  onConflictCheck,
  onUpload,
}: MattersRouteViewProps) {
  const [search, setSearch] = useState('')
  const [domain, setDomain] = useState<string | null>(null)
  const [needsAttention, setNeedsAttention] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId)

  const rows = buildMatterRows({ matters, documentsByMatter, openWork })
  const filter: MatterFilter = {
    search,
    domain,
    needsAttention,
    status: 'active',
  }
  const visible = filterMatterRows(rows, filter)
  const selected =
    visible.find((row) => row.matter.id === selectedId) ?? visible[0] ?? null
  const domains = legalDomainOptions(matters)
  const withOpenWork = rows.filter((row) => (row.openWork?.total ?? 0) > 0)

  const description =
    rows.length === 0
      ? 'No matters yet.'
      : `${rows.length} ${rows.length === 1 ? 'matter' : 'matters'}, most recently active first. ${
          withOpenWork.length === 0
            ? 'None has'
            : `${withOpenWork.length} ${withOpenWork.length === 1 ? 'has' : 'have'}`
        } open work.`

  return (
    <PageScaffold
      title="Matters"
      description={description}
      actions={
        <div className="ob-settings-inline">
          <Button type="button" variant="secondary" onClick={onConflictCheck}>
            Conflict check
          </Button>
          {rows.length > 0 ? (
            <Button type="button" onClick={onCreateMatter}>
              New matter
            </Button>
          ) : null}
        </div>
      }
    >
      {loading ? (
        <Card aria-busy="true" className="ob-settings-card ob-settings-stack">
          <Skeleton className="ob-settings-skeleton ob-settings-skeleton--heading" />
          <Skeleton className="ob-settings-skeleton ob-settings-skeleton--table" />
          <span className="ob-sr">Loading matters…</span>
        </Card>
      ) : error ? (
        <EmptyState
          title="Couldn’t load matters"
          body="Check your connection and try again."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Create your first matter"
          body="A matter holds one client instruction: its documents, the checks run on them and the sources you rely on."
          action={
            <Button type="button" onClick={onCreateMatter}>
              Create a matter
            </Button>
          }
        />
      ) : (
        <div className="ob-settings-stack ob-settings-stack--loose">
          <div className="ob-matters-toolbar">
            <label className="ob-matters-search">
              <MagnifyingGlass size={14} aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search matters"
                aria-label="Search matters"
                className="ob-matters-search__input"
              />
            </label>
            <FilterChip
              label="All matters"
              count={rows.length}
              active={!needsAttention && domain === null}
              onClick={() => {
                setNeedsAttention(false)
                setDomain(null)
              }}
            />
            <FilterChip
              label="Needs attention"
              count={withOpenWork.length}
              alert
              active={needsAttention}
              onClick={() => setNeedsAttention(true)}
            />
            {domains.map((option) => (
              <FilterChip
                key={option}
                label={option}
                active={domain === option}
                onClick={() => setDomain(domain === option ? null : option)}
              />
            ))}
          </div>

          <div className="ob-matters-layout">
            <Card className="ob-settings-card ob-matters-card">
              {visible.length === 0 ? (
                <div className="ob-matters-empty-filter">
                  <p className="ob-settings-muted">
                    No matter matches these filters.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearch('')
                      setDomain(null)
                      setNeedsAttention(false)
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              ) : (
                <div className="ob-settings-table-scroll">
                  <MattersTable
                    rows={visible}
                    selectedId={selected?.matter.id ?? null}
                    onSelect={setSelectedId}
                    openWorkUnavailable={openWorkUnavailable}
                    onOpenMatter={(matter) => onOpenMatter?.(matter.id)}
                  />
                </div>
              )}
              <CardFoot>
                <span>
                  <span className="ob-settings-item">{rows.length}</span>{' '}
                  {rows.length === 1 ? 'matter' : 'matters'} ·{' '}
                  <span className="ob-settings-item">
                    {withOpenWork.length}
                  </span>{' '}
                  with open work
                </span>
                <span>
                  {rows[0]
                    ? `Updated ${formatDateTime(rows[0].lastActivity)}`
                    : null}
                </span>
              </CardFoot>
            </Card>

            {selected ? (
              <Card className="ob-settings-card">
                <MatterPreview
                  row={selected}
                  documents={documentsByMatter?.get(selected.matter.id)}
                  onOpenMatter={onOpenMatter}
                  onOpenDocument={onOpenDocument}
                  onUpload={onUpload}
                />
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </PageScaffold>
  )
}

function FilterChip({
  label,
  count,
  active,
  alert = false,
  onClick,
}: {
  label: string
  count?: number
  alert?: boolean
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn('ob-matters-chip', active && 'is-active')}
    >
      {label}
      {count === undefined ? null : (
        <span
          className={cn(
            'ob-matters-chip__count',
            alert && count > 0 && 'is-alert',
          )}
        >
          {count}
        </span>
      )}
    </button>
  )
}
