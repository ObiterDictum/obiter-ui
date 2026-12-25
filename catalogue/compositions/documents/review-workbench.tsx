import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  ActionBar,
  Button,
  DocumentCompare,
  IconButton,
  Notice,
  ProgressBar,
  SegmentedControl,
  Skeleton,
  StatusDot,
  Toolbar,
  ToolbarDivider,
  UndoRedoControls,
  useToast,
  ZoomControls,
  type DocumentViewMode,
} from '@obiter/ui'
import {
  CaretLeft,
  CaretRight,
  CircleNotch,
  DownloadSimple,
  EyeSlash,
  FileText,
  ListChecks,
  Lock,
  Warning,
} from '@obiter/ui/icons'
import {
  counts,
  decisionLabel,
  decisionTone,
  demoExportedAt,
  demoFileName,
  demoItems,
  demoMatter,
  demoOriginalVersion,
  demoRedactedVersion,
  finishedDecisions,
  initialDecisions,
  itemById,
  sanitizedPlainText,
  type Decision,
} from './demo-data'
import { DocumentPages } from './document-pages'
import { ExportDialog } from './export-dialog'
import { ReviewDetailsPanel } from './review-details'

type Scenario =
  | 'open'
  | 'review'
  | 'finished'
  | 'loading'
  | 'failed'
  | 'unsupported'
  | 'no-items'

type ExportOutcome = 'redacted' | 'unchanged'

interface HistoryEntry {
  id: string
  previous: Decision
  next: Decision
}

const scenarioOptions = [
  { value: 'open', label: 'Open' },
  { value: 'review', label: 'Review' },
  { value: 'finished', label: 'Finished copy' },
  { value: 'loading', label: 'Loading' },
  { value: 'failed', label: 'Detection failed' },
  { value: 'unsupported', label: 'Unsupported' },
  { value: 'no-items', label: 'No items' },
] as const satisfies ReadonlyArray<{ value: Scenario; label: string }>

const noItemsDecisions = Object.fromEntries(
  demoItems.map((entry) => [entry.id, 'kept' as Decision]),
)

function firstPending(decisions: Record<string, Decision>) {
  return (
    demoItems.find((entry) => (decisions[entry.id] ?? 'pending') === 'pending')
      ?.id ?? null
  )
}

function SingleDocumentPane({
  label,
  meta,
  zoom,
  onZoomChange,
  children,
}: {
  label: string
  meta?: string
  zoom: number
  onZoomChange: (zoom: number) => void
  children: ReactNode
}) {
  return (
    <section className="ob-compare" aria-label="Single document preview">
      <div className="ob-compare__bar">
        <div className="ob-compare__bar-leading">
          <span className="ob-compare__single-label">{label}</span>
          {meta ? <span className="catalogue-bar-meta"> · {meta}</span> : null}
        </div>
        <Toolbar label="Document zoom" className="ob-compare__zoom">
          <ZoomControls zoom={zoom} onZoomChange={onZoomChange} />
        </Toolbar>
      </div>
      <div
        className="ob-compare__canvas catalogue-single-canvas"
        role="region"
        aria-label={`${label} document`}
        tabIndex={0}
      >
        <div
          className="ob-compare__content"
          style={{ zoom: zoom / 100 } as CSSProperties}
        >
          {children}
        </div>
      </div>
    </section>
  )
}

