# Documents and redaction contracts

Group 8 provides the document-first redaction workspace, redaction workflow
controls, PDF/Word document desk shells and supporting document UI as
framework-free CSS (`src/foundation/styles/redaction.css`,
`src/foundation/styles/documents.css`) and presentation-only React components
(`@obiter/ui/documents`).

## Layout decisions

- The standalone document-first layout (`rd-*` classes, details drawer,
  contextual bar, PDF/text pages, page overlays and landing/embed states) is
  the **canonical base** for the workspace layout and CSS.
- Extra workflow controls are merged on top: runs and versions, model picker
  integration, decision bar with pseudonymise/override options, review panel,
  finalise dialog, finalised disclosure output, save-to-matter, share and
  shareable schedule exports.
- Every extracted rule here is plain CSS on `--obiter-*` tokens with no
  Tailwind utility dependency.
- `AnswerActions` (retired) is not ported.

## Theme, CSS and print

- Entry point: import `@obiter/ui/styles.css`, which now includes
  `src/foundation/styles/documents.css` and `redaction.css`.
- `src/foundation/tokens.css` light declarations apply to `:root` and
  `[data-theme='light']`; `[data-theme='dark']` overrides on the document root.
  Paper surfaces (`.rd-page-paper`, `.ob-document-sheet`) set
  `data-theme="light"` so redaction marks and span colours stay readable on
  paper in either interface theme. All new CSS uses `--obiter-*` tokens only
  (verified by the token test).
- Span marks use category tint/ink tokens (`--obiter-span-<category>-bg/-fg`) and
  status tokens. State is never colour-only:
  - needs review / suggested redaction: dashed warning border; suggestion to
    keep: dotted info border;
  - redacted / accepted: solid border and solid redaction bar;
  - kept visible / rejected: dotted subtle border, no fill;
  - pseudonymised: double info border (and a `[Category]` token in preview);
  - selected: `--obiter-ring` outline;
  - covered area: solid paper-ink outline, drag handles and dashed draft.
- Inline text marks (`TextDocumentPages`) use dashed, solid, dotted and double
  bottom borders plus text labels; PDF overlays (`PdfPageOverlays`) use the same
  state attributes.
- Print protection (`@media print` in `redaction.css`):
  - `.rd-shell[data-print-guard='true']` hides everything except
    `.rd-print-guard`, which explains that printing is unavailable while
    original text is on screen.
  - `.rd-shell[data-finalised='true']` hides the review chrome and prints only
    the finalised `[data-print-copy]` output, preserving page breaks and hiding
    action buttons, notes and schedule controls.
  - Document desk print rules hide the desk bar, ruler, side panel and banners
    and print the paper pages without shadows.
- Other media: `prefers-reduced-motion` disables transitions/animations and
  indeterminate progress bars; `forced-colors: active` keeps mark borders and
  redacted text visible with system colours; `pointer: coarse` enforces 44px
  touch targets for icon buttons, review rows, model options and page marks.

## Document-first redaction workspace

### `RedactionWorkspace`

Controlled presentation shell matching the standalone `rd-*` layout: top bar,
detection banner, review summary row, viewer with contextual bar and floating
notices, optional persistent review panel, details drawer and finalised output
host.

- Required props: `document` (`RedactionDocumentModel`), `spans`, `decisions`
  (`Record<spanId, DecisionRecord>`), `detection` (`DetectionInfo`), `onConfirm`,
  `onKeep`.
- Document model: `name`, `kind: 'pdf' | 'docx' | 'text'`, `pageCount`, optional
  `byteLength`, `processingNote`, `text`, `pageRanges`, `pages` (PDF geometry in
  points), `sha256`, `warnings`. Pass `renderPdfPage(pageIndex, label)` to paint
  PDF page backgrounds; the shell provides page frames, text selection and
  overlay marks.
- Appearance/state props: `finalised`, `finalisedStale`,
  `limitedAcknowledged`/`onLimitedAcknowledgedChange`, `audit`, `exportedOutput`
  (`FinalizedOutputProps | null`), `titleAs: 'h2' | 'h3' | 'p'` (default `h2`),
  `processingNote`, `canCompareOriginal` (default true), `initialView`,
  `showThemeToggle`, `reviewListInitiallyOpen`, `detailsInitiallyOpen`,
  `className`.
