import { useMemo, useState } from 'react'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../../primitives/tabs'
import { Button } from '../../../primitives/button'
import { IconButton } from '../../../primitives/icon-button'
import { Select } from '../../../primitives/select'
import { cn } from '../../../lib/cn'
import { DownloadSimple, X } from '../../../icons'
import {
  categoryLabel,
  confidenceLabel,
  decisionStateLabel,
  detectionSummary,
  excerpt,
  formatBytes,
  pageLabel,
  sourceLabel,
  spanDecisionState,
} from './span-copy'
import type {
  CoveredArea,
  Decisions,
  RedactionDocumentModel,
  RedactionSpan,
  SpanCategory,
  SpanDecisionState,
} from './types'

type DrawerTab = 'review' | 'document' | 'audit'
type StatusFilter = 'all' | 'pending' | 'marked' | 'kept' | 'pseudonymised'

interface ListItem {
  id: string
  kind: 'span' | 'area'
  pageIndex: number
  excerpt: string
  category: string
  state: string
  stateKey: SpanDecisionState | 'area'
  meta: string
}

export interface DetailsDrawerProps {
  document: RedactionDocumentModel
  spans: readonly RedactionSpan[]
  areas?: readonly CoveredArea[]
  decisions: Decisions
  audit?: import('./types').ExportSummary | null
  selectedId?: string | null
  detection?: import('./types').DetectionInfo | null
  processingNote?: string
  onSelect: (id: string, kind: 'span' | 'area') => void
  onClose: () => void
  onDownloadAudit?: () => void
  className?: string
}

