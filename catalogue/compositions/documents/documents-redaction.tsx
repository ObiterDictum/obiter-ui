import { useRef, useState } from 'react'
import {
  Button,
  DocumentPageNumber,
  SegmentedControl,
  useToast,
} from '@obiter/ui'
import {
  CommentCard,
  DetectionFailure,
  DetectionModeWarning,
  DetectionRetryWarning,
  DocxDesk,
  DocumentAuthoritiesPanel,
  DocumentCompareDifferences,
  DocumentCompareRedline,
  DocumentDesk,
  DocumentHistoryTab,
  DocumentInfoPanel,
  DocumentSaveBanners,
  FinalizedOutput,
  ImportedCommentCard,
  LegalChecksPanel,
  PdfViewerShell,
  PresenceAvatars,
  RedactedMark,
  RedactionModelPicker,
  RedactionRunsRegion,
  RedactionRunsView,
  RedactionWorkspace,
  RedactEmbed,
  RedactLanding,
  RedactModuleAdmin,
  RunVersionSwitcher,
  TextDocumentPages,
  categoryLabel,
  confirmationDecision,
  decisionCounts,
  isProposedForRedaction,
  keepDecision,
  sameTextOccurrences,
  spanDecisionState,
  textPageRanges,
  type CoveredArea,
  type Decisions,
  type FinalizedOutputProps,
  type FinalizeInput,
  type RedactionSpan,
  type RunSummary,
  type SpanDecision,
  type WorkspaceNotice,
} from '@obiter/ui/documents'
import {
  CheckCircle,
  FileText,
  ListChecks,
  Lock,
  ShieldCheck,
  Warning,
} from '@obiter/ui/icons'
import {
  demoAudit,
  demoAuthorities,
  demoChecks,
  demoComments,
  demoDifferences,
  demoEmbedDocuments,
  demoMatters,
  demoPdfBlocks,
  demoPdfPages,
  demoRedlineSegments,
  demoRuns,
  demoText,
  demoVersions,
  harrietAreas,
  harrietDecisions,
  harrietDetection,
  harrietDocument,
  harrietSpans,
} from './documents-data'

type Scenario = 'review' | 'runs' | 'finalised' | 'desk' | 'states'

const scenarioOptions = [
  { value: 'review', label: 'Review' },
  { value: 'runs', label: 'Runs and model' },
  { value: 'finalised', label: 'Finalised disclosure' },
  { value: 'desk', label: 'Document desk' },
  { value: 'states', label: 'Landing and states' },
] as const satisfies ReadonlyArray<{ value: Scenario; label: string }>

interface Snapshot {
  decisions: Decisions
  areas: CoveredArea[]
  spans: RedactionSpan[]
}

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

function finishedDecisions(): Decisions {
  const next: Decisions = { ...harrietDecisions }
  for (const span of harrietSpans) {
    if (!next[span.id]) {
      next[span.id] = {
        decision: confirmationDecision(span),
        decidedBy: 'Alex Morgan',
        decidedAt: '2026-12-21T14:42:00Z',
      }
    }
  }
  return next
}

function PdfPageSvg({
  pageIndex,
  variant,
  decisions,
  outputMode = 'redacted',
}: {
  pageIndex: number
  variant: 'original' | 'final'
  decisions?: Decisions
  outputMode?: 'redacted' | 'pseudonymised'
}) {
  const page = demoPdfPages[pageIndex] ?? demoPdfPages[0]
  const blocks = demoPdfBlocks[pageIndex] ?? []
  const width = page?.widthPt ?? 595.28
  const height = page?.heightPt ?? 841.89
  const signedBlock = pageIndex === 0 ? 'p1-signed' : null
  return (
    <svg
      className="catalogue-pdf-svg"
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <rect width={width} height={height} className="catalogue-pdf-paper" />
      {blocks.map((block) => {
        const x = block.x * width
        const y = block.y * height
        const w = block.width * width
        const h = block.height * height
        const span = harrietSpans.find((item) => item.id === block.id)
        const fontSize = block.size ?? 10.5
        const baseline = y + h * 0.72
        if (variant === 'original' || (!span && block.id !== signedBlock)) {
          return (
            <text
              key={block.id}
              x={x + 2}
              y={baseline}
              fontSize={fontSize}
              className={
                block.muted
                  ? 'catalogue-pdf-text is-muted'
                  : 'catalogue-pdf-text'
              }
              fontWeight={block.weight === 'bold' ? 700 : 400}
            >
              {block.text}
            </text>
          )
        }
        if (!span) {
          return (
            <rect
              key={block.id}
              x={x}
              y={y}
              width={w}
              height={h}
              rx="1"
              className="catalogue-pdf-bar"
            />
          )
        }
        const decision = decisions?.[span.id]?.decision
        const state = spanDecisionState(decision)
        const proposed = isProposedForRedaction(span, decision)
        const keepText =
          state === 'rejected' || (state === 'pending' && !proposed)
        if (keepText) {
          return (
            <text
              key={block.id}
              x={x + 2}
              y={baseline}
              fontSize={fontSize}
              className="catalogue-pdf-text"
            >
              {block.text}
            </text>
          )
        }
        if (state === 'pseudonymised' && outputMode === 'pseudonymised') {
          return (
            <text
              key={block.id}
              x={x + 2}
              y={baseline}
              fontSize={fontSize - 1}
              className="catalogue-pdf-text is-token"
              fontWeight={600}
            >
              [{categoryLabel[span.category]}]
            </text>
          )
        }
        return (
          <rect
            key={block.id}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="1"
            fill="var(--obiter-paper-ink)"
          />
        )
      })}
    </svg>
  )
}