export function ReviewWorkbench() {
  const { toast } = useToast()
  const [scenario, setScenario] = useState<Scenario>('review')
  const [decisions, setDecisions] =
    useState<Record<string, Decision>>(initialDecisions)
  const [exportedDecisions, setExportedDecisions] =
    useState<Record<string, Decision>>(finishedDecisions())
  const [exportOutcome, setExportOutcome] = useState<ExportOutcome>('redacted')
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    firstPending(initialDecisions()),
  )
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [future, setFuture] = useState<HistoryEntry[]>([])
  const [viewMode, setViewMode] = useState<DocumentViewMode>('original')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [checked, setChecked] = useState(false)
  const [documentZoom, setDocumentZoom] = useState(100)

  const selectScenario = (next: Scenario) => {
    const nextDecisions =
      next === 'finished' ? finishedDecisions() : initialDecisions()
    setScenario(next)
    setDecisions(nextDecisions)
    setExportedDecisions(
      next === 'finished' ? nextDecisions : finishedDecisions(),
    )
    setExportOutcome('redacted')
    setHistory([])
    setFuture([])
    setSelectedId(next === 'review' ? firstPending(nextDecisions) : null)
    setViewMode(
      next === 'review'
        ? 'original'
        : next === 'finished'
          ? 'redacted'
          : 'original',
    )
    setDetailsOpen(false)
    setExportOpen(false)
    setChecked(false)
    setDocumentZoom(100)
  }

  const decide = (id: string, next: Decision) => {
    const previous = decisions[id] ?? 'pending'
    if (previous === next) return
    const updated = { ...decisions, [id]: next }
    setDecisions(updated)
    setHistory((current) => [...current, { id, previous, next }])
    setFuture([])
    if (selectedId === id && previous === 'pending' && next !== 'pending') {
      setSelectedId(firstPending(updated))
    }
  }

  const undo = () => {
    const entry = history[history.length - 1]
    if (!entry) return
    setHistory((current) => current.slice(0, -1))
    setFuture((current) => [entry, ...current])
    const updated = { ...decisions, [entry.id]: entry.previous }
    setDecisions(updated)
    if (entry.previous === 'pending') setSelectedId(entry.id)
  }

  const redo = () => {
    const entry = future[0]
    if (!entry) return
    setFuture((current) => current.slice(1))
    setHistory((current) => [...current, entry])
    const updated = { ...decisions, [entry.id]: entry.next }
    setDecisions(updated)
    if (entry.next === 'pending') setSelectedId(entry.id)
    else if (selectedId === entry.id) setSelectedId(firstPending(updated))
  }

  const totals = counts(decisions)
  const pendingItems = demoItems.filter(
    (entry) => (decisions[entry.id] ?? 'pending') === 'pending',
  )
  const selectedItem = selectedId ? itemById(selectedId) : null
  const selectedDecision: Decision | null = selectedItem
    ? (decisions[selectedItem.id] ?? 'pending')
    : null
  const pendingIndex = pendingItems.findIndex(
    (entry) => entry.id === selectedId,
  )

  const movePending = (delta: number) => {
    if (pendingItems.length === 0) return
    const index =
      pendingIndex < 0
        ? delta > 0
          ? 0
          : pendingItems.length - 1
        : (pendingIndex + delta + pendingItems.length) % pendingItems.length
    const target = pendingItems[index]
    if (target) {
      setSelectedId(target.id)
      if (viewMode === 'redacted') setViewMode('original')
    }
  }

  const selectFromList = (id: string) => {
    setSelectedId(id)
    if (viewMode === 'redacted') setViewMode('original')
  }

  const openExport = () => {
    setChecked(false)
    setExportOpen(true)
  }

  const confirmExport = () => {
    if (!checked) return
    const outcome: ExportOutcome =
      scenario === 'no-items' ? 'unchanged' : 'redacted'
    const finalDecisions =
      outcome === 'unchanged' ? noItemsDecisions : { ...decisions }
    setExportedDecisions(finalDecisions)
    setDecisions(finalDecisions)
    setExportOutcome(outcome)
    setViewMode('redacted')
    setExportOpen(false)
    setChecked(false)
    setDetailsOpen(false)
    setScenario('finished')
  }

  const downloadCopy = () => {
    const content = sanitizedPlainText(exportedDecisions)
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download =
      exportOutcome === 'unchanged'
        ? 'synthetic-copy.txt'
        : 'synthetic-redacted-copy.txt'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast({
      title: 'Download started',
      description:
        exportOutcome === 'unchanged'
          ? 'Synthetic copy with no redactions'
          : 'Synthetic redacted copy',
      tone: 'success',
    })
  }

  const saveToMatter = () => {
    toast({
      title: 'Saved to matter',
      description: 'Synthetic demonstration action',
      tone: 'success',
    })
  }

  const reviewBar = () => {
    if (pendingItems.length === 0) {
      return (
        <ActionBar
          label="Export redacted copy"
          context={
            <p className="catalogue-action-title">
              All {demoItems.length} detected items reviewed
            </p>
          }
          status={`${totals.redacted} redacted · ${totals.kept} kept visible`}
          warning={
            <Notice tone="warning">
              Detection finds candidates, not every sensitive item. Read the
              whole document before export.
            </Notice>
          }
          secondary={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDetailsOpen(true)}
            >
              Review details
            </Button>
          }
          primary={
            <Button variant="primary" size="sm" onClick={openExport}>
              Export redacted copy
            </Button>
          }
        />
      )
    }
    if (selectedItem && selectedDecision === 'pending') {
      return (
        <ActionBar
          label="Decision for selected item"
          context={
            <>
              <p className="catalogue-action-title">{selectedItem.text}</p>
              <p className="catalogue-action-meta">
                <span>{selectedItem.label}</span>
                <span aria-hidden="true"> · </span>
                <StatusDot tone="warning">Needs review</StatusDot>
              </p>
            </>
          }
          navigation={
            <>
              <IconButton
                label="Previous item needing review"
                tooltip={false}
                icon={<CaretLeft size={16} aria-hidden="true" />}
                disabled={pendingItems.length <= 1}
                onClick={() => movePending(-1)}
              />
              <span className="catalogue-action-count">
                {Math.max(0, pendingIndex) + 1} of {pendingItems.length}
              </span>
              <IconButton
                label="Next item needing review"
                tooltip={false}
                icon={<CaretRight size={16} aria-hidden="true" />}
                disabled={pendingItems.length <= 1}
                onClick={() => movePending(1)}
              />
            </>
          }
          secondary={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => decide(selectedItem.id, 'kept')}
            >
              Keep visible
            </Button>
          }
          primary={
            <Button
              variant="primary"
              size="sm"
              iconStart={<EyeSlash size={14} aria-hidden="true" />}
              onClick={() => decide(selectedItem.id, 'redacted')}
            >
              Redact
            </Button>
          }
        />
      )
    }
    if (selectedItem && selectedDecision) {
      return (
        <ActionBar
          label="Decision for selected item"
          context={
            <>
              <p className="catalogue-action-title">{selectedItem.text}</p>
              <p className="catalogue-action-meta">
                <span>{selectedItem.label}</span>
                <span aria-hidden="true"> · </span>
                <StatusDot tone={decisionTone[selectedDecision]}>
                  {decisionLabel[selectedDecision]}
                </StatusDot>
              </p>
            </>
          }
          status="Already reviewed. You can change this decision or continue."
          secondary={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                decide(
                  selectedItem.id,
                  selectedDecision === 'redacted' ? 'kept' : 'redacted',
                )
              }
            >
              Change to{' '}
              {selectedDecision === 'redacted' ? 'kept visible' : 'redacted'}
            </Button>
          }
          primary={
            <Button
              variant="primary"
              size="sm"
              onClick={() => movePending(pendingIndex < 0 ? 1 : 0)}
            >
              Next item needing review
            </Button>
          }
        />
      )
    }
    return (
      <ActionBar
        label="Continue review"
        context={
          <p className="catalogue-action-title">
            Select an item on the page to review it
          </p>
        }
        primary={
          <Button variant="primary" size="sm" onClick={() => movePending(1)}>
            Next item needing review
          </Button>
        }
      />
    )
  }

  const actionBar = () => {
    switch (scenario) {
      case 'open':
        return (
          <ActionBar
            label="Start redaction"
            context={
              <p className="catalogue-action-title">
                Ready to check for sensitive details
              </p>
            }
            status="The original stays unchanged. You will review items directly on the page."
            primary={
              <Button
                variant="primary"
                onClick={() => selectScenario('review')}
              >
                Redact this document
              </Button>
            }
          />
        )
      case 'review':
        return reviewBar()
      case 'no-items':
        return (
          <ActionBar
            label="Export copy"
            context={
              <p className="catalogue-action-title">
                No sensitive details were detected
              </p>
            }
            status="Detection is not a guarantee. Read every page before exporting."
            warning={
              <Notice tone="warning">
                No items were found, but detection can miss sensitive material.
              </Notice>
            }
            primary={
              <Button variant="primary" size="sm" onClick={openExport}>
                Export copy
              </Button>
            }
          />
        )
      case 'finished':
        return (
          <ActionBar
            label="Exported copy actions"
            context={
              <p className="catalogue-action-title">
                {exportOutcome === 'unchanged'
                  ? 'Copy exported with no changes'
                  : 'Redacted copy exported'}
              </p>
            }
            status={
              exportOutcome === 'unchanged'
                ? 'Synthetic copy · 3 pages · 412 KB'
                : `Sanitised copy · 3 pages · 412 KB · exported ${demoExportedAt}`
            }
            secondary={
              <Button variant="secondary" size="sm" onClick={saveToMatter}>
                Save to matter
              </Button>
            }
            primary={
              <Button
                variant="primary"
                size="sm"
                iconStart={<DownloadSimple size={14} aria-hidden="true" />}
                onClick={downloadCopy}
              >
                {exportOutcome === 'unchanged'
                  ? 'Download copy'
                  : 'Download redacted copy'}
              </Button>
            }
          />
        )
      case 'failed':
        return (
          <ActionBar
            label="Detection failed"
            context={
              <p className="catalogue-action-title">
                The document has not been checked
              </p>
            }
            primary={
              <Button
                variant="primary"
                size="sm"
                onClick={() => selectScenario('loading')}
              >
                Try detection again
              </Button>
            }
          />
        )
      case 'unsupported':
        return (
          <ActionBar
            label="Unsupported file"
            context={
              <p className="catalogue-action-title">
                No changes were made to this file
              </p>
            }
            primary={
              <Button
                variant="primary"
                size="sm"
                onClick={() => selectScenario('open')}
              >
                Start with another document
              </Button>
            }
          />
        )
      case 'loading':
        return null
    }
  }

  const finished = scenario === 'finished'

  const context = (
    <>
      {scenario === 'finished' ? (
        <>
          <StatusDot tone="success">
            {exportOutcome === 'unchanged'
              ? 'Copy exported'
              : 'Redacted copy exported'}
          </StatusDot>
          <span aria-hidden="true"> · </span>
        </>
      ) : null}
      <span>{demoMatter}</span>
      <span aria-hidden="true"> · </span>
      <span>
        {scenario === 'finished'
          ? `${exportOutcome === 'unchanged' ? 'Exported copy' : demoRedactedVersion}`
          : demoOriginalVersion}
      </span>
    </>
  )

  return (
    <div className="catalogue-stack">
      <div className="catalogue-scenario-bar">
        <SegmentedControl
          label="Workflow state"
          size="sm"
          options={scenarioOptions}
          value={scenario}
          onValueChange={selectScenario}
          className="catalogue-scenario-tabs"
        />
        <p className="catalogue-small catalogue-scenario-note">
          Synthetic three-page example. No real documents.
        </p>
      </div>
      <div className="catalogue-workbench">
        <header className="catalogue-workbench__head">
          <div className="catalogue-file">
            <p className="catalogue-file__name" title={demoFileName}>
              {demoFileName}
            </p>
            <p className="catalogue-file__meta">{context}</p>
          </div>
          <Toolbar
            label="Document actions"
            className="catalogue-workbench__toolbar"
          >
            {scenario === 'review' ? (
              <>
                <UndoRedoControls
                  canUndo={history.length > 0}
                  canRedo={future.length > 0}
                  onUndo={undo}
                  onRedo={redo}
                  undoShortcut="Ctrl+Z"
                  redoShortcut="Ctrl+Shift+Z"
                />
                <ToolbarDivider />
              </>
            ) : null}
            {finished ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => selectScenario('open')}
                >
                  Another version
                </Button>
                <ToolbarDivider />
              </>
            ) : null}
            {scenario === 'review' || finished ? (
              <Button
                variant="secondary"
                size="sm"
                iconStart={<ListChecks size={14} aria-hidden="true" />}
                onClick={() => setDetailsOpen(true)}
              >
                {finished ? 'Audit details' : 'Review details'}
              </Button>
            ) : null}
          </Toolbar>
        </header>
        <div className="catalogue-workbench__body">
          {scenario === 'open' ? (
            <SingleDocumentPane
              label={demoOriginalVersion}
              meta={demoMatter}
              zoom={documentZoom}
              onZoomChange={setDocumentZoom}
            >
              <DocumentPages mode="original" decisions={initialDecisions()} />
            </SingleDocumentPane>
          ) : null}
          {scenario === 'review' ? (
            <DocumentCompare
              key="review"
              controlsLabel="Review document view"
              canCompare
              mode={viewMode}
              onModeChange={setViewMode}
              originalLabel="Original"
              originalMeta="Version 2 of 4 · Authorised reviewers only"
              redactedLabel="Redacted copy"
              redactedMeta="Live preview · not exported"
              original={
                <DocumentPages
                  mode="review"
                  decisions={decisions}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              }
              redacted={
                <DocumentPages mode="sanitized" decisions={decisions} />
              }
            />
          ) : null}
          {scenario === 'finished' ? (
            <DocumentCompare
              key={`finished-${exportOutcome}`}
              controlsLabel="Exported document view"
              canCompare
              mode={viewMode}
              onModeChange={setViewMode}
              originalLabel="Original"
              originalMeta="Version 2 of 4 · Authorised reviewers only"
              redactedLabel={
                exportOutcome === 'unchanged'
                  ? 'Exported copy'
                  : 'Redacted copy'
              }
              redactedMeta={
                exportOutcome === 'unchanged'
                  ? `Unchanged · exported ${demoExportedAt} · 412 KB · 3 pages`
                  : `Final · exported ${demoExportedAt} · 412 KB · 3 pages`
              }
              original={
                <DocumentPages mode="original" decisions={exportedDecisions} />
              }
              redacted={
                <DocumentPages mode="sanitized" decisions={exportedDecisions} />
              }
            />
          ) : null}
          {scenario === 'no-items' ? (
            <SingleDocumentPane
              label={demoOriginalVersion}
              meta="Nothing marked"
              zoom={documentZoom}
              onZoomChange={setDocumentZoom}
            >
              <DocumentPages mode="original" decisions={noItemsDecisions} />
            </SingleDocumentPane>
          ) : null}
          {scenario === 'loading' ? (
            <div className="catalogue-state-pane">
              <div className="catalogue-loading-sheet" aria-hidden="true">
                <Skeleton className="catalogue-skeleton catalogue-skeleton--title" />
                <Skeleton className="catalogue-skeleton" />
                <Skeleton className="catalogue-skeleton catalogue-skeleton--short" />
                <Skeleton className="catalogue-skeleton" />
                <Skeleton className="catalogue-skeleton" />
                <Skeleton className="catalogue-skeleton catalogue-skeleton--short" />
              </div>
              <div className="catalogue-loading-status" role="status">
                <p className="catalogue-state-title">
                  <CircleNotch
                    className="ob-spin"
                    size={16}
                    aria-hidden="true"
                  />{' '}
                  Reading the document…
                </p>
                <p className="catalogue-small">
                  Finding names, addresses and other sensitive details. You can
                  leave this page and come back.
                </p>
                <ProgressBar
                  label="Reading document"
                  helperText="This usually takes a few seconds"
                  className="catalogue-progress"
                />
              </div>
            </div>
          ) : null}
          {scenario === 'failed' ? (
            <div className="catalogue-state-pane">
              <Notice
                tone="danger"
                title="Detection didn’t finish"
                icon={<Warning size={18} aria-hidden="true" />}
              >
                <p>
                  No review decisions were made and the document is unchanged.
                  Try again, or check the file before uploading it.
                </p>
              </Notice>
            </div>
          ) : null}
          {scenario === 'unsupported' ? (
            <div className="catalogue-state-pane">
              <Notice
                tone="warning"
                title="This file can’t be checked here"
                icon={<FileText size={18} aria-hidden="true" />}
              >
                <p>
                  Scanned PDFs without a text layer and older Word documents are
                  not supported yet. Convert the file to .docx or a PDF with
                  selectable text, then try again. The original file has not
                  been changed.
                </p>
                <p>
                  <Lock size={12} aria-hidden="true" /> Nothing was uploaded or
                  sent from this demonstration.
                </p>
              </Notice>
            </div>
          ) : null}
        </div>
        {actionBar()}
      </div>
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        decisions={scenario === 'no-items' ? noItemsDecisions : decisions}
        unchanged={scenario === 'no-items'}
        checked={checked}
        onCheckedChange={setChecked}
        onConfirm={confirmExport}
        exporting={false}
      />
      {scenario === 'review' || finished ? (
        <ReviewDetailsPanel
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          decisions={finished ? exportedDecisions : decisions}
          selectedId={selectedId}
          onSelect={selectFromList}
          finished={finished}
          exportedAt={demoExportedAt}
        />
      ) : null}
    </div>
  )
}