- Callbacks: `onSelect(id, kind)` (controlled selection via `selectedId`/
  `selectedKind`; uncontrolled when omitted), `onRemoveSpan`, `onRemoveArea`,
  `onApplyAll(spanId, decision)`, `onAddArea(pageIndex, rect)`,
  `onUpdateArea(areaId, rect)`, `onUndo`, `onRedo`, `canUndo`, `canRedo`,
  `onStartDetection`, `onCancelDetection`, `onFinalize(input)`, `finalizing`,
  `finalizeError`, `onExport`, `exporting`, `exportingProgress`,
  `onCancelExport`, `onOpenAnother`, `onDownloadAudit`, `notice`,
  `onDismissNotice`.
- Behaviour: local UI state tracks requested view, zoom (fit width or 25–400%),
  area-tool mode, drawer/review-panel visibility and exported-copy view. When
  `exportedOutput` becomes available it switches to the finalised output view;
  `Back to review` returns to the workspace. Compact (`max-width: 900px`)
  defaults Compare to the redacted preview and the review list starts closed.
- Primary action order: idle → Redact; running → Checking…; failed/cancelled
  with no marks → Check again; selected pending item → contextual decisions
  only; unresolved items → Review next unresolved (N); reviewed but not
  finalised/stale → Finalise review (`FinalizeDialog`); export available →
  View exported copy; finalised → Export redacted copy; exporting → Cancel +
  Securing copy.
- Keyboard: `R` redact, `K` keep visible, `N`/`P` next/previous unresolved,
  `A` toggle cover area (PDF + authorised compare only), `Delete`/`Backspace`
  remove selected manual span/area, `Enter` accept suggested decision,
  `Ctrl/⌘+Z` undo, `Shift+Ctrl/⌘+Z` or `Ctrl/⌘+Y` redo, `Esc` stop area tool /
  close drawer / clear selection, `?` open details. Typing targets, open
  dialogs/menus and listboxes are excluded; focus returns to the mark or viewer
  after a decision.
- Print guard: renders an `aria-hidden` `.rd-print-guard` message; see print
  rules above. `data-print-guard="true"` while reviewing; `"false"` and
  `data-finalised="true"` when showing the finalised copy.

### `ContextualBar`, `DecisionBar`, `ReviewPanel`, `ReviewSummaryRow`

- `ContextualBar`: document-edge selected item/area actions. Pending spans show
  Redact (R) and Keep visible (K) with the suggested action primary; decided
  spans show the opposite action; repeated text offers Apply to all N matches;
  manual spans offer Remove mark; areas offer Remove area and Undo. Accessible
  names include state, category, confidence and page.
- `DecisionBar`: full review-screen decision strip for workflows that use the
  review panel layout. Props include `span`, `position`, `total`, `decisions`,
  `currentUserId`, `page`, `pageCount`, `occurrences`, `pending`, `error`,
  navigation callbacks, `onDecide(decision)`, `onApplyToAll(decision)`,
  `enableShortcuts` (default true). Shortcuts: `Enter` accept (Redact), `R`
  reject (Keep visible), `P` pseudonymise; menu offers pseudonymise and
  override redact/keep with descriptions. Announces save errors with
  `role="alert"`.
- `ReviewPanel`: span/item review list with sensitive-text notice, filter
  segments (All, Review, Kept, Redacted), category/source selects and a
  keyboard-navigable `role="listbox"` (`ArrowUp/Down`, `Home/End` move focus and
  select). Items render category, plain-text state with tone, excerpt, page,
  source, confidence, optional "Not shown on the page" warning and the decision
  record. Selected meta/category use the higher-contrast muted token on the
  brand-soft background.
- `ReviewSummaryRow` + `CategoryLegend`: progress bar, decided count, pending
  message (`role="status"`), category legend swatches and state counts. Counts
  are text plus status dot colour.
- `DecisionRecord` helpers: `spanDecisionState`, `decisionCounts`,
  `confirmationDecision`, `keepDecision`, `sameTextOccurrences`,
  `mixedTextGroups`, `decisionRecord`, `detectionSummary`,
  `detectionFailureMessage`, `zeroSpanBody`, `excerpt`, `formatBytes`,
  `formatDate`, `formatDateTime`.

