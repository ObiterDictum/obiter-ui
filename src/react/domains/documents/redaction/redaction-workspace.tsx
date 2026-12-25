import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../../primitives/button'
import { IconButton } from '../../../primitives/icon-button'
import { SegmentedControl } from '../../../primitives/segmented-control'
import { UndoRedoControls } from '../../../primitives/undo-redo-controls'
import { ZoomControls } from '../../../primitives/zoom-controls'
import { ThemeToggle } from '../../../theme-toggle'
import { useMediaQuery } from '../../../lib/use-media-query'
import { cn } from '../../../lib/cn'
import {
  ArrowLeft,
  CheckCircle,
  ListChecks,
  Lock,
  RectangleDashed,
  X,
} from '../../../icons'
import { ContextualBar } from './contextual-bar'
import { DetailsDrawer } from './details-drawer'
import { DetectionBanner } from './detection'
import { FinalizeDialog } from './finalize-dialog'
import { FinalizedOutput, type FinalizedOutputProps } from './finalized-output'
import { RedactionDocumentViewer, type ReviewViewMode } from './document-viewer'
import { ReviewPanel, type SpanFilter } from './review-panel'
import { ReviewSummaryRow } from './review-summary-row'
import {
  decisionCounts,
  formatBytes,
  mixedTextGroups,
  spanDecisionState,
} from './span-copy'
import type {
  CoveredArea,
  Decisions,
  DetectionInfo,
  ExportSummary,
  FinalizeInput,
  NormalizedRect,
  RedactionDocumentModel,
  RedactionSpan,
  SpanCategory,
  SpanDecision,
} from './types'

export interface WorkspaceNotice {
  tone: 'info' | 'success' | 'warning' | 'error'
  message: string
}

export interface RedactionWorkspaceProps {
  document: RedactionDocumentModel
  spans: readonly RedactionSpan[]
  areas?: readonly CoveredArea[]
  decisions: Decisions
  detection: DetectionInfo
  finalised?: boolean
  finalisedStale?: boolean
  limitedAcknowledged?: boolean
  onLimitedAcknowledgedChange?: (checked: boolean) => void
  audit?: ExportSummary | null
  exportedOutput?: FinalizedOutputProps | null
  selectedId?: string | null
  selectedKind?: 'span' | 'area' | null
  onSelect?: (id: string | null, kind: 'span' | 'area' | null) => void
  onConfirm: (spanId: string) => void
  onKeep: (spanId: string) => void
  onRemoveSpan?: (spanId: string) => void
  onRemoveArea?: (areaId: string) => void
  onApplyAll?: (spanId: string, decision: SpanDecision) => void
  onAddArea?: (pageIndex: number, rect: NormalizedRect) => void
  onUpdateArea?: (areaId: string, rect: NormalizedRect) => void
  onUndo?: () => void
  onRedo?: () => void
  canUndo?: boolean
  canRedo?: boolean
  onStartDetection?: () => void
  onCancelDetection?: () => void
  onFinalize?: (input: FinalizeInput) => void | Promise<void>
  finalizing?: boolean
  finalizeError?: string | null
  onExport?: () => void
  exporting?: boolean
  exportingProgress?: { completed: number; total: number } | null
  onCancelExport?: () => void
  onSaveDerivative?: () => void | Promise<void>
  saveDerivativeLabel?: string
  savingDerivative?: boolean
  onSaveAgain?: () => void | Promise<void>
  savingAgain?: boolean
  onOpenAnother?: () => void
  onDownloadAudit?: () => void
  processingNote?: string
  canCompareOriginal?: boolean
  initialView?: ReviewViewMode
  showThemeToggle?: boolean
  renderPdfPage?: (pageIndex: number, label: string) => ReactNode
  notice?: WorkspaceNotice | null
  onDismissNotice?: () => void
  titleAs?: 'h2' | 'h3' | 'p'
  reviewListInitiallyOpen?: boolean
  detailsInitiallyOpen?: boolean
  className?: string
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]',
    ),
  )
}

function dialogOpen() {
  if (typeof document === 'undefined') return false
  return Boolean(
    document.querySelector(
      'dialog[open], [role="dialog"]:not([data-closed]), [role="alertdialog"]:not([data-closed]), [role="menu"]:not([data-closed])',
    ),
  )
}