function PreviewPage({
  pageIndex,
  decisions,
  outputMode,
}: {
  pageIndex: number
  decisions: Decisions
  outputMode: 'redacted' | 'pseudonymised'
}) {
  return (
    <div className="catalogue-pdf-preview-page">
      <PdfPageSvg
        pageIndex={pageIndex}
        variant="final"
        decisions={decisions}
        outputMode={outputMode}
      />
    </div>
  )
}

export function DocumentsRedactionCatalogue() {
  const { toast } = useToast()
  const areaCounter = useRef(1)
  const [scenario, setScenario] = useState<Scenario>('review')
  const [spans, setSpans] = useState<RedactionSpan[]>([...harrietSpans])
  const [decisions, setDecisions] = useState<Decisions>({
    ...harrietDecisions,
  })
  const [areas, setAreas] = useState<CoveredArea[]>([...harrietAreas])
  const [selectedId, setSelectedId] = useState<string | null>('span-name')
  const [selectedKind, setSelectedKind] = useState<'span' | 'area' | null>(
    'span',
  )
  const [finalised, setFinalised] = useState(false)
  const [finalisedStale, setFinalisedStale] = useState(false)
  const [limitedAcknowledged, setLimitedAcknowledged] = useState(false)
  const [outputMode, setOutputMode] = useState<'redacted' | 'pseudonymised'>(
    'redacted',
  )
  const [exported, setExported] = useState(false)
  const [savedVersion, setSavedVersion] = useState<number | null>(null)
  const [savingMatter, setSavingMatter] = useState(false)
  const [scheduleExporting, setScheduleExporting] = useState<
    'pdf' | 'docx' | 'json' | null
  >(null)
  const [notice, setNotice] = useState<WorkspaceNotice | null>(null)
  const [history, setHistory] = useState<Snapshot[]>([])
  const [future, setFuture] = useState<Snapshot[]>([])
  const [runs, setRuns] = useState<RunSummary[]>([...demoRuns])
  const [runVersionId, setRunVersionId] = useState('run-1')
  const [modelId, setModelId] = useState('litura-17m')
  const [runBusy, setRunBusy] = useState(false)
  const [embedModuleEnabled, setEmbedModuleEnabled] = useState(true)
  const [deskExternalText, setDeskExternalText] = useState(false)
  const [demoFinalSavedVersion, setDemoFinalSavedVersion] = useState<
    number | null
  >(null)
  const [demoFinalSaving, setDemoFinalSaving] = useState(false)
  const [demoFinalSchedule, setDemoFinalSchedule] = useState<
    'pdf' | 'docx' | 'json' | null
  >(null)
  const [commentResolved, setCommentResolved] = useState<
    Record<string, boolean>
  >({})

  const counts = decisionCounts(spans, decisions)
  const finished = finishedDecisions()
  const finishedCounts = decisionCounts(harrietSpans, finished)
  const pushHistory = () => {
    setHistory((current) => [
      ...current.slice(-29),
      { decisions, areas, spans },
    ])
    setFuture([])
  }

  const markExportedStale = () => {
    if (exported) {
      setExported(false)
      setSavedVersion(null)
    }
    if (finalised) setFinalisedStale(true)
  }

  const decide = (
    spanId: string,
    decision: SpanDecision,
    applyToSameText = false,
  ) => {
    const target = spans.find((span) => span.id === spanId)
    if (!target) return
    const previous = decisions[spanId]?.decision
    if (!applyToSameText && previous === decision) return
    pushHistory()
    const record = {
      decision,
      decidedBy: 'Alex Morgan',
      decidedAt: '2026-12-21T14:40:00Z',
    }
    const next = { ...decisions }
    if (applyToSameText) {
      for (const match of sameTextOccurrences(spans, target.text)) {
        next[match.id] = record
      }
    } else {
      next[spanId] = record
    }
    setDecisions(next)
    markExportedStale()
    setNotice(null)
  }

  const handleConfirm = (spanId: string) => {
    const span = spans.find((item) => item.id === spanId)
    if (!span) return
    decide(spanId, confirmationDecision(span))
  }

  const handleKeep = (spanId: string) => {
    const span = spans.find((item) => item.id === spanId)
    if (!span) return
    decide(spanId, keepDecision(span))
  }

  const handleApplyAll = (spanId: string, decision: SpanDecision) => {
    decide(spanId, decision, true)
  }

  const handleRemoveSpan = (spanId: string) => {
    pushHistory()
    setSpans((current) => current.filter((span) => span.id !== spanId))
    markExportedStale()
  }

  const handleAddArea = (pageIndex: number, rect: CoveredArea['rect']) => {
    pushHistory()
    areaCounter.current += 1
    const id = `area-demo-${String(areaCounter.current)}`
    setAreas((current) => [...current, { id, pageIndex, rect }])
    setSelectedId(id)
    setSelectedKind('area')
    markExportedStale()
  }

  const handleUpdateArea = (areaId: string, rect: CoveredArea['rect']) => {
    pushHistory()
    setAreas((current) =>
      current.map((area) => (area.id === areaId ? { ...area, rect } : area)),
    )
    markExportedStale()
  }

  const handleRemoveArea = (areaId: string) => {
    pushHistory()
    setAreas((current) => current.filter((area) => area.id !== areaId))
    if (selectedId === areaId) {
      setSelectedId(null)
      setSelectedKind(null)
    }
    markExportedStale()
  }

  const handleUndo = () => {
    const entry = history[history.length - 1]
    if (!entry) return
    setHistory((current) => current.slice(0, -1))
    setFuture((current) => [{ decisions, areas, spans }, ...current])
    setDecisions(entry.decisions)
    setAreas(entry.areas)
    setSpans(entry.spans)
    markExportedStale()
    if (
      selectedId &&
      !entry.spans.some((span) => span.id === selectedId) &&
      !entry.areas.some((area) => area.id === selectedId)
    ) {
      setSelectedId(null)
      setSelectedKind(null)
    }
  }

  const handleRedo = () => {
    const entry = future[0]
    if (!entry) return
    setFuture((current) => current.slice(1))
    setHistory((current) => [...current, { decisions, areas, spans }])
    setDecisions(entry.decisions)
    setAreas(entry.areas)
    setSpans(entry.spans)
    markExportedStale()
  }

  const handleFinalize = (input: FinalizeInput) => {
    setFinalised(true)
    setFinalisedStale(false)
    setOutputMode(input.outputMode)
    setExported(false)
    setSavedVersion(null)
    setNotice({
      tone: 'success',
      message: 'Review finalised. Export the redacted copy when you are ready.',
    })
    toast({
      title: 'Review finalised',
      description:
        input.outputMode === 'redacted'
          ? 'The disclosure copy can now be exported.'
          : 'The pseudonymised copy can now be exported.',
      tone: 'success',
    })
  }

  const handleExport = () => {
    if (!finalised || finalisedStale) return
    setExported(true)
    setSavedVersion(null)
    toast({
      title: 'Redacted copy created',
      description:
        'The disclosure copy is separate from the original and the schedule.',
      tone: 'success',
    })
  }

  const handleSaveToMatter = async (_matterId: string) => {
    setSavingMatter(true)
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 220))
    setSavingMatter(false)
    setSavedVersion(1)
    toast({
      title: 'Saved to matter',
      description: 'Saved as version 1 of a new document in the matter.',
      tone: 'success',
    })
  }

  const handleExportSchedule = (
    format: 'pdf' | 'docx' | 'json',
    setter: (value: 'pdf' | 'docx' | 'json' | null) => void,
  ) => {
    setter(format)
    setTimeout(() => {
      setter(null)
      toast({
        title: 'Schedule exported',
        description:
          format === 'json'
            ? 'Shareable JSON contains counts and hashes only.'
            : `Redaction schedule exported as ${format.toUpperCase()}.`,
        tone: 'success',
      })
    }, 220)
  }

  const exportedWorkspaceProps: FinalizedOutputProps | null = exported
    ? {
        filename: harrietDocument.name,
        outputFilename:
          outputMode === 'pseudonymised'
            ? 'foxglove-delivery-note-pseudonymised.docx'
            : 'foxglove-delivery-note-redacted.pdf',
        outputMimeType:
          outputMode === 'pseudonymised' ? DOCX_MIME : 'application/pdf',
        securePdf: true,
        outputMode,
        counts: {
          accepted: counts.accepted,
          rejected: counts.rejected,
          pseudonymised: counts.pseudonymised,
          pending: counts.pending,
        },
        totalItems: spans.length,
        reviewedItems: spans.length - counts.pending,
        lastUpdated: '2026-12-21T14:42:00Z',
        matterName: 'Foxglove Logistics Ltd — Supplier claim',
        sizeBytes: 412_000,
        pageCount: 2,
        previewStatus: { kind: 'ready', pageCount: 2 },
        outputText: null,
        savedVersion,
        matters: demoMatters,
        onSaveToMatter: handleSaveToMatter,
        savingToMatter: savingMatter,
        saveError: null,
        onOpenDocument: () =>
          toast({
            title: 'Open document',
            description:
              'Synthetic matter document opened in this demonstration.',
            tone: 'info',
          }),
        onDownload: () =>
          toast({
            title: 'Download prepared',
            description:
              outputMode === 'pseudonymised'
                ? 'Synthetic pseudonymised Word copy is ready.'
                : 'Synthetic redacted PDF is ready.',
            tone: 'success',
          }),
        onShare: async () =>
          'Sharing is not available in this demonstration. Download the copy to share it manually.',
        onPrint: () =>
          toast({
            title: 'Print PDF',
            description:
              'Only the finalised disclosure copy is printed; review text is never printed.',
            tone: 'info',
          }),
        onExportSchedule: (format) =>
          handleExportSchedule(format, setScheduleExporting),
        scheduleExporting,
        scheduleError: null,
        renderPreviewPage: (pageIndex) => (
          <PreviewPage
            pageIndex={pageIndex}
            decisions={decisions}
            outputMode={outputMode}
          />
        ),
        headingLevel: 3,
      }
    : null

  const staticFinalizedProps: FinalizedOutputProps = {
    filename: harrietDocument.name,
    outputFilename: 'foxglove-delivery-note-redacted.pdf',
    outputMimeType: 'application/pdf',
    securePdf: true,
    outputMode: 'redacted',
    counts: {
      accepted: finishedCounts.accepted,
      rejected: finishedCounts.rejected,
      pseudonymised: finishedCounts.pseudonymised,
      pending: finishedCounts.pending,
    },
    totalItems: harrietSpans.length,
    reviewedItems: harrietSpans.length,
    lastUpdated: '2026-12-21T14:42:00Z',
    matterName: 'Foxglove Logistics Ltd — Supplier claim',
    sizeBytes: 412_000,
    pageCount: 2,
    previewStatus: { kind: 'ready', pageCount: 2 },
    savedVersion: demoFinalSavedVersion,
    matters: demoMatters,
    savingToMatter: demoFinalSaving,
    onSaveToMatter: async () => {
      setDemoFinalSaving(true)
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 180))
      setDemoFinalSaving(false)
      setDemoFinalSavedVersion(1)
      toast({
        title: 'Saved to matter',
        description: 'Saved as version 1 of a new document in the matter.',
        tone: 'success',
      })
    },
    onOpenDocument: () =>
      toast({
        title: 'Open document',
        description: 'Synthetic matter document opened in this demonstration.',
        tone: 'info',
      }),
    onDownload: () =>
      toast({
        title: 'Download prepared',
        description: 'Synthetic redacted PDF is ready to download.',
        tone: 'success',
      }),
    onShare: async () =>
      'Sharing is not available in this demonstration. Download the copy to share it manually.',
    onPrint: () =>
      toast({
        title: 'Print PDF',
        description:
          'Only the finalised disclosure copy is printed; review text is never printed.',
        tone: 'info',
      }),
    onExportSchedule: (format) =>
      handleExportSchedule(format, setDemoFinalSchedule),
    scheduleExporting: demoFinalSchedule,
    renderPreviewPage: (pageIndex) => (
      <PreviewPage
        pageIndex={pageIndex}
        decisions={finished}
        outputMode="redacted"
      />
    ),
    headingLevel: 3,
  }

  const handleOpenRun = (runId: string) => {
    setRunVersionId(runId)
    const run = runs.find((item) => item.id === runId)
    if (run?.status === 'finalized') setScenario('finalised')
    else setScenario('review')
    toast({
      title: 'Run opened',
      description: run
        ? `${run.sourceFilename} · ${run.reviewedCount} of ${run.totalSpans} decided`
        : 'Redaction run opened in this demonstration.',
      tone: 'info',
    })
  }

  const handleDeleteRun = async (runId: string) => {
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 120))
    setRuns((current) => current.filter((run) => run.id !== runId))
    toast({ title: 'Redaction run deleted', tone: 'success' })
  }

  const handlePasteRun = (filename: string, _text: string, _model: string) => {
    setRunBusy(true)
    const id = `run-${String(runs.length + 1)}`
    setRuns((current) => [
      {
        id,
        sourceFilename: filename,
        sourceMimeType: 'text/plain',
        matterName: null,
        status: 'ready_for_review',
        reviewedCount: 0,
        totalSpans: 0,
        createdAt: '2026-12-21T14:50:00Z',
        documentVersion: 1,
      },
      ...current,
    ])
    setRunVersionId(id)
    setRunBusy(false)
    toast({
      title: 'Run created',
      description: `${filename} is ready for review in this demonstration.`,
      tone: 'success',
    })
  }

  return (
    <div className="catalogue-rd-scenario">
      <div className="catalogue-rd-scenario-bar">
        <SegmentedControl
          label="Documents and redaction state"
          size="sm"
          options={scenarioOptions}
          value={scenario}
          onValueChange={(next) => setScenario(next)}
          className="catalogue-rd-scenario-tabs"
        />
        <p className="catalogue-small">
          Synthetic document only: Harriet Example, Foxglove Logistics Ltd and
          example contact details.
        </p>
      </div>

      {scenario === 'review' ? (
        <div className="catalogue-rd-frame">
          <RedactionWorkspace
            document={harrietDocument}
            spans={spans}
            areas={areas}
            decisions={decisions}
            detection={harrietDetection}
            finalised={finalised}
            finalisedStale={finalisedStale}
            limitedAcknowledged={limitedAcknowledged}
            onLimitedAcknowledgedChange={setLimitedAcknowledged}
            audit={exported ? demoAudit : null}
            exportedOutput={exportedWorkspaceProps}
            selectedId={selectedId}
            selectedKind={selectedKind}
            onSelect={(id, kind) => {
              setSelectedId(id)
              setSelectedKind(kind)
            }}
            onConfirm={handleConfirm}
            onKeep={handleKeep}
            onRemoveSpan={handleRemoveSpan}
            onRemoveArea={handleRemoveArea}
            onApplyAll={handleApplyAll}
            onAddArea={handleAddArea}
            onUpdateArea={handleUpdateArea}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={history.length > 0}
            canRedo={future.length > 0}
            onStartDetection={() =>
              toast({
                title: 'Detection started',
                description: 'Synthetic detection is already complete here.',
                tone: 'info',
              })
            }
            onFinalize={handleFinalize}
            onExport={handleExport}
            onDownloadAudit={() => {
              const blob = new Blob([JSON.stringify(demoAudit, null, 2)], {
                type: 'application/json',
              })
              const url = URL.createObjectURL(blob)
              const link = document.createElement('a')
              link.href = url
              link.download = 'synthetic-redaction-audit.json'
              document.body.appendChild(link)
              link.click()
              link.remove()
              URL.revokeObjectURL(url)
              toast({
                title: 'Audit JSON downloaded',
                description: 'Counts and hashes only. No document text.',
                tone: 'success',
              })
            }}
            onOpenAnother={() =>
              toast({
                title: 'Open another file',
                description: 'File picker belongs to the host application.',
                tone: 'info',
              })
            }
            notice={notice}
            onDismissNotice={() => setNotice(null)}
            titleAs="p"
            reviewListInitiallyOpen
            renderPdfPage={(pageIndex) => (
              <PdfPageSvg pageIndex={pageIndex} variant="original" />
            )}
          />
        </div>
      ) : null}

      {scenario === 'runs' ? (
        <div className="catalogue-rd-runs">
          <div className="catalogue-panel">
            <div className="catalogue-rd-run-bar">
              <RunVersionSwitcher
                runs={runs}
                value={runVersionId}
                onChange={setRunVersionId}
              />
              <div className="catalogue-rd-run-status">
                <ListChecks size={15} aria-hidden="true" />
                <span>
                  Run and version switcher keeps the chosen run and document
                  version explicit.
                </span>
              </div>
            </div>
            <RedactionRunsView
              runs={runs}
              runsLoading={false}
              onRetryRuns={() =>
                toast({ title: 'Runs refreshed', tone: 'info' })
              }
              modelId={modelId}
              onModelChange={setModelId}
              runtime="webgpu"
              onUpload={() =>
                toast({
                  title: 'Choose a document',
                  description: 'File upload belongs to the host application.',
                  tone: 'info',
                })
              }
              onPaste={handlePasteRun}
              uploading={runBusy}
              creating={runBusy}
              onOpenRun={handleOpenRun}
              canManage
              onDeleteRun={handleDeleteRun}
            />
          </div>
          <div className="catalogue-rd-panel-grid">
            <div className="catalogue-panel">
              <h3>Compact runs region</h3>
              <RedactionRunsRegion
                title="Runs for this document"
                runs={runs.slice(0, 3)}
                onOpenRun={handleOpenRun}
                canManage
                onDeleteRun={handleDeleteRun}
              />
            </div>
            <div className="catalogue-panel">
              <h3>Model detection choice</h3>
              <RedactionModelPicker
                value={modelId}
                onChange={setModelId}
                runtime="webgpu"
              />
              <DetectionModeWarning detectionMode="heuristics+supplement" />
              <DetectionRetryWarning
                detectionMode="heuristics+supplement"
                onRedetect={() =>
                  toast({
                    title: 'Model detection restarted',
                    description:
                      'A new run is created from the stored source text.',
                    tone: 'info',
                  })
                }
              />
              <DetectionFailure
                filename="foxglove-terms.docx"
                onRetry={() =>
                  toast({
                    title: 'Retry detection',
                    description: 'Synthetic retry started.',
                    tone: 'info',
                  })
                }
                onTryAnotherFile={() =>
                  toast({
                    title: 'Choose another file',
                    description: 'File upload belongs to the host application.',
                    tone: 'info',
                  })
                }
                onBack={() => toast({ title: 'Back to Redact', tone: 'info' })}
              />
            </div>
          </div>
        </div>
      ) : null}

      {scenario === 'finalised' ? (
        <div className="catalogue-rd-stack">
          <div className="catalogue-rd-guard-note">
            <Lock size={14} aria-hidden="true" />
            <span>
              <strong>Review-screen print guard:</strong> printing is blocked
              while original text is on screen. Only the finalised disclosure
              copy below can be printed, downloaded or shared.
            </span>
          </div>
          <div className="catalogue-rd-finalized-frame">
            <FinalizedOutput {...staticFinalizedProps} />
          </div>
        </div>
      ) : null}

      {scenario === 'desk' ? (
        <div className="catalogue-rd-stack">
          <div className="catalogue-rd-desk-frame">
            <DocxDesk
              title="Foxglove delivery note"
              fileName="foxglove-delivery-note.docx"
              versionLabel="Version 2 of 3"
              meta="Foxglove Logistics Ltd — Supplier claim"
              presence={
                <PresenceAvatars
                  people={[
                    { id: 'am', name: 'Alex Morgan', initials: 'AM', tone: 1 },
                    { id: 'ps', name: 'Priya Shah', initials: 'PS', tone: 2 },
                    { id: 'js', name: 'Jonah Sample', initials: 'JS', tone: 3 },
                  ]}
                />
              }
              toolbar={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setDeskExternalText((value) => !value)}
                >
                  {deskExternalText ? 'Back to desk' : 'Show loading state'}
                </Button>
              }
              banner={
                <DocumentSaveBanners
                  banners={[
                    {
                      id: 'saved-note',
                      tone: 'info',
                      title: 'Redacted copy attached',
                      message:
                        'A redacted copy has been returned to this document as version 3. The original stays unchanged.',
                    },
                  ]}
                />
              }
              status={deskExternalText ? 'loading' : 'ready'}
              loadingLabel="Loading Word pages and highlights…"
              pages={[
                {
                  id: 'page-1',
                  label: 'Page 1 of 2 · Delivery note',
                  children: (
                    <>
                      <p className="ob-document-sheet__mark">
                        Foxglove Logistics Ltd · Synthetic example · Supplier
                        claim
                      </p>
                      <h1>Delivery note</h1>
                      <p className="ob-document-sheet__intro">
                        Delivery reference FX-2048 · 3 February 2026
                      </p>
                      <h2>Customer and contact details</h2>
                      <p>
                        Customer: Harriet Example. Email:
                        harriet.example@foxglove.example. Telephone: 07700 900
                        482. Address: 1 Example Row, Exampleton ZZ1 1ZZ.
                      </p>
                      <h2>Delivery</h2>
                      <p>
                        Pallet 4 was held back for a quality check and released
                        the following morning. Any shortage or damage must be
                        reported within 48 hours of delivery.
                      </p>
                      <DocumentPageNumber page={1} total={2} />
                    </>
                  ),
                },
                {
                  id: 'page-2',
                  label: 'Page 2 of 2 · Delivery schedule',
                  children: (
                    <>
                      <p className="ob-document-sheet__mark">
                        Foxglove Logistics Ltd · Synthetic example
                      </p>
                      <h1>Delivery schedule</h1>
                      <p>
                        All quantities agree with the purchase order and the
                        delivery schedule attached to this note. The driver
                        confirmed the delivery window with the site supervisor.
                      </p>
                      <h2>Statement of truth</h2>
                      <p>
                        I confirm that this synthetic delivery note is used only
                        to demonstrate the document desk and review states.
                      </p>
                      <div className="catalogue-signature">
                        <p>Signed: H. Example</p>
                        <p>Role: Site supervisor</p>
                      </div>
                      <DocumentPageNumber page={2} total={2} />
                    </>
                  ),
                },
              ]}
            />
          </div>

          <div className="catalogue-rd-state-grid" aria-label="PDF desk states">
            <div className="catalogue-rd-state-frame">
              <DocumentDesk
                title="foxglove-delivery-note.pdf"
                documentLabel="PDF desk loading state"
                fileName="2 pages · 412 KB"
                kind="pdf"
                status="loading"
                loadingLabel="Reading the document…"
                titleAs="p"
              />
            </div>
            <div className="catalogue-rd-state-frame">
              <DocumentDesk
                title="foxglove-delivery-note.pdf"
                documentLabel="PDF desk error state"
                fileName="2 pages · 412 KB"
                kind="pdf"
                status="error"
                error="The document could not be loaded. Check your connection and try again."
                titleAs="p"
              />
            </div>
            <div className="catalogue-rd-state-frame">
              <DocumentDesk
                title="scanned-delivery-note.pdf"
                documentLabel="PDF desk unsupported state"
                fileName="Scanned PDF · no text layer"
                kind="pdf"
                status="unsupported"
                titleAs="p"
              />
            </div>
          </div>

          <div className="catalogue-rd-panel-grid">
            <DocumentInfoPanel
              headingLevel={3}
              file={{
                name: 'foxglove-delivery-note.docx',
                kind: 'Word document (.docx)',
                version: 'Version 2 of 3',
                pages: 2,
                sizeBytes: 148_000,
                updated: '21 Dec 2026, 10:02',
                author: 'Alex Morgan',
                status: 'In review',
                sha256:
                  '9f2c4d7a1b8e3f60c5a9d2e7b4f1c8a6d3e0b7f4c1a8d5e2b9f6c3a0d7e4b1c8',
              }}
            />
            <DocumentHistoryTab
              headingLevel={3}
              versions={demoVersions}
              onRestore={(versionId) =>
                toast({
                  title: 'Restore version',
                  description: `Synthetic restore requested for ${versionId}.`,
                  tone: 'info',
                })
              }
            />
            <LegalChecksPanel
              headingLevel={3}
              checks={demoChecks}
              running={false}
              onRunCheck={() =>
                toast({
                  title: 'Checks started',
                  description: 'Synthetic legal checks are up to date.',
                  tone: 'info',
                })
              }
            />
            <DocumentAuthoritiesPanel
              headingLevel={3}
              authorities={demoAuthorities}
              onOpen={() =>
                toast({
                  title: 'Open authority',
                  description: 'Authority panel opens in the research module.',
                  tone: 'info',
                })
              }
            />
            <DocumentCompareDifferences
              headingLevel={3}
              differences={demoDifferences}
              onSelect={() =>
                toast({
                  title: 'Difference selected',
                  description: 'Highlighted in the comparison view.',
                  tone: 'info',
                })
              }
            />
            <DocumentCompareRedline
              headingLevel={3}
              segments={demoRedlineSegments}
            />
            <div className="catalogue-panel catalogue-rd-comments">
              <h3>Comments and imported comments</h3>
              <CommentCard
                author={demoComments[0]?.author ?? 'Priya Shah'}
                initials={demoComments[0]?.initials}
                time={demoComments[0]?.time ?? ''}
                anchor={demoComments[0]?.anchor}
                body={demoComments[0]?.body}
                resolved={
                  commentResolved['comment-1'] ??
                  Boolean(demoComments[0]?.resolved)
                }
                active
                replies={demoComments[0]?.replies}
                onResolve={() => {
                  setCommentResolved((current) => ({
                    ...current,
                    'comment-1': !(
                      current['comment-1'] ?? Boolean(demoComments[0]?.resolved)
                    ),
                  }))
                  toast({ title: 'Comment updated', tone: 'success' })
                }}
                onReply={() =>
                  toast({
                    title: 'Reply',
                    description: 'Replies are added in the host application.',
                    tone: 'info',
                  })
                }
              />
              <ImportedCommentCard
                author={demoComments[1]?.author ?? 'Alex Morgan'}
                initials={demoComments[1]?.initials}
                time={demoComments[1]?.time ?? ''}
                anchor={demoComments[1]?.anchor}
                body={demoComments[1]?.body}
                resolved={Boolean(demoComments[1]?.resolved)}
              />
            </div>
            <div className="catalogue-panel catalogue-rd-text-pages">
              <h3>Text pages with span states</h3>
              <div className="catalogue-rd-text-frame">
                <TextDocumentPages
                  text={demoText}
                  spans={harrietSpans}
                  decisions={decisions}
                  mode="original"
                  pageRanges={textPageRanges(demoText, 2)}
                  selectedId={selectedId}
                  onSelect={(id) => {
                    setSelectedId(id)
                    setSelectedKind('span')
                  }}
                />
              </div>
              <p className="catalogue-help">
                Inline marks use border pattern as well as colour: dashed for
                needs review, solid for redacted, dotted for kept and double for
                pseudonymised. Enter or Space selects a mark.
              </p>
            </div>
            <div className="catalogue-panel catalogue-rd-pdf-overlay-panel">
              <h3>PDF page overlay and canvas marks</h3>
              <div className="catalogue-rd-pdf-frame">
                <PdfViewerShell
                  pages={[demoPdfPages[0]!]}
                  scale={0.44}
                  view="original"
                  spans={harrietSpans}
                  decisions={decisions}
                  areas={areas}
                  selectedId={selectedId}
                  onSelect={(id, kind) => {
                    setSelectedId(id)
                    setSelectedKind(kind)
                  }}
                  renderPage={(pageIndex) => (
                    <PdfPageSvg pageIndex={pageIndex} variant="original" />
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {scenario === 'states' ? (
        <div className="catalogue-rd-stack">
          <div className="catalogue-rd-panel-grid">
            <div className="catalogue-panel">
              <h3>Redact landing · web</h3>
              <div className="catalogue-rd-landing-frame">
                <RedactLanding
                  variant="web"
                  state="empty"
                  onFileSelected={(file) =>
                    toast({
                      title: 'File chosen',
                      description: file.name,
                      tone: 'info',
                    })
                  }
                />
              </div>
            </div>
            <div className="catalogue-panel">
              <h3>Redact landing · desktop error</h3>
              <div className="catalogue-rd-landing-frame">
                <RedactLanding
                  variant="desktop"
                  state="error"
                  fileName="scanned-delivery-note.pdf"
                  errorMessage="Scanned PDFs without a text layer are not supported yet. Convert the file to a PDF with selectable text, then try again."
                  onOpenFile={() =>
                    toast({
                      title: 'Choose another file',
                      description: 'File dialog belongs to the desktop app.',
                      tone: 'info',
                    })
                  }
                  onBack={() => toast({ title: 'Back to start', tone: 'info' })}
                />
              </div>
            </div>
            <div className="catalogue-panel">
              <h3>Embedded Redact in a host</h3>
              <div className="catalogue-rd-embed-frame">
                <RedactEmbed
                  phase="ready"
                  organisationName="Foxglove Logistics Ltd"
                  documents={demoEmbedDocuments}
                  onOpenDocument={() =>
                    toast({
                      title: 'Open for redaction',
                      description: 'Synthetic document opened in Redact.',
                      tone: 'info',
                    })
                  }
                  onDownloadDerivative={() =>
                    toast({
                      title: 'Download redacted copy',
                      description: 'Synthetic redacted copy downloaded.',
                      tone: 'success',
                    })
                  }
                />
              </div>
            </div>
            <div className="catalogue-panel catalogue-rd-stack">
              <h3>Module admin and states</h3>
              <RedactModuleAdmin
                organisationName="Foxglove Logistics Ltd"
                moduleEnabled={embedModuleEnabled}
                saving={false}
                onToggle={(enabled) => {
                  setEmbedModuleEnabled(enabled)
                  toast({
                    title: enabled ? 'Redact enabled' : 'Redact disabled',
                    description:
                      'Enabling Redact does not grant access to new documents.',
                    tone: 'info',
                  })
                }}
                onRefresh={() =>
                  toast({ title: 'Access refreshed', tone: 'info' })
                }
              />
              <div className="catalogue-rd-state-list">
                <div className="catalogue-rd-detection-note">
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>
                    <strong>Detection is a review aid.</strong> It finds
                    candidates, not every sensitive item.
                  </span>
                </div>
                <DetectionModeWarning detectionMode="heuristics+supplement" />
                <DetectionFailure
                  filename="foxglove-terms.docx"
                  onRetry={() =>
                    toast({
                      title: 'Retry detection',
                      description: 'Synthetic retry started.',
                      tone: 'info',
                    })
                  }
                  onBack={() =>
                    toast({ title: 'Back to Redact', tone: 'info' })
                  }
                />
              </div>
            </div>
          </div>
          <div className="catalogue-rd-panel-grid">
            <div className="catalogue-panel">
              <h3>Embed module disabled</h3>
              <div className="catalogue-rd-embed-frame catalogue-rd-embed-frame--short">
                <RedactEmbed
                  phase="ready"
                  organisationName="Foxglove Logistics Ltd"
                  moduleEnabled={false}
                  documents={demoEmbedDocuments}
                />
              </div>
            </div>
            <div className="catalogue-panel">
              <h3>Embed loading and error states</h3>
              <div className="catalogue-rd-embed-frame catalogue-rd-embed-frame--short">
                <RedactEmbed phase="loading" />
                <RedactEmbed
                  phase="error"
                  error="Your access could not be verified with the host."
                  onRetry={() => toast({ title: 'Try again', tone: 'info' })}
                />
              </div>
            </div>
          </div>
          <div className="catalogue-panel">
            <h3>Detection and evidence states</h3>
            <div className="catalogue-rd-state-list">
              <DetectionFailure
                filename="scanned-delivery-note.pdf"
                onRetry={() =>
                  toast({
                    title: 'Retry detection',
                    description: 'Synthetic retry started.',
                    tone: 'info',
                  })
                }
                onTryAnotherFile={() =>
                  toast({
                    title: 'Choose another file',
                    description: 'File upload belongs to the host application.',
                    tone: 'info',
                  })
                }
                onBack={() => toast({ title: 'Back to Redact', tone: 'info' })}
              />
              <DetectionRetryWarning
                detectionMode="unknown"
                replacementAvailable
                finalized
                onOpenReplacement={() =>
                  toast({
                    title: 'Open replacement run',
                    description: 'Synthetic model-detected run opened.',
                    tone: 'info',
                  })
                }
              />
              <div className="catalogue-rd-detection-note">
                <Warning size={15} aria-hidden="true" />
                <span>
                  <strong>Finalised copy safety:</strong> the disclosure copy
                  and the redaction schedule stay as separate files, for
                  different audiences. The original and audit trail stay
                  unchanged.
                </span>
              </div>
              <div className="catalogue-rd-detection-note">
                <FileText size={15} aria-hidden="true" />
                <span>
                  <strong>RedactedMark</strong> replaces removed text in an
                  exported copy without showing the original words:{' '}
                  <RedactedMark label="Redacted example" />
                </span>
              </div>
              <div className="catalogue-rd-detection-note">
                <CheckCircle size={15} aria-hidden="true" />
                <span>
                  <strong>Printing:</strong> review screens are guarded in
                  print; only finalised disclosure copies are printed.
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
