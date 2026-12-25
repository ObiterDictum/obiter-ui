import { useRef, useState } from 'react'
import { Button, SegmentedControl } from '@obiter/ui'
import {
  MatterChronologySection,
  MatterDocumentsTable,
  MatterModelTracesSection,
  MatterProvenanceSection,
  MatterTabularReviewForm,
  MatterTabularReviewSection,
  MatterTimeTrailSection,
  MattersTable,
  ReviewPanel,
  ReviewSummaryRow,
  type ChronologyEventDraft,
  type MatterEntityDraft,
  type ReviewSpanCounts,
  type ReviewSpanItem,
  type SpanFilter,
  type TabularReviewCell,
  type TabularReviewMatrix,
} from '@obiter/ui/tables'
import { PlaybooksComposition } from '../settings/playbooks'
import {
  auditEvents,
  chronologyDocuments,
  chronologyEntities,
  chronologyEvents,
  initialReviewSpans,
  modelTraces,
  reviewCategories,
  tableDocuments,
  tableMatters,
  tabularCellsByMatrix,
  tabularMatrices,
  timeTrailDays,
} from './data'

type TableFixtureState = 'ready' | 'loading' | 'empty'

function countSpans(spans: readonly ReviewSpanItem[]): ReviewSpanCounts {
  const counts: ReviewSpanCounts = {
    accepted: 0,
    rejected: 0,
    pseudonymised: 0,
    pending: 0,
  }
  for (const span of spans) {
    counts[span.state ?? 'pending'] += 1
  }
  return counts
}

