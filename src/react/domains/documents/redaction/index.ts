export type {
  CoveredArea,
  DecisionRecord,
  Decisions,
  DetectionInfo,
  DetectionMode,
  DetectionStatus,
  ExportSummary,
  FinalizeInput,
  NormalizedRect,
  PdfPageGeometry,
  RedactionDocumentModel,
  RedactionModelOption,
  RedactionSpan,
  RunSummary,
  SpanCategory,
  SpanConfidence,
  SpanDecision,
  SpanDecisionState,
  SpanRect,
  SpanSource,
  TextPageRange,
} from './types'
export {
  CONFIDENCE_CAVEAT,
  DETECTION_COVERAGE_CAVEAT,
  categoryLabel,
  confidenceExplanation,
  confidenceLabel,
  confirmationDecision,
  decisionCounts,
  decisionDescription,
  decisionLabel,
  decisionRecord,
  decisionStateLabel,
  decisionStateTone,
  detectionFailureMessage,
  detectionSummary,
  excerpt,
  formatBytes,
  formatDate,
  formatDateTime,
  isProposedForKeep,
  isProposedForRedaction,
  keepDecision,
  mixedTextGroups,
  pageLabel,
  sameTextOccurrences,
  sourceLabel,
  spanDecision,
  spanDecisionState,
  spanRects,
  zeroSpanBody,
  type MixedTextGroup,
} from './span-copy'
export { useDecisionShortcuts } from './decision-shortcuts'
export { ContextualBar, type ContextualBarProps } from './contextual-bar'
export { DecisionBar, type DecisionBarProps } from './decision-bar'
export { DetailsDrawer, type DetailsDrawerProps } from './details-drawer'
export {
  DetectionBanner,
  DetectionFailure,
  DetectionModeWarning,
  DetectionRetryWarning,
  type DetectionBannerProps,
  type LimitedDetectionMode,
} from './detection'
export {
  ExportedDocumentView,
  RedactionDocumentViewer,
  type ExportedDocumentViewProps,
  type RedactionDocumentViewerProps,
  type ReviewViewMode,
} from './document-viewer'
export {
  PdfDocumentPreview,
  PdfPageCanvas,
  PdfPageOverlays,
  PdfViewerShell,
  type PdfDocumentPreviewProps,
  type PdfPageCanvasProps,
  type PdfPageOverlaysProps,
  type PdfPreviewStatus,
  type PdfViewerShellProps,
  type SpanBox,
} from './pdf-preview'
export {
  TextDocumentPages,
  textMarkSegments,
  textOffsetInDocument,
  textPageRanges,
  type TextDocumentPagesProps,
  type TextMarkSegment,
} from './text-pages'
export {
  RedactionModelPicker,
  DEFAULT_REDACTION_MODELS,
  type ModelRuntime,
  type RedactionModelPickerProps,
  type RedactionModelRuntime,
} from './model-picker'
export {
  RedactionRunsRegion,
  RedactionRunsView,
  type RedactionRunsRegionProps,
  type RedactionRunsViewProps,
} from './runs'
export { RunRow, runStatusCopy, type RunRowProps } from './run-row'
export {
  RunVersionSwitcher,
  type RunVersionSwitcherProps,
} from './run-version-switcher'
export {
  ReviewPanel,
  type ReviewPanelProps,
  type SpanFilter,
} from './review-panel'
export {
  CategoryLegend,
  ReviewSummaryRow,
  type CategoryLegendProps,
  type ReviewSummaryRowProps,
} from './review-summary-row'
export { FinalizeDialog, type FinalizeDialogProps } from './finalize-dialog'
export {
  FinalizedOutput,
  describeFinalisedOutput,
  type FinalizedOutputProps,
} from './finalized-output'
export { ShareOutput, type ShareOutputProps } from './share-output'
export {
  SaveToMatterDialog,
  SaveToMatterWarning,
  type MatterOption,
  type SaveToMatterDialogProps,
} from './save-to-matter-dialog'
export { RedactLanding, type RedactLandingProps } from './landing'
export {
  RedactEmbed,
  RedactModuleAdmin,
  type EmbedDocumentSummary,
  type RedactEmbedProps,
  type RedactModuleAdminProps,
} from './embed'
export {
  RedactionWorkspace,
  type RedactionWorkspaceProps,
  type WorkspaceNotice,
} from './redaction-workspace'