### `DetailsDrawer`

Right-hand drawer (`role="complementary"`, `aria-label="Details and review
list"`) with Review list / Document / Audit tabs. Review list filters by state
and category and renders selectable items; Document shows file, type, pages,
size, processing note, automatic check summary, detector, check time, SHA-256,
document/check notes, privacy statement and the full keyboard shortcut table;
Audit shows content-free export counts, hashes, detection/policy metadata,
category counts and a Download audit JSON button. Close button calls `onClose`;
`Esc` handling is provided by the workspace.

### Text and PDF document surfaces

- `TextDocumentPages`: paginates plain text (`pageRanges` or generated ranges,
  optional `pageCount`), renders paper pages with `data-theme="light"` and
  original/preview/exported modes. In original mode each span is a
  `role="button"` mark with `data-state`, `data-category`, `data-selected`,
  `aria-pressed` and a label containing state, text and category; preview mode
  replaces redacted spans with `[REDACTED]` bars, pseudonymised spans with
  `[Category]` tokens and keeps visible spans as dotted preview text; exported
  mode renders plain text with no interactive marks. Enter/Space selects.
- `PdfViewerShell` / `PdfPageCanvas`: renders A4/provided page geometry at a
  scale; each page is a labelled region with paper background and optional
  `renderPage` background. `PdfViewerShell` groups spans by `rects` (normalised
  0–1 page coordinates) and composes `PdfPageOverlays`.
- `PdfPageOverlays` / `PdfPageCanvas`: original view renders clickable mark
  buttons with normalised styling and labels; preview view renders redaction
  bars (solid; dashed warning outline when pending), kept outlines (dotted) and
  pseudonymised category tokens. `EditableArea` supports pointer drag/resize and
  arrow-key movement (`Shift` = 5%, otherwise 1%), plus labelled corner handles.
  Draw-area mode captures pointer drag as normalised rects.
- `RedactionDocumentViewer`: Compare / Original / Redacted panes with unique
  region labels (`Original document under review`, `Redacted preview document`),
  pane notes, linked proportional scroll in Compare, and text/PDF switching.
  `compact` handling is performed by the workspace.
- `ExportedDocumentView`: single exported copy pane for plain text or PDF pages,
  marked `data-print-copy`.
- `PdfDocumentPreview`: finalised PDF preview with loading/error/ready statuses,
  page captions and optional `renderPage(index, count)`.
- `RedactedMark`: non-interactive redacted bar mark (`role="img"`, default label
  `Redacted`, lengths `short | medium | long`).

## Workflow controls

### `RedactionModelPicker`

Radio group (role `radiogroup`) with labelled options, runtime label
(`checking | webgpu | wasm`), roving tabindex and `ArrowUp/Down/Left/Right`,
`Home`, `End` navigation. Defaults: `DEFAULT_REDACTION_MODELS` (Litura 17M,
Litura 32M); options are presentation metadata (`id`, `label`, `description`,
`sizeMb`, optional `fp16SizeMb`). Runtime detection and storage stay in the app.

### Runs and versions

- `RunRow`: run file, matter, date, optional document version, status dot/label,
  decided count, failed-run message and View/Details/Continue action; optional
  manage menu with delete confirmation dialog and error alert. `onDeleteRun` may
  return a Promise; failures keep the dialog open with a message.
- `RedactionRunsRegion`: compact card for a document's runs with start-run
  button, extraction state note, create error and rows.
- `RedactionRunsView`: start-a-redaction composition with model picker, drop
  zone, paste-text fallback, detected-category chips, coverage caveat, recent
  runs, empty/loading/error states and before-you-start notes. File upload,
  persistence, auth and run creation are callbacks only.
- `RunVersionSwitcher`: compact `Select` for runs/versions plus status/count/date
  meta. Keep the chosen run and version explicit.
- `runStatusCopy`: labels and tones for pending, detecting, ready_for_review,
  reviewing, finalized and failed.

### Finalisation, finalised output and sharing