export function TablesCatalogue() {
  const [tableState, setTableState] = useState<TableFixtureState>('ready')
  const [selectedMatterId, setSelectedMatterId] = useState<string | null>(
    'matter-foxglove',
  )
  const [actionNotice, setActionNotice] = useState('')

  const [matrices, setMatrices] = useState<TabularReviewMatrix[]>([
    ...tabularMatrices,
  ])
  const [activeMatrixId, setActiveMatrixId] = useState<string | null>(
    tabularMatrices[0]?.id ?? null,
  )
  const [cellsByMatrix, setCellsByMatrix] = useState<
    Record<string, readonly TabularReviewCell[]>
  >({ ...tabularCellsByMatrix })
  const [creatingMatrix, setCreatingMatrix] = useState(false)
  const matrixCounter = useRef(1)

  const [events, setEvents] = useState([...chronologyEvents])
  const [entities, setEntities] = useState([...chronologyEntities])
  const chronologyCounter = useRef(1)

  const [reviewSpans, setReviewSpans] = useState<ReviewSpanItem[]>([
    ...initialReviewSpans,
  ])
  const [spanFilter, setSpanFilter] = useState<SpanFilter>('all')
  const [spanCategory, setSpanCategory] = useState('all')
  const [spanSource, setSpanSource] = useState('all')
  const [selectedSpanId, setSelectedSpanId] = useState<string | null>('span-1')

  const activeMatrix =
    matrices.find((matrix) => matrix.id === activeMatrixId) ??
    matrices[0] ??
    null
  const matrixCells = activeMatrix ? (cellsByMatrix[activeMatrix.id] ?? []) : []
  const counts = countSpans(reviewSpans)
  const filteredSpans = reviewSpans.filter((span) => {
    const state = span.state ?? 'pending'
    if (spanFilter !== 'all' && state !== spanFilter) return false
    if (spanCategory !== 'all' && span.category !== spanCategory) return false
    if (spanSource !== 'all' && span.source !== spanSource) return false
    return true
  })
  const selectedSpan =
    reviewSpans.find((span) => span.id === selectedSpanId) ?? null

  function updateSelectedSpan(
    state: ReviewSpanItem['state'],
    decisionLabel: string | null,
  ) {
    if (!selectedSpan) return
    setReviewSpans((current) =>
      current.map((span) =>
        span.id === selectedSpan.id ? { ...span, state, decisionLabel } : span,
      ),
    )
    setActionNotice(
      state === 'accepted'
        ? `Marked “${selectedSpan.text}” as redacted (synthetic).`
        : state === 'rejected'
          ? `Kept “${selectedSpan.text}” visible (synthetic).`
          : `Reset review state for “${selectedSpan.text}”.`,
    )
  }

  async function createMatrix(draft: {
    name: string
    description: string | null
    columns: { label: string; prompt: string }[]
  }) {
    const index = matrixCounter.current++
    const id = `matrix-synthetic-${index}`
    const matrix: TabularReviewMatrix = {
      id,
      name: draft.name,
      description: draft.description,
      documentCount: 1,
      columns: draft.columns.map((column, columnIndex) => ({
        id: `${id}-column-${columnIndex + 1}`,
        key: `column_${columnIndex + 1}`,
        label: column.label,
        prompt: column.prompt,
      })),
    }
    setMatrices((current) => [...current, matrix])
    setCellsByMatrix((current) => ({ ...current, [id]: [] }))
    setActiveMatrixId(id)
    setCreatingMatrix(false)
    setActionNotice(
      `Created ${matrix.name}. Run extraction to populate synthetic rows.`,
    )
  }

  async function createEvent(draft: ChronologyEventDraft) {
    const index = chronologyCounter.current++
    const sourceDocument = chronologyDocuments.find(
      (document) => document.id === draft.sourceDocumentId,
    )
    setEvents((current) => [
      ...current,
      {
        id: `event-synthetic-${index}`,
        eventDate: draft.eventDate,
        datePrecision: draft.datePrecision,
        category: draft.category,
        title: draft.title,
        summary: draft.summary,
        uncertain: draft.uncertain,
        uncertaintyNote: draft.uncertain
          ? 'Marked uncertain by synthetic reviewer.'
          : null,
        sourceDocumentId: draft.sourceDocumentId,
        sourceDocumentName: sourceDocument?.name ?? null,
        sourceExcerpt: draft.sourceExcerpt,
      },
    ])
    setActionNotice(`Added synthetic date “${draft.title}”.`)
  }

  async function createEntity(draft: MatterEntityDraft) {
    const index = chronologyCounter.current++
    const sourceDocument = chronologyDocuments.find(
      (document) => document.id === draft.sourceDocumentId,
    )
    setEntities((current) => [
      ...current,
      {
        id: `entity-synthetic-${index}`,
        name: draft.name,
        kind: draft.kind,
        role: draft.role,
        notes: draft.notes,
        sourceDocumentId: draft.sourceDocumentId,
        sourceDocumentName: sourceDocument?.name ?? null,
      },
    ])
    setActionNotice(`Added synthetic party “${draft.name}”.`)
  }

  function handleDeleteMatrix(id: string) {
    const target = matrices.find((matrix) => matrix.id === id)
    setMatrices((current) => current.filter((matrix) => matrix.id !== id))
    setCellsByMatrix((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
    if (activeMatrixId === id) {
      const remaining = matrices.filter((matrix) => matrix.id !== id)
      setActiveMatrixId(remaining[0]?.id ?? null)
    }
    if (target) {
      setActionNotice(`Deleted ${target.name}.`)
    }
  }

  return (
    <section className="catalogue-section" id="tables">
      <div className="catalogue-section__head">
        <h2>Tables and review grids</h2>
        <p>
          Sortable matters and document tables, tabular review matrices,
          chronology, provenance, model traces, time trail, playbooks and a
          review grid. Synthetic fixtures only; sorting, selection, loading and
          empty states are interactive.
        </p>
      </div>

      <div className="catalogue-tables-toolbar catalogue-tables-toolbar--top">
        <SegmentedControl
          label="Table fixture state"
          value={tableState}
          onValueChange={setTableState}
          options={[
            { value: 'ready', label: 'Ready' },
            { value: 'loading', label: 'Loading' },
            { value: 'empty', label: 'Empty' },
          ]}
        />
        <p className="catalogue-tables-status" role="status" aria-live="polite">
          {actionNotice}
        </p>
      </div>

      <div className="catalogue-tables-stack">
        <section className="catalogue-tables-subsection">
          <h3>Matters table</h3>
          <p className="catalogue-tables-note">
            Sort by name, document count or last activity; choose a matter to
            update the selected row and live announcement.
          </p>
          <MattersTable
            rows={tableState === 'empty' ? [] : tableMatters}
            loading={tableState === 'loading'}
            selectedId={selectedMatterId}
            onSelect={setSelectedMatterId}
            onOpenMatter={(id) => {
              const matter = tableMatters.find((row) => row.id === id)
              setActionNotice(
                `Opened synthetic matter “${matter?.name ?? id}”.`,
              )
            }}
            defaultSort={{ column: 'lastActivity', direction: 'descending' }}
            caption="Matters"
          />
        </section>

        <section className="catalogue-tables-subsection">
          <h3>Matter documents</h3>
          <p className="catalogue-tables-note">
            Document rows show Verify and Redact status, loading skeletons,
            error messaging and an empty state with actions.
          </p>
          <MatterDocumentsTable
            documents={tableState === 'empty' ? [] : tableDocuments}
            loading={tableState === 'loading'}
            emptyAction={
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setActionNotice('Synthetic upload dialog would open.')
                }
              >
                Upload documents
              </Button>
            }
            onOpenDocument={(document) =>
              setActionNotice(`Opened synthetic document “${document.name}”.`)
            }
            onOpenVerify={(document) =>
              setActionNotice(
                `Opened synthetic Verify run for “${document.name}”.`,
              )
            }
          />
        </section>

        <section className="catalogue-tables-subsection">
          <h3>Matrix review</h3>
          <p className="catalogue-tables-note">
            Dense legal grid with row and column scopes, expandable source
            excerpts, uncertain badges, matrix switching, creation form and CSV
            export callback.
          </p>
          <MatterTabularReviewSection
            matrices={matrices}
            activeMatrixId={activeMatrix?.id ?? null}
            cells={matrixCells}
            creating={creatingMatrix}
            createForm={
              creatingMatrix ? (
                <MatterTabularReviewForm
                  onSubmit={createMatrix}
                  onCancel={() => setCreatingMatrix(false)}
                />
              ) : null
            }
            onSelectMatrix={setActiveMatrixId}
            onNewMatrix={() => setCreatingMatrix((open) => !open)}
            onRunExtraction={() => {
              if (!activeMatrix) return
              setActionNotice(
                `Scanned ${activeMatrix.documentCount} synthetic ${
                  activeMatrix.documentCount === 1 ? 'document' : 'documents'
                } across ${activeMatrix.columns.length} columns.`,
              )
            }}
            onExportCsv={() => {
              if (!activeMatrix) return
              setActionNotice(
                `Exported synthetic CSV for ${activeMatrix.name}.`,
              )
            }}
            onDeleteMatrix={handleDeleteMatrix}
            onOpenDocument={(documentId) =>
              setActionNotice(`Opened synthetic document ${documentId}.`)
            }
            onOpenSource={(cell) =>
              setActionNotice(
                `Opened synthetic source ${cell.sourceReference ?? 'reference'}.`,
              )
            }
            headingLevel="h4"
          />
        </section>

        <section className="catalogue-tables-subsection">
          <h3>Chronology and parties</h3>
          <p className="catalogue-tables-note">
            Key dates and dramatis personae with add forms, source citations,
            extraction status and loading or unavailable states.
          </p>
          <MatterChronologySection
            events={events}
            entities={entities}
            documents={chronologyDocuments}
            deletingId={null}
            onExtract={() =>
              setActionNotice(
                'Extracted 2 synthetic dates and 1 synthetic party from documents.',
              )
            }
            onDeleteEvent={(id) =>
              setEvents((current) => current.filter((event) => event.id !== id))
            }
            onDeleteEntity={(id) =>
              setEntities((current) =>
                current.filter((entity) => entity.id !== id),
              )
            }
            onCreateEvent={createEvent}
            onCreateEntity={createEntity}
            onOpenDocument={(documentId) =>
              setActionNotice(`Opened synthetic document ${documentId}.`)
            }
            headingLevel="h4"
          />
        </section>

        <div className="catalogue-tables-two-column">
          <section className="catalogue-tables-subsection">
            <h3>AI model traces</h3>
            <p className="catalogue-tables-note">
              Collapsible trace ledger with request metadata, tokens, latency,
              cryptographic hashes and an exportable certificate.
            </p>
            <MatterModelTracesSection
              traces={modelTraces}
              defaultOpen
              onExportCertificate={() =>
                Promise.resolve({
                  state: 'signed' as const,
                  keyId: 'synthetic-cert-key',
                  traceCount: modelTraces.length,
                })
              }
            />
          </section>

          <section className="catalogue-tables-subsection">
            <h3>Provenance</h3>
            <p className="catalogue-tables-note">
              Audit timeline with actor, surface, entity, diff summary, hash
              transition and signed manifest export.
            </p>
            <MatterProvenanceSection
              events={auditEvents}
              onExportManifest={() =>
                Promise.resolve({
                  state: 'signed' as const,
                  keyId: 'synthetic-key-2026',
                  entryCount: auditEvents.length,
                })
              }
              headingLevel="h4"
            />
          </section>
        </div>

        <section className="catalogue-tables-subsection">
          <h3>Passive time trail</h3>
          <p className="catalogue-tables-note">
            Editable daily narratives with copy confirmation and CSV export
            callback.
          </p>
          <MatterTimeTrailSection
            days={timeTrailDays}
            onExportCsv={(entries) =>
              setActionNotice(
                `Exported ${entries.length} synthetic time-trail ${
                  entries.length === 1 ? 'entry' : 'entries'
                }.`,
              )
            }
            onCopy={() => Promise.resolve()}
            headingLevel="h4"
          />
        </section>

        <section className="catalogue-tables-subsection">
          <h3>Detected spans review grid</h3>
          <p className="catalogue-tables-note">
            Accessible listbox with filters, arrow-key navigation, summary
            progress, category legend and decision state actions.
          </p>
          <div className="catalogue-review-grid">
            <ReviewSummaryRow
              totalSpans={reviewSpans.length}
              counts={counts}
              categories={[...reviewCategories]}
              pageCount={3}
            />
            <div className="catalogue-review-grid__body">
              <ReviewPanel
                spans={filteredSpans}
                counts={counts}
                filter={spanFilter}
                onFilterChange={setSpanFilter}
                category={spanCategory}
                onCategoryChange={setSpanCategory}
                source={spanSource}
                onSourceChange={setSpanSource}
                categories={[...reviewCategories]}
                selectedId={selectedSpanId}
                onSelect={setSelectedSpanId}
                pageCount={3}
                bySource={{
                  rampartModel: 2,
                  rampartDeterministic: 2,
                  ukSupplement: 1,
                }}
                headingLevel="h4"
              />
              <div className="catalogue-review-actions">
                <p className="catalogue-tables-note">
                  {selectedSpan
                    ? `Selected: ${selectedSpan.text}`
                    : 'Select a span to decide it.'}
                </p>
                <Button
                  type="button"
                  size="sm"
                  disabled={!selectedSpan}
                  onClick={() =>
                    updateSelectedSpan(
                      'accepted',
                      'Redacted by you · synthetic review',
                    )
                  }
                >
                  Redact selected
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!selectedSpan}
                  onClick={() =>
                    updateSelectedSpan(
                      'rejected',
                      'Kept visible by you · synthetic review',
                    )
                  }
                >
                  Keep visible
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={!selectedSpan}
                  onClick={() => updateSelectedSpan('pending', null)}
                >
                  Reset to needs review
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="catalogue-tables-subsection">
          <h3>Playbooks</h3>
          <p className="catalogue-tables-note">
            Firm playbook list, rule table with severity filters, compile form,
            delete and empty states.
          </p>
          <PlaybooksComposition />
        </section>
      </div>
    </section>
  )
}