export function DetailsDrawer({
  document,
  spans,
  areas = [],
  decisions,
  audit = null,
  selectedId = null,
  detection = null,
  processingNote = 'Processed on this device · nothing is uploaded',
  onSelect,
  onClose,
  onDownloadAudit,
  className,
}: DetailsDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('review')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const pageCount = Math.max(1, document.pageCount)

  const categories = useMemo(() => {
    const set = new Set<SpanCategory>()
    for (const span of spans) set.add(span.category)
    return [...set]
  }, [spans])

  const items = useMemo<ListItem[]>(() => {
    const spanItems = spans.map((span) => {
      const pageIndex = span.rects?.[0]?.pageIndex ?? 0
      const decision = decisions[span.id]?.decision
      const state = spanDecisionState(decision)
      return {
        id: span.id,
        kind: 'span' as const,
        pageIndex,
        excerpt: excerpt(span.text, 84),
        category: categoryLabel[span.category],
        state: decisionStateLabel[state],
        stateKey: state,
        meta:
          span.source === 'manual'
            ? `${sourceLabel.manual} · ${pageLabel(pageIndex, pageCount)}`
            : `${categoryLabel[span.category]} · ${confidenceLabel[span.confidence ?? 'high']} confidence · ${pageLabel(pageIndex, pageCount)}`,
      }
    })
    const areaItems = areas.map((area) => ({
      id: area.id,
      kind: 'area' as const,
      pageIndex: area.pageIndex,
      excerpt: 'Covered area',
      category: 'Covered area',
      state: 'Marked for redaction',
      stateKey: 'area' as const,
      meta: `Manual cover · ${pageLabel(area.pageIndex, pageCount)}`,
    }))
    return [...spanItems, ...areaItems].sort(
      (left, right) =>
        left.pageIndex - right.pageIndex ||
        left.kind.localeCompare(right.kind) ||
        left.id.localeCompare(right.id),
    )
  }, [areas, decisions, pageCount, spans])

  const counts = useMemo(() => {
    const base = {
      pending: 0,
      accepted: 0,
      rejected: 0,
      pseudonymised: 0,
    }
    for (const item of items) {
      if (item.stateKey === 'area') base.accepted += 1
      else base[item.stateKey] += 1
    }
    return base
  }, [items])

  const filtered = items.filter((item) => {
    const statusMatch =
      statusFilter === 'all' ||
      (statusFilter === 'pending' && item.stateKey === 'pending') ||
      (statusFilter === 'marked' &&
        (item.stateKey === 'accepted' || item.stateKey === 'area')) ||
      (statusFilter === 'kept' && item.stateKey === 'rejected') ||
      (statusFilter === 'pseudonymised' && item.stateKey === 'pseudonymised')
    const categoryMatch =
      categoryFilter === 'all' ||
      item.category === categoryLabel[categoryFilter as SpanCategory]
    return statusMatch && categoryMatch
  })
  const unresolved = counts.pending
  const warnings = (detection?.warnings ?? []).filter(
    (warning) => warning.trim().length > 0,
  )

  return (
    <aside
      className={cn('rd-drawer', className)}
      aria-label="Details and review list"
    >
      <div className="rd-drawer__head">
        <h3 className="rd-drawer__title">Details</h3>
        <IconButton
          label="Close details"
          tooltip={false}
          size="sm"
          icon={<X size={16} aria-hidden="true" />}
          onClick={onClose}
        />
      </div>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (value === 'review' || value === 'document' || value === 'audit')
            setTab(value)
        }}
        className="rd-drawer__tabs"
      >
        <div className="rd-drawer__tabs-bar">
          <TabsList aria-label="Details sections">
            <TabsTrigger value="review">
              Review list
              {unresolved > 0 ? ` (${String(unresolved)})` : ''}
            </TabsTrigger>
            <TabsTrigger value="document">Document</TabsTrigger>
            <TabsTrigger value="audit">Audit</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="review" className="rd-drawer__content">
          <div className="rd-filter-row">
            <Select
              ariaLabel="Filter by review state"
              size="compact"
              value={statusFilter}
              onValueChange={(value) => {
                if (
                  value === 'all' ||
                  value === 'pending' ||
                  value === 'marked' ||
                  value === 'kept' ||
                  value === 'pseudonymised'
                )
                  setStatusFilter(value)
              }}
              options={[
                { value: 'all', label: `All (${String(items.length)})` },
                {
                  value: 'pending',
                  label: `Needs review (${String(counts.pending)})`,
                },
                {
                  value: 'marked',
                  label: `Marked (${String(counts.accepted)})`,
                },
                {
                  value: 'kept',
                  label: `Kept visible (${String(counts.rejected)})`,
                },
                ...(counts.pseudonymised > 0
                  ? [
                      {
                        value: 'pseudonymised',
                        label: `Pseudonymised (${String(counts.pseudonymised)})`,
                      },
                    ]
                  : []),
              ]}
            />
            {categories.length > 1 ? (
              <Select
                ariaLabel="Filter by category"
                size="compact"
                value={categoryFilter}
                onValueChange={(value) => setCategoryFilter(value ?? 'all')}
                options={[
                  { value: 'all', label: 'All categories' },
                  ...categories.map((category) => ({
                    value: category,
                    label: categoryLabel[category],
                  })),
                ]}
              />
            ) : null}
          </div>
          {filtered.length === 0 ? (
            <p className="rd-drawer__empty">
              {items.length === 0
                ? 'Nothing has been marked automatically. Select text or cover an area on the original to add a redaction.'
                : 'No items match these filters.'}
            </p>
          ) : (
            <ul className="rd-item-list">
              {filtered.map((item) => (
                <li key={`${item.kind}:${item.id}`}>
                  <button
                    type="button"
                    className="rd-item"
                    data-selected={selectedId === item.id ? 'true' : 'false'}
                    data-state={item.stateKey}
                    aria-pressed={selectedId === item.id}
                    onClick={() => onSelect(item.id, item.kind)}
                  >
                    <span className="rd-item__excerpt">{item.excerpt}</span>
                    <span className="rd-item__meta">{item.meta}</span>
                    <span className="rd-item__state" data-state={item.stateKey}>
                      {item.state}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="document" className="rd-drawer__content">
          <dl className="rd-details-list">
            <div>
              <dt>File</dt>
              <dd>{document.name}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>
                {document.kind === 'pdf'
                  ? 'PDF'
                  : document.kind === 'docx'
                    ? 'Word document (.docx)'
                    : 'Plain text (UTF-8)'}
              </dd>
            </div>
            <div>
              <dt>Pages</dt>
              <dd>{document.pageCount}</dd>
            </div>
            {document.byteLength !== undefined ? (
              <div>
                <dt>Size</dt>
                <dd>{formatBytes(document.byteLength)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Processing</dt>
              <dd>{document.processingNote ?? processingNote}</dd>
            </div>
            <div>
              <dt>Automatic check</dt>
              <dd>{detection ? detectionSummary(detection) : 'Not checked'}</dd>
            </div>
            <div>
              <dt>Detector</dt>
              <dd className="rd-mono">
                {detection?.detectorVersion || 'Not recorded'}
              </dd>
            </div>
            <div>
              <dt>Check time</dt>
              <dd>
                {detection?.durationMs == null
                  ? 'Not recorded'
                  : `${String(Math.max(0, Math.round(detection.durationMs)))} ms`}
              </dd>
            </div>
            {document.sha256 ? (
              <div>
                <dt>Source SHA-256</dt>
                <dd className="rd-mono rd-hash">{document.sha256}</dd>
              </div>
            ) : null}
          </dl>
          {(document.warnings?.length ?? 0) > 0 ? (
            <div className="rd-drawer__block">
              <h4>Document notes</h4>
              <ul className="rd-plain-list">
                {(document.warnings ?? []).map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {warnings.length > 0 ? (
            <div className="rd-drawer__block">
              <h4>Check notes</h4>
              <ul className="rd-plain-list">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="rd-drawer__block">
            <h4>Privacy</h4>
            <p className="rd-drawer__text">
              {document.processingNote ?? processingNote}. No document text,
              source filename or review marks are sent to a server. The audit
              record contains counts and hashes only.
            </p>
          </div>
          <div className="rd-drawer__block">
            <h4>Keyboard shortcuts</h4>
            <dl className="rd-shortcut-list">
              <div>
                <dt>
                  <kbd>R</kbd>
                </dt>
                <dd>Redact the selected item</dd>
              </div>
              <div>
                <dt>
                  <kbd>K</kbd>
                </dt>
                <dd>Keep the selected item visible</dd>
              </div>
              <div>
                <dt>
                  <kbd>N</kbd>
                </dt>
                <dd>Go to the next item needing review</dd>
              </div>
              <div>
                <dt>
                  <kbd>P</kbd>
                </dt>
                <dd>Go to the previous item needing review</dd>
              </div>
              <div>
                <dt>
                  <kbd>A</kbd>
                </dt>
                <dd>Cover an area on the original</dd>
              </div>
              <div>
                <dt>
                  <kbd>Delete</kbd>
                </dt>
                <dd>Remove the selected manual item</dd>
              </div>
              <div>
                <dt>
                  <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Z</kbd>
                </dt>
                <dd>Undo</dd>
              </div>
              <div>
                <dt>
                  <kbd>Shift</kbd> + <kbd>Ctrl</kbd> / <kbd>⌘</kbd> +{' '}
                  <kbd>Z</kbd>
                </dt>
                <dd>Redo</dd>
              </div>
              <div>
                <dt>
                  <kbd>Esc</kbd>
                </dt>
                <dd>Clear selection or stop covering</dd>
              </div>
              <div>
                <dt>
                  <kbd>?</kbd>
                </dt>
                <dd>Open this panel</dd>
              </div>
            </dl>
          </div>
        </TabsContent>
        <TabsContent value="audit" className="rd-drawer__content">
          {!audit ? (
            <p className="rd-drawer__empty">
              Export a redacted copy to create a content-free audit record. It
              will show counts, hashes and settings only.
            </p>
          ) : (
            <>
              <dl className="rd-details-list">
                <div>
                  <dt>Created</dt>
                  <dd>{audit.createdAt}</dd>
                </div>
                <div>
                  <dt>Output type</dt>
                  <dd>{audit.outputMimeType}</dd>
                </div>
                <div>
                  <dt>Output size</dt>
                  <dd>{formatBytes(audit.outputBytes)}</dd>
                </div>
                <div>
                  <dt>Pages</dt>
                  <dd>{audit.pageCount}</dd>
                </div>
                <div>
                  <dt>Source SHA-256</dt>
                  <dd className="rd-mono rd-hash">{audit.sourceSha256}</dd>
                </div>
                <div>
                  <dt>Output SHA-256</dt>
                  <dd className="rd-mono rd-hash">{audit.outputSha256}</dd>
                </div>
                <div>
                  <dt>Detection mode</dt>
                  <dd>{audit.detectionMode}</dd>
                </div>
                <div>
                  <dt>Detection status</dt>
                  <dd>{audit.detectionStatus}</dd>
                </div>
                <div>
                  <dt>Detector</dt>
                  <dd className="rd-mono">
                    {audit.detectorVersion || 'Not recorded'}
                  </dd>
                </div>
                <div>
                  <dt>Policy version</dt>
                  <dd className="rd-mono">
                    {audit.policyVersion ?? 'Not recorded'}
                  </dd>
                </div>
                <div>
                  <dt>Marks</dt>
                  <dd>
                    {audit.totalSpans} total · {audit.confirmedCount} marked ·{' '}
                    {audit.keptCount} kept visible ·{' '}
                    {audit.pseudonymisedCount ?? 0} pseudonymised ·{' '}
                    {audit.manualSpanCount ?? 0} manual · {audit.areaCount ?? 0}{' '}
                    covered areas
                  </dd>
                </div>
                <div>
                  <dt>Low confidence</dt>
                  <dd>{audit.lowConfidenceCount ?? 0}</dd>
                </div>
                <div>
                  <dt>Check time</dt>
                  <dd>
                    {audit.durationMs == null
                      ? 'Not recorded'
                      : `${String(Math.round(audit.durationMs))} ms`}
                  </dd>
                </div>
              </dl>
              {audit.countsByCategory &&
              Object.keys(audit.countsByCategory).length > 0 ? (
                <div className="rd-drawer__block">
                  <h4>Counts by category</h4>
                  <ul className="rd-plain-list">
                    {Object.entries(audit.countsByCategory).map(
                      ([category, count]) => (
                        <li key={category}>
                          {categoryLabel[category as SpanCategory] ?? category}:{' '}
                          {count}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              ) : null}
              {onDownloadAudit ? (
                <div className="rd-drawer__block">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={onDownloadAudit}
                    iconStart={<DownloadSimple size={14} aria-hidden="true" />}
                  >
                    Download audit JSON
                  </Button>
                  <p className="rd-drawer__text rd-drawer__note">
                    The audit record contains counts and hashes only. It does
                    not contain document text, mark positions, mark text or the
                    source filename.
                  </p>
                </div>
              ) : null}
            </>
          )}
        </TabsContent>
      </Tabs>
    </aside>
  )
}