- `FinalizeDialog`: trigger button (default `Finalise`) opens a dialog with
  decision counts, undecided warning (with `onShowSpan` jump), mixed-text
  conflict list, limited-detection warning, output mode radios (Redacted PDF /
  Pseudonymised Word), output explanation, limited-mode acknowledgement and
  whole-document review checkbox. Submit is blocked while any item is
  undecided, mixed text conflicts exist, limited mode is unacknowledged or pages
  are unchecked. Calls `onFinalize({ outputMode, degradedDetectionAcknowledged?,
unknownDetectionAcknowledged?, pagesReviewed })`; closes on success, keeps
  error message on failure. Uses a unique radio name per instance.
- `FinalizedOutput`: finalised disclosure state with heading (default level 3,
  `headingLevel` override), downgrade warning, disclosure copy facts (file,
  format, contents, counts, size, last updated, matter), actions
  Download (PDF/Word/text), Share (`ShareOutput`), Print PDF/copy, Save to
  matter (`SaveToMatterDialog` when matters are supplied), preview status and
  preview (`PdfDocumentPreview` for PDF, text output for plain text, guidance
  for Word), returned-version status, retryable output error, redaction schedule
  facts and Export PDF / Word / shareable JSON buttons. `describeFinalisedOutput`
  computes default format/contents copy. PDF download is disabled until the
  preview is ready; output errors disable download and expose Retry.
- `ShareOutput`: secondary Share button with status region. Uses
  `navigator.share`/`canShare` when supplied a blob, otherwise reports that
  sharing is unavailable and to download the copy; `onShare` callback may return
  a status string. Cancelled/failed shares are reported calmly.
- `SaveToMatterDialog`: trigger opens a dialog with matter `Select`, save/cancel
  buttons, saving state, error alert, and saved state with version number and
  optional Open document. `SaveToMatterWarning` is an informational note.
- `DetectionModeWarning`, `DetectionRetryWarning`, `DetectionFailure`,
  `DetectionBanner`: warning/notice/empty-state treatments for limited detection
  mode, retry/replacement runs, failed detection (with retry, try-another-file,
  back) and the workspace strip (running progress/cancel, limited warning and
  acknowledgement checkbox, stale-finalised note, zero-mark caveat).

### Landing, embed and administration

- `RedactLanding`: shared web/desktop landing (`variant`), states
  `empty | loading | error`, optional brand icon, drop handling, file picker
  button/hidden input, privacy line, notes list and footer disclaimer. Product
  file loading and platform dialogs stay in the app.
- `RedactEmbed`: host embed states loading/error/ready, module-disabled state,
  readable documents ("Open for redaction", latest redacted copy download) and
  shared redacted copies list; never shows originals to users without original
  access.
- `RedactModuleAdmin`: module switch with organisation label, permission notice
  for non-administrators, saving/error/status messaging and optional refresh.

## Document desk and supporting components

- `DocumentDesk`: document workspace shell with title/version/presence/meta bar,
  optional toolbar, banner, ruler, paper pages, side slot and states
  `ready | loading | error | unsupported`. The scroll region is always keyboard
  focusable and labelled; state views use status/alert semantics. `DocxDesk`
  composes `DocumentDesk` with `DocumentSheet` pages and visible page labels.
- `DocumentTitle`: title, version badge, status dot and file name.
- `DocumentInfoPanel`: description list of file metadata (name, kind, version,
  pages, size, updated, author, status, SHA-256).
- `VersionSummary`, `DocumentHistoryTab`, `RestoreVersionButton`: version
  history list with current badge, author/time/detail and restore action.
- `LegalChecksPanel`: checks list with status dots/labels (Passed, Check,
  Failed, Not run), detail copy and optional Run checks button.
- `DocumentAuthoritiesPanel`: cited authorities list with optional open action;
  empty state explains no authorities are cited.
- `DocumentCompareDifferences`: difference list with Added/Removed/Changed
  badges, `<del>`/`<ins>` before/after text, counts status and optional
  selection buttons. `DocumentCompareRedline`: inline redline with `<ins>` and
  `<del>`, counts and legend. Both sit over the existing `DocumentCompare`
  primitive and stay presentation-only.
