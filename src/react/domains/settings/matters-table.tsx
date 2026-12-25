import { CaretRight } from '../../icons'
import { Button } from '../../primitives/button'
import { Skeleton } from '../../primitives/skeleton'
import { StatusDot } from '../../primitives/status-dot'
import { Table, TBody, TD, TH, THead, TR } from '../../primitives/table'
import { cn } from '../../lib/cn'
import { formatDateTime } from './format'
import { openWorkParts } from './matters-rows'
import type { MatterRecord, MatterRow } from './types'

export function MatterTile({ matter }: { matter: MatterRecord }) {
  return (
    <span aria-hidden="true" className="ob-matters-tile">
      {matterInitials(matter)}
    </span>
  )
}

export function matterInitials(matter: MatterRecord): string {
  const words = matter.name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'M'
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase()
}

export function MattersTable({
  rows,
  selectedId,
  onSelect,
  openWorkUnavailable = false,
  onOpenMatter,
}: {
  rows: readonly MatterRow[]
  selectedId: string | null
  onSelect: (matterId: string) => void
  openWorkUnavailable?: boolean
  onOpenMatter?: (matter: MatterRecord) => void
}) {
  return (
    <Table className="ob-matters-table">
      <THead>
        <TR>
          <TH>Matter</TH>
          <TH align="end">Documents</TH>
          <TH>Open work</TH>
          <TH align="end">Last activity</TH>
          <TH>
            <span className="ob-sr">Open</span>
          </TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((row) => {
          const matter = row.matter
          const selected = matter.id === selectedId
          return (
            <TR
              key={matter.id}
              className={cn('ob-matters-row', selected && 'is-selected')}
              onClick={() => onSelect(matter.id)}
            >
              <TD>
                <div className="ob-matters-row__matter">
                  <MatterTile matter={matter} />
                  <div className="ob-settings-stack ob-settings-stack--tight">
                    <button
                      type="button"
                      aria-current={selected ? 'true' : undefined}
                      onClick={(event) => {
                        event.stopPropagation()
                        onSelect(matter.id)
                      }}
                      className="ob-matters-row__name"
                    >
                      {matter.name}
                      <span className="ob-sr"> — preview</span>
                    </button>
                    <span className="ob-matters-row__meta">
                      {matter.clientReference ? (
                        <span className="ob-settings-mono">
                          {matter.clientReference}
                        </span>
                      ) : null}
                      <span>
                        {matter.legalDomains[0] ?? matter.primaryJurisdiction}
                      </span>
                    </span>
                  </div>
                </div>
              </TD>
              <TD className="ob-settings-cell-end ob-settings-tabular">
                {row.documentCount === null ? (
                  <>
                    <Skeleton className="ob-matters-skeleton-dot" />
                    <span className="ob-sr">Counting documents…</span>
                  </>
                ) : (
                  row.documentCount
                )}
              </TD>
              <TD>
                <OpenWorkCell row={row} unavailable={openWorkUnavailable} />
              </TD>
              <TD className="ob-matters-row__activity">
                {formatDateTime(row.lastActivity)}
              </TD>
              <TD className="ob-settings-cell-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Open ${matter.name}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    onOpenMatter?.(matter)
                  }}
                >
                  <CaretRight size={16} aria-hidden />
                </Button>
              </TD>
            </TR>
          )
        })}
      </TBody>
    </Table>
  )
}

function OpenWorkCell({
  row,
  unavailable,
}: {
  row: MatterRow
  unavailable: boolean
}) {
  if (unavailable) {
    return <span className="ob-settings-subtle">Unavailable</span>
  }
  if (row.openWork === null) {
    return (
      <>
        <Skeleton className="ob-matters-skeleton-line" />
        <span className="ob-sr">Reading open work…</span>
      </>
    )
  }
  if (row.openWork.total === 0) {
    return <span className="ob-settings-subtle">No open work</span>
  }
  const parts = openWorkParts(row.openWork)
  return (
    <span className="ob-matters-open-work">
      {parts.map((part) => (
        <StatusDot key={part.label} tone={part.tone}>
          {part.label}
        </StatusDot>
      ))}
    </span>
  )
}