export function RedactionWorkspace({
  document,
  spans,
  areas = [],
  decisions,
  detection,
  finalised = false,
  finalisedStale = false,
  limitedAcknowledged = false,
  onLimitedAcknowledgedChange,
  audit = null,
  exportedOutput = null,
  selectedId: selectedIdProp,
  selectedKind: selectedKindProp,
  onSelect,
  onConfirm,
  onKeep,
  onRemoveSpan,
  onRemoveArea,
  onApplyAll,
  onAddArea,
  onUpdateArea,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onStartDetection,
  onCancelDetection,
  onFinalize,
  finalizing = false,
  finalizeError = null,
  onExport,
  exporting = false,
  exportingProgress = null,
  onCancelExport,
  onOpenAnother,
  onDownloadAudit,
  processingNote = 'Processed on this device · nothing is uploaded',
  canCompareOriginal = true,
  initialView = 'compare',
  showThemeToggle = false,
  renderPdfPage,
  notice = null,
  onDismissNotice,
  titleAs = 'h2',
  reviewListInitiallyOpen = false,
  detailsInitiallyOpen = false,
  className,
}: RedactionWorkspaceProps) {
  const compact = useMediaQuery('(max-width: 900px)')
  const [internalSelected, setInternalSelected] = useState<{
    id: string | null
    kind: 'span' | 'area' | null
  }>({ id: null, kind: null })
  const selectedId =
    selectedIdProp !== undefined ? selectedIdProp : internalSelected.id
  const selectedKind =
    selectedKindProp !== undefined ? selectedKindProp : internalSelected.kind
  const select = (id: string | null, kind: 'span' | 'area' | null) => {
    onSelect?.(id, kind)
    if (selectedIdProp === undefined) setInternalSelected({ id, kind })
  }

  const [requestedView, setRequestedView] =
    useState<ReviewViewMode>(initialView)
  const [zoomMode, setZoomMode] = useState<'fit' | 'percent'>('fit')
  const [zoomPercent, setZoomPercent] = useState(100)
  const [areaTool, setAreaTool] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(detailsInitiallyOpen)
  const [reviewOpen, setReviewOpen] = useState(
    reviewListInitiallyOpen && !compact,
  )
  const [showExported, setShowExported] = useState(false)
  const [filter, setFilter] = useState<SpanFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [viewerWidth, setViewerWidth] = useState(0)
  const viewerRef = useRef<HTMLDivElement | null>(null)
  const shellRef = useRef<HTMLElement | null>(null)
  const areaReturnView = useRef<ReviewViewMode | null>(null)
  const hasExportedOutput = exportedOutput !== null

  useEffect(() => {
    setShowExported(hasExportedOutput)
  }, [hasExportedOutput])

  useEffect(() => {
    const element = viewerRef.current
    if (!element) return
    const update = () => setViewerWidth(element.clientWidth)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasExportedOutput])

  const exported = showExported && exportedOutput !== null
  const detectionRunning = detection.status === 'running'
  const showViewControls =
    !exported && detection.status !== 'idle' && !detectionRunning
  const canArea =
    !exported &&
    document.kind === 'pdf' &&
    canCompareOriginal &&
    detection.status !== 'idle' &&
    !detectionRunning

  let effectiveView: ReviewViewMode
  if (detection.status === 'idle' || detectionRunning) {
    effectiveView = 'original'
  } else if (!canCompareOriginal) {
    effectiveView = 'redacted'
  } else if (requestedView === 'compare') {
    effectiveView = compact ? 'redacted' : 'compare'
  } else {
    effectiveView = requestedView
  }

  const maxPageWidthPt = Math.max(
    595.28,
    ...(document.pages?.map((page) => page.widthPt) ?? []),
  )
  const paneCount = effectiveView === 'compare' ? 2 : 1
  const measuredWidth = viewerWidth > 0 ? viewerWidth : 960
  const paneWidth = paneCount === 2 ? (measuredWidth - 1) / 2 : measuredWidth
  const fitWidth = Math.max(220, paneWidth - 76)
  const scale =
    zoomMode === 'fit'
      ? fitWidth / maxPageWidthPt
      : (zoomPercent / 100) * (96 / 72)
  const displayPercent = Math.max(1, Math.round((scale / (96 / 72)) * 100))

  const counts = decisionCounts(spans, decisions)
  const unresolved = spans.filter(
    (span) => spanDecisionState(decisions[span.id]?.decision) === 'pending',
  )
  const selectedSpan =
    selectedKind === 'area'
      ? undefined
      : (spans.find((span) => span.id === selectedId) ?? undefined)
  const selectedArea =
    selectedKind === 'span'
      ? undefined
      : areas.find((area) => area.id === selectedId)
  const selectedSpanState = selectedSpan
    ? spanDecisionState(decisions[selectedSpan.id]?.decision)
    : null
  const mixed = mixedTextGroups(spans, decisions)
  const categories = Array.from(
    new Set(spans.map((span) => span.category)),
  ) as SpanCategory[]
  const filteredSpans = spans.filter((span) => {
    const state = spanDecisionState(decisions[span.id]?.decision)
    const filterMatch =
      filter === 'all' ||
      (filter === 'pending' && state === 'pending') ||
      (filter === 'rejected' && state === 'rejected') ||
      (filter === 'accepted' &&
        (state === 'accepted' || state === 'pseudonymised'))
    const categoryMatch =
      categoryFilter === 'all' || span.category === categoryFilter
    const sourceMatch =
      sourceFilter === 'all' || (span.source ?? 'model') === sourceFilter
    return filterMatch && categoryMatch && sourceMatch
  })

  const focusViewer = () => {
    viewerRef.current?.focus({ preventScroll: true })
  }

  const focusMark = (id: string) => {
    const find = () =>
      viewerRef.current?.querySelector<HTMLElement>(
        `.rd-original-scroll [data-mark-id="${id}"], .rd-preview-scroll [data-mark-id="${id}"], [data-mark-id="${id}"]`,
      )
    const immediate = find()
    if (immediate) {
      immediate.focus({ preventScroll: true })
      return
    }
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        const target = find()
        if (target) target.focus({ preventScroll: true })
        else focusViewer()
      })
    } else {
      focusViewer()
    }
  }

  const scrollToMark = (id: string) => {
    const reveal = () => {
      const target = viewerRef.current?.querySelector<HTMLElement>(
        `[data-mark-id="${id}"]`,
      )
      target?.scrollIntoView?.({ block: 'nearest' })
    }
    reveal()
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(reveal)
    }
  }

  const selectAndScroll = (id: string, kind: 'span' | 'area') => {
    select(id, kind)
    if (effectiveView === 'redacted') setRequestedView('original')
    if (typeof window !== 'undefined') {
      window.setTimeout(() => scrollToMark(id), 0)
    }
  }

  const clearSelection = () => {
    select(null, null)
  }

  const selectedPending = selectedSpanState === 'pending'

  const nextUnresolvedTarget = (direction: 1 | -1) => {
    if (unresolved.length === 0) return null
    const ordered = [...unresolved].sort((a, b) => a.start - b.start)
    const anchor = selectedSpan?.start
    if (anchor === undefined) {
      return direction > 0
        ? (ordered[0]?.id ?? null)
        : (ordered[ordered.length - 1]?.id ?? null)
    }
    if (direction > 0) {
      return (
        ordered.find((span) => span.start > anchor)?.id ??
        ordered[0]?.id ??
        null
      )
    }
    return (
      [...ordered].reverse().find((span) => span.start < anchor)?.id ??
      ordered[ordered.length - 1]?.id ??
      null
    )
  }

  const goToUnresolved = (direction: 1 | -1) => {
    const target = nextUnresolvedTarget(direction)
    if (!target) return
    selectAndScroll(target, 'span')
  }

  const handleUndo = () => {
    if (!onUndo || detectionRunning) return
    onUndo()
    if (
      selectedId &&
      !spans.some((span) => span.id === selectedId) &&
      !areas.some((area) => area.id === selectedId)
    ) {
      clearSelection()
    }
    focusViewer()
  }

  const handleRedo = () => {
    if (!onRedo || detectionRunning) return
    onRedo()
    if (
      selectedId &&
      !spans.some((span) => span.id === selectedId) &&
      !areas.some((area) => area.id === selectedId)
    ) {
      clearSelection()
    }
    focusViewer()
  }

  const removeSelected = () => {
    if (selectedArea && onRemoveArea) {
      onRemoveArea(selectedArea.id)
      clearSelection()
      focusViewer()
      return
    }
    if (selectedSpan?.source === 'manual' && onRemoveSpan) {
      onRemoveSpan(selectedSpan.id)
      clearSelection()
      focusViewer()
    }
  }

  const decideSpan = (spanId: string, decision: 'confirm' | 'keep') => {
    if (decision === 'confirm') onConfirm(spanId)
    else onKeep(spanId)
    focusMark(spanId)
  }

  const stopAreaTool = () => {
    setAreaTool(false)
    if (areaReturnView.current) {
      setRequestedView(areaReturnView.current)
      areaReturnView.current = null
    }
  }

  const toggleAreaTool = () => {
    if (!canArea) return
    if (areaTool) {
      stopAreaTool()
      return
    }
    if (effectiveView === 'redacted') {
      areaReturnView.current = requestedView
      setRequestedView('original')
    } else {
      areaReturnView.current = null
    }
    setAreaTool(true)
    setShowExported(false)
    clearSelection()
  }

  const handleAddArea = (pageIndex: number, rect: NormalizedRect) => {
    onAddArea?.(pageIndex, rect)
    setAreaTool(false)
    if (areaReturnView.current) {
      setRequestedView(areaReturnView.current)
      areaReturnView.current = null
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      if (isTypingTarget(event.target) || dialogOpen()) return
      const targetElement =
        event.target instanceof Element
          ? event.target
          : typeof window !== 'undefined'
            ? window.document.body
            : null
      const onPageBody =
        targetElement === null ||
        targetElement === window.document.body ||
        targetElement === window.document.documentElement
      const inWorkspace = Boolean(
        targetElement && shellRef.current?.contains(targetElement),
      )
      if (!onPageBody && !inWorkspace) return
      const key = event.key.toLowerCase()
      const command = event.ctrlKey || event.metaKey
      const targetIsControl =
        event.target instanceof HTMLElement &&
        Boolean(
          event.target.closest(
            'button, a[href], input, select, textarea, [role="button"], [role="tab"]',
          ),
        )
      if (command) {
        if (key === 'z') {
          if (exported) return
          event.preventDefault()
          if (event.shiftKey) handleRedo()
          else handleUndo()
          return
        }
        if (key === 'y') {
          if (exported) return
          event.preventDefault()
          handleRedo()
        }
        return
      }
      if (event.altKey) return
      if (key === 'escape') {
        if (areaTool) {
          stopAreaTool()
          return
        }
        if (drawerOpen) {
          setDrawerOpen(false)
          return
        }
        if (selectedId) {
          clearSelection()
          focusViewer()
        }
        return
      }
      if (key === '?') {
        event.preventDefault()
        setDrawerOpen(true)
        return
      }
      if (exported) return
      if (key === 'r' || key === 'k') {
        if (!selectedSpan) return
        event.preventDefault()
        decideSpan(selectedSpan.id, key === 'r' ? 'confirm' : 'keep')
        return
      }
      if (key === 'n' || key === 'p') {
        if (unresolved.length === 0) return
        event.preventDefault()
        goToUnresolved(key === 'n' ? 1 : -1)
        return
      }
      if (key === 'a') {
        if (canArea) {
          event.preventDefault()
          toggleAreaTool()
        }
        return
      }
      if (key === 'delete' || key === 'backspace') {
        if (!selectedArea && selectedSpan?.source !== 'manual') return
        event.preventDefault()
        removeSelected()
        return
      }
      if (key === 'enter') {
        if (targetIsControl) return
        if (selectedSpan && selectedSpanState === 'pending') {
          event.preventDefault()
          decideSpan(
            selectedSpan.id,
            selectedSpan.suggestion === 'keep' ? 'keep' : 'confirm',
          )
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const progressValue = exporting
    ? exportingProgress && exportingProgress.total > 0
      ? Math.round(
          (exportingProgress.completed / exportingProgress.total) * 100,
        )
      : null
    : detectionRunning
      ? detection.total && detection.total > 0
        ? Math.round(((detection.completed ?? 0) / detection.total) * 100)
        : null
      : null
  const progressActive = detectionRunning || exporting

  const kindLabel =
    document.kind === 'pdf'
      ? 'PDF'
      : document.kind === 'docx'
        ? 'Word document'
        : 'Plain text'
  const metaText =
    exported && exportedOutput
      ? `${formatBytes(exportedOutput.sizeBytes ?? 0)} · ${
          exportedOutput.outputMimeType === 'application/pdf'
            ? 'PDF, image-only pages'
            : exportedOutput.outputMimeType.includes('wordprocessingml')
              ? 'Word document'
              : 'Plain text'
        } · ${
          exportedOutput.savedVersion !== null &&
          exportedOutput.savedVersion !== undefined
            ? 'Verified and saved'
            : 'Verified — not saved yet'
        }`
      : exporting
        ? `${processingNote} · Securing redacted copy (${String(exportingProgress?.completed ?? 0)} of ${String(exportingProgress?.total ?? document.pageCount)})`
        : `${kindLabel} · ${document.pageCount} ${document.pageCount === 1 ? 'page' : 'pages'} · ${processingNote}`

  const primaryActions = (): ReactNode => {
    if (exported) return null
    if (exporting) {
      return (
        <>
          {onCancelExport ? (
            <Button variant="secondary" size="sm" onClick={onCancelExport}>
              Cancel export
            </Button>
          ) : null}
          <Button variant="primary" size="sm" loading disabled>
            Securing copy…
          </Button>
        </>
      )
    }
    if (detectionRunning) {
      return (
        <Button variant="primary" size="sm" loading disabled>
          Checking…
        </Button>
      )
    }
    if (detection.status === 'idle') {
      return (
        <Button
          variant="primary"
          size="sm"
          onClick={onStartDetection}
          disabled={!onStartDetection}
        >
          Redact
        </Button>
      )
    }
    const zeroMarks = spans.length === 0 && areas.length === 0
    if (
      (detection.status === 'failed' || detection.status === 'cancelled') &&
      zeroMarks
    ) {
      return (
        <Button
          variant="primary"
          size="sm"
          onClick={onStartDetection}
          disabled={!onStartDetection}
        >
          Check again
        </Button>
      )
    }
    if (selectedPending) return null
    if (unresolved.length > 0) {
      return (
        <Button variant="primary" size="sm" onClick={() => goToUnresolved(1)}>
          Review next unresolved ({unresolved.length})
        </Button>
      )
    }
    if ((!finalised || finalisedStale) && onFinalize) {
      return (
        <FinalizeDialog
          filename={document.name}
          spans={spans}
          decisions={decisions}
          detectionMode={detection.mode}
          onShowSpan={(spanId) => {
            setFilter('all')
            setCategoryFilter('all')
            setSourceFilter('all')
            selectAndScroll(spanId, 'span')
          }}
          onFinalize={onFinalize}
          finalizing={finalizing}
          error={finalizeError}
          triggerLabel="Finalise review"
        />
      )
    }
    if (hasExportedOutput && !showExported) {
      return (
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowExported(true)}
        >
          View exported copy
        </Button>
      )
    }
    if (onExport) {
      return (
        <Button variant="primary" size="sm" onClick={onExport}>
          Export redacted copy
        </Button>
      )
    }
    return null
  }

  const viewOptions = [
    ...(compact ? [] : [{ value: 'compare' as const, label: 'Compare' }]),
    { value: 'original' as const, label: 'Original' },
    { value: 'redacted' as const, label: 'Redacted' },
  ]

  const FileTitle = titleAs === 'p' ? 'p' : titleAs === 'h3' ? 'h3' : 'h2'

  const printGuard = !exported

  return (
    <section
      ref={shellRef}
      className={cn('rd-shell', className)}
      aria-label="Redaction workspace"
      data-print-guard={printGuard ? 'true' : 'false'}
      data-finalised={exported ? 'true' : 'false'}
    >
      <p className="rd-print-guard" aria-hidden="true">
        Printing is unavailable while reviewing original text. Finalise the
        redaction and open the disclosure copy to print it.
      </p>
      <header className="rd-topbar">
        <div className="rd-topbar__main">
          <div className="rd-file-block">
            {onOpenAnother && !exported ? (
              <IconButton
                label="Open another file"
                tooltip={false}
                size="sm"
                variant="ghost"
                icon={<ArrowLeft size={16} aria-hidden="true" />}
                onClick={onOpenAnother}
              />
            ) : null}
            <div className="rd-file-text">
              <FileTitle className="rd-file-name">
                {exported ? 'Redacted copy' : document.name}
              </FileTitle>
              <p className="rd-meta-line">
                <Lock size={12} aria-hidden="true" />
                <span title={metaText}>{metaText}</span>
              </p>
            </div>
          </div>

          <div className="rd-controls">
            {showViewControls && canCompareOriginal ? (
              <SegmentedControl
                label="Document view"
                size="sm"
                value={effectiveView}
                onValueChange={(next) => {
                  if (
                    next === 'compare' ||
                    next === 'original' ||
                    next === 'redacted'
                  ) {
                    if (next === 'redacted') setAreaTool(false)
                    setRequestedView(next)
                  }
                }}
                options={viewOptions}
              />
            ) : null}

            {!exported ? (
              <div className="rd-zoom">
                <ZoomControls
                  zoom={displayPercent}
                  onZoomChange={(next) => {
                    setZoomMode('percent')
                    setZoomPercent(next)
                  }}
                  onFitWidth={() => setZoomMode('fit')}
                  fitted={zoomMode === 'fit'}
                  min={25}
                  max={400}
                  step={10}
                />
              </div>
            ) : null}

            {canArea ? (
              <Button
                variant={areaTool ? 'secondary' : 'ghost'}
                size="sm"
                aria-pressed={areaTool}
                aria-keyshortcuts="A"
                onClick={toggleAreaTool}
                iconStart={<RectangleDashed size={14} aria-hidden="true" />}
              >
                Cover an area
              </Button>
            ) : null}

            {!exported && onUndo && onRedo ? (
              <UndoRedoControls
                canUndo={canUndo}
                canRedo={canRedo}
                busy={detectionRunning}
                onUndo={handleUndo}
                onRedo={handleRedo}
                undoShortcut="Ctrl+Z"
                redoShortcut="Ctrl+Shift+Z"
              />
            ) : null}
          </div>

          <div className="rd-actions">
            {exported ? (
              <span className="rd-quiet-status" role="status">
                <CheckCircle size={15} aria-hidden="true" />
                <span>
                  {exportedOutput?.savedVersion !== null &&
                  exportedOutput?.savedVersion !== undefined
                    ? 'Verified and saved'
                    : 'Verified — not saved yet'}
                </span>
              </span>
            ) : null}
            {!exported ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={reviewOpen}
                  onClick={() => setReviewOpen((open) => !open)}
                  iconStart={<ListChecks size={14} aria-hidden="true" />}
                  disabled={detection.status === 'idle'}
                >
                  Review list
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={drawerOpen}
                  onClick={() => setDrawerOpen((open) => !open)}
                >
                  Details
                </Button>
              </>
            ) : null}
            {showThemeToggle ? <ThemeToggle /> : null}
            {primaryActions()}
          </div>
        </div>
        {progressActive ? (
          <div
            className="rd-progress-line"
            role="progressbar"
            aria-label={
              exporting ? 'Exporting redacted copy' : 'Checking document'
            }
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressValue === null ? undefined : progressValue}
          >
            <span
              className="rd-progress-fill"
              data-indeterminate={progressValue === null ? 'true' : 'false'}
              style={
                progressValue === null
                  ? undefined
                  : { width: `${String(progressValue)}%` }
              }
            />
          </div>
        ) : null}
      </header>

      {!exported ? (
        <DetectionBanner
          detection={detection}
          zeroMarks={spans.length === 0 && areas.length === 0}
          stale={finalisedStale}
          finalised={finalised}
          limitedAcknowledged={limitedAcknowledged}
          onLimitedAcknowledgedChange={onLimitedAcknowledgedChange}
          onRetry={onStartDetection}
          onCancel={onCancelDetection}
        />
      ) : null}

      {!exported && detection.status !== 'idle' && !detectionRunning ? (
        <ReviewSummaryRow
          total={spans.length}
          counts={counts}
          categories={categories}
          pageCount={document.pageCount}
        />
      ) : null}

      <div className="rd-body">
        <div
          className="rd-viewer"
          ref={viewerRef}
          tabIndex={-1}
          aria-label="Document viewer"
        >
          {exported && exportedOutput ? (
            <div className="rd-finalized-host">
              <FinalizedOutput
                {...exportedOutput}
                onBackToReview={() => setShowExported(false)}
              />
            </div>
          ) : (
            <>
              <RedactionDocumentViewer
                document={document}
                spans={spans}
                decisions={decisions}
                areas={areas}
                view={effectiveView}
                scale={scale}
                selectedId={selectedId}
                areaTool={areaTool}
                onSelect={(id, kind) => {
                  if (!id || !kind) clearSelection()
                  else select(id, kind)
                }}
                onAddArea={handleAddArea}
                onUpdateArea={onUpdateArea}
                renderPdfPage={renderPdfPage}
              />
              <ContextualBar
                document={document}
                spans={spans}
                areas={areas}
                decisions={decisions}
                selectedId={selectedId}
                selectedKind={selectedKind}
                canUndo={canUndo}
                onConfirm={onConfirm}
                onKeep={onKeep}
                onRemoveSpan={onRemoveSpan}
                onRemoveArea={onRemoveArea}
                onApplyAll={onApplyAll}
                onUndo={handleUndo}
              />
              <div className="rd-float-stack">
                {mixed.length > 0 && unresolved.length === 0 ? (
                  <div className="rd-conflict" role="alert">
                    <div className="rd-notice-text">
                      <strong>Repeated text has different decisions.</strong>
                      <p>
                        The same text is marked for redaction in one place and
                        kept visible in another. Make each occurrence agree
                        before finalising.
                      </p>
                      {mixed.slice(0, 2).map((group) => (
                        <div key={group.key} className="rd-conflict-actions">
                          <span className="rd-conflict-text">{group.text}</span>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              const id = group.kept[0] ?? group.removed[0]
                              if (id) onApplyAll?.(id, 'accept')
                            }}
                          >
                            Redact all
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              const id = group.removed[0] ?? group.kept[0]
                              if (id) onApplyAll?.(id, 'reject')
                            }}
                          >
                            Keep all visible
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                {notice ? (
                  <div
                    className={cn('rd-notice', `rd-notice--${notice.tone}`)}
                    role={notice.tone === 'error' ? 'alert' : 'status'}
                  >
                    <p>{notice.message}</p>
                    {onDismissNotice ? (
                      <IconButton
                        label="Dismiss message"
                        tooltip={false}
                        size="sm"
                        variant="ghost"
                        icon={<X size={14} aria-hidden="true" />}
                        onClick={onDismissNotice}
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>

        {!exported && reviewOpen ? (
          <ReviewPanel
            spans={filteredSpans}
            decisions={decisions}
            counts={counts}
            filter={filter}
            onFilterChange={(next) => {
              setFilter(next)
              clearSelection()
            }}
            category={categoryFilter}
            onCategoryChange={(next) => {
              setCategoryFilter(next)
              clearSelection()
            }}
            source={sourceFilter}
            onSourceChange={(next) => {
              setSourceFilter(next)
              clearSelection()
            }}
            categories={categories}
            selectedId={selectedId}
            onSelect={(spanId) => selectAndScroll(spanId, 'span')}
            pageFor={(span) =>
              span.rects?.[0]?.pageIndex !== undefined
                ? span.rects[0].pageIndex + 1
                : null
            }
            pageCount={document.pageCount}
            className="rd-review-panel--side"
          />
        ) : null}

        {!exported && drawerOpen ? (
          <DetailsDrawer
            document={document}
            spans={spans}
            areas={areas}
            decisions={decisions}
            audit={audit}
            selectedId={selectedId}
            detection={detection}
            processingNote={processingNote}
            onSelect={selectAndScroll}
            onClose={() => setDrawerOpen(false)}
            onDownloadAudit={onDownloadAudit}
          />
        ) : null}
      </div>
    </section>
  )
}