- `CommentCard` / `ImportedCommentCard` / `CommentReplies`: comment thread with
  author initials, time, anchor label, imported/resolved badges, body, replies
  and Reply/Resolve/Reopen actions.
- `PresenceAvatars`: reviewer avatar list (`role="img"` per person, names in
  aria-label/title) using reviewer colour tokens.
- `DocumentSaveBanners`: stack of `Notice` banners for save state and recovery
  messages.

## Data boundary

Components are presentation-only and accept plain JSON-like props. They never
fetch, persist, detect redactions, authorise comparison, write exports or decide
legal disclosure policy; those remain in the host application (for example
Redact or Obiter). Coordinates are normalised `{ x, y, width, height }` in
0–1 page space; spans carry text offsets, category, source, confidence,
suggestion and optional page rects; decisions map span ids to decision records.
All catalogue and test fixtures are synthetic (`Harriet Example`, `Foxglove
Logistics Ltd`, `07700 900 482`, `harriet.example@foxglove.example`).

## Accessibility contract

- Regions have unique labels (`Redaction workspace`, `Original document under
review`, `Redacted preview document`, etc.); no landmark duplicates across the
  catalogue. The review panel is `role="complementary"`; the details drawer is an
  aside with a labelled close button.
- All controls are native buttons/inputs or Base UI primitives; menus, dialogs,
  selects and switches keep focus trapping, Escape and focus return from the
  shared primitives.
- Selection and decision state is exposed through text labels and
  `aria-pressed`/`aria-selected`, not colour alone. Categories include a
  non-colour border pattern (dashed/solid/dotted/double) and legend swatches.
- Keyboard shortcuts are documented in the details drawer, exposed with
  `aria-keyshortcuts` where applicable, and suppressed inside inputs, dialogs,
  menus and listboxes.
- Touch targets are at least 44px on coarse pointers for buttons, rows, model
  options and area handles.
- Automated axe checks cover all five catalogue scenarios in light/dark and
  desktop/mobile; unit tests cover keyboard shortcuts, roving radio/listbox
  focus, dialog gating, print guard attributes and component states.

## CSS contract

- Classes: `rd-*` for the workspace/redaction surfaces, `ob-doc-*`/`ob-docx-*`
  for document desk/panels, `ob-comment-*` for comments, `ob-doc-redline`/
  `ob-doc-differences` for compare views, `ob-presence-*` for avatars and
  `rd-redacted-mark` for redacted bars. State hooks use `data-state`
  (`pending | accepted | rejected | pseudonymised`), `data-category`,
  `data-selected`, `data-view`, `data-selected='true'`, `aria-pressed`,
  `aria-selected`, `aria-checked` and `data-print-guard`/`data-finalised`.
- Layout assumptions: workspace fills its parent height (`height: 100%`) and
  manages internal scrolling; the catalogue wraps it in a fixed-height frame.
  PDF pages size from page geometry × scale; overlays position by percentage.
  Details drawer and side review panel are overlays below 900px; top bar controls
  scroll horizontally on narrow viewports.
- Stacking: progress line under topbar; overlay marks z-index 2, selected marks 4,
  area/draw layer 3–6, contextual bar 24, floating notices 26, review panel 25,
  details drawer 30; dialogs/menus are portaled by shared primitives at z-index
  50+.

## Licence, provenance and scope

- Licence: Elastic License 2.0 (`LICENSE`) retained for the presentation
  components and CSS.
- Modifications: removed detection-engine, contracts, redaction-policy, pdfjs,
  TanStack Query, API/route/auth and persistence hooks; replaced Tailwind and
  bridge classes with plain `rd-*`/`ob-*` CSS on `--obiter-*` tokens; split the
  workspace into composable presentation components; added print guard and
  finalised-output print rules; added model runtime/options props, item wording
  for "spans" where user-facing, and synthetic catalogue fixtures.
- Not included in this group (stays in product apps or later work): real PDF
  rasterisation/rendering engines, OOXML/Word layout engines, document parsing
  and text extraction, server-side detection/finalisation, persistence and
  audit storage, app-shell editor/ribbon internals, word-addin-only tabs and
  agent interactions, and retired `AnswerActions`.
