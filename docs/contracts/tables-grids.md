# Tables, data lists and review grids contracts

Group 6 components on `@obiter/ui/tables`, built on the shared `Table`,
`ListRow`, `PersonName`, `ReviewList`/`ReviewListRow`, `Tabs`, `Select`,
`Input`, `Button`, `Badge`, `StatusDot`, `Skeleton`, `Notice`, `ProgressBar`
and `EmptyState` primitives. Plain CSS lives in
`src/foundation/styles/tables.css` and uses `--obiter-*` tokens only.

## Shared tables and sorting

- `Table` now accepts an optional `scrollLabel`. When set, the existing
  `.ob-table-wrap` becomes a focusable `role="region"` with
  `aria-label={scrollLabel}` and `tabIndex={0}` so keyboard users can scroll
  wide tables. `TH` headings in Group 6 components always declare `scope="col"`;
  row headers declare `scope="row"`.
- `SortableTH` — sortable column header: renders `TH` with `aria-sort` and a
  native sort button. Props `label`, `sort = 'none'` (`ascending | descending |
none`), `onSort`, `sortLabel`, `align = 'start'`, `scope = 'col'`, plus `TH`
  props and `className`. The button contains the visible label, a visually
  hidden sort hint (`sortLabel`) and a decorative caret (`aria-hidden`). The
  visible label remains part of the accessible name. Keyboard: native button
  Enter/Space.
- `MattersTable` — sortable matter list. Props `rows`, `selectedId`,
  `onSelect`, `onOpenMatter`, `openWorkUnavailable`, `loading`, `emptyTitle`,
  `emptyBody`, controlled/uncontrolled `sort`/`defaultSort`/`onSortChange`,
  `caption`, `className`. Sort columns: `name`, `documents`, `lastActivity`;
  toggles ascending → descending → none. States: rows, loading skeletons
  (`aria-busy` on table), empty `EmptyState`, selected row
  (`data` state via class + name button `aria-current="true"`), open-work
  loading skeleton/unavailable/empty/status badges, missing document count
  skeleton, coarse pointer 44px trailing open button. Selection updates a
  polite live region (`role="status"`): "Selected <name>". Keyboard: buttons
  in cells, sort buttons and trailing open button.
- `MatterTile` — decorative initials tile (`aria-hidden`), props `name`,
  `className`; initials helper is `initialsOf`.
- `MatterDocumentsTable` — document table. Props `documents`, `loading`,
  `error`, `emptyTitle`, `emptyBody`, `emptyAction`, `caption`,
  `onOpenDocument`, `onOpenVerify`, `className`. States: loading skeleton
  rows with `aria-busy` on the card, error cell with `role="alert"`, empty
  `EmptyState`, document rows with version/file type/redacted badge, Verify
  and Redact status parts. The Verify control is a button with hidden prefix
  "Open Verify for <file>:" so the visible status is included in its
  accessible name. `DocumentIcon` is decorative.

## Matrix review

- `MatrixGrid` — dense legal matrix. Props `columns`, `cells`, `caption`,
  `onOpenDocument`, `onOpenSource`, `className`. Rows are built from `cells`
  (`buildTabularRows` groups by document id). Uses a real `<table>` with
  `caption` (also `aria-labelledby`), `scope="col"` column headers with prompt,
  and `scope="row"` document headers. The wrapper is a focusable
  `role="region"` labelled by the caption; wide matrices (more than five
  columns) scroll horizontally with sticky first column/header and a 960px
  minimum width; smaller matrices fit the panel. States: answered, uncertain
  (`Badge tone="warning"` + text), not found/empty ("Not stated" italic),
  expandable source excerpt (`aria-expanded` toggle for excerpts over 90
  characters, clamped at two lines until expanded), source reference button
  or text, empty `EmptyState`. Keyboard: native buttons and scrolling region.
- `MatterTabularReviewSection` — matrix workspace. Props `matrices`,
  `activeMatrixId`, `cells`, `loading`, `detailLoading`, `error`,
  `detailError`, `unavailable`, `running`, `creating`, `createForm`,
  `deletingId`, `onSelectMatrix`, `onNewMatrix`, `onRunExtraction`,
  `onExportCsv`, `onDeleteMatrix`, `onOpenDocument`, `onOpenSource`, `title`,
  `headingLevel`, `className`. States: loading skeleton, unavailable empty
  state, error notice, no matrices empty state, matrix picker chips
  (`aria-pressed`), active description, detail loading/error, matrix grid,
  create form toggle (`aria-expanded`/`aria-controls`), delete disabled while
  deleting, extraction loading, CSV disabled when no rows/callback. Actions
  are native buttons; the section heading is labelled by `useId`.
- `MatterTabularReviewForm` — props `presets` (default
  `TABULAR_REVIEW_PRESETS`), `onSubmit`, `onCancel`, `className`. Form
  (`noValidate`) with preset buttons (`aria-pressed`), matrix name and
  optional description, up to 12 extraction columns (label + prompt, add and
  remove buttons), client validation and async submit state. Errors render in
  a danger `Notice` (`role="alert"`), pending state uses the button loading
  indicator and disables submit. Keyboard: native form controls.

## Chronology and forms

- `MatterChronologySection` — tabs for Key dates and Dramatis personae using
  the shared Base UI `Tabs` (arrow keys, Home/End, roving focus). Props
  `events`, `entities`, `documents`, `loading`, `error`, `unavailable`,
  `extracting`, `deletingId`, `onCreateEvent`, `onCreateEntity`, `onExtract`,
  `onDeleteEvent`, `onDeleteEntity`, `onOpenDocument`, `title`,
  `headingLevel`, `className`. States: loading skeleton, unavailable empty
  state, error notice, empty lists, uncertain/precision badges, source
  excerpt plus source-document button/citation, delete buttons disabled while
  deleting, extract loading, add-form toggle. Tabs announce tab panels with
  counts: `Key dates (n)` and `Dramatis personae (n)`.
- `AddChronologyEventForm` / `AddMatterEntityForm` — props `documents`,
  `onSubmit`, `onCancel`, `className`. Native date, select, text, textarea
  and checkbox controls using shared `Input`/`Select`/`Button`/`Notice`.
  Required values disable submit until present; async rejection renders a
  danger `Notice` alert. `CHRONOLOGY_EVENT_CATEGORIES` and
  `CHRONOLOGY_DATE_PRECISIONS` are exported option lists.

## Audit, provenance and model traces

- `AuditTimeline` — ordered timeline (`<ol aria-label>`). Props `events`,
  `onExportManifest`, `emptyTitle`, `emptyBody`, `showActor`, `compact`,
  `label`, `className`. Rows show formatted action, surface badge, optional
  private/redacted badge, formatted timestamp (`<time dateTime>`), actor,
  entity label/id, SHA-256 transition pill (accessible full text plus
  abbreviated visual), and a `<dl>` diff summary. States: empty `EmptyState`,
  compact density, redacted token handling. Non-colour cues via text badges.
- `ExportManifestBar` — props `onExport`, `className`. Async button with
  loading/disabled state; outcomes render signed badge + key + entry count,
  unsigned badge + count, or danger `Notice` alert. Keyboard: native button.
- `MatterProvenanceSection` — props `events`, `loading`, `error`,
  `unavailable`, `onExportManifest`, `emptyTitle`, `emptyBody`, `title`,
  `headingLevel`, `className`. Heading shows event count; states include
  skeleton, unavailable empty state, error notice and compact audit timeline.
- `ModelTraceInspector` — ordered trace list (`<ol aria-label>`). Props
  `traces`, `onExportCertificate`, `emptyTitle`, `emptyBody`, `compact`,
  `label`, `className`. Rows show module badge, operation, route/outcome
  badges, pseudonymised/fallback/verification badges, timestamp, provider/
  model, data classes, token counts with cache percentage, latency, cost,
  refusal/error text, accessible prompt/output SHA-256 hashes, authority
  count and token map id. Export metadata maps
  (`ROUTE_OWNER_META`, `TRACE_OUTCOME_META`, `MODEL_TRACE_DATA_CLASS_LABELS`,
  `MODULE_LABELS`) are exported.
- `ExportCertificateBar` — props `onExport`, `title`, `description`,
  `className`. Async certificate export with loading state and signed,
  unsigned or error outcome; status uses `role="status"`, error a danger
  notice alert.
- `MatterModelTracesSection` — native `<details>`/`<summary>` disclosure.
  Props `traces`, `loading`, `error`, `unavailable`, `onExportCertificate`,
  `emptyTitle`, `emptyBody`, `title`, `defaultOpen`, `className`. Summary
  shows call count when loaded; body renders skeleton, unavailable empty
  state, error notice or compact trace inspector. Keyboard: native disclosure
  Enter/Space.

## Time trail

- `MatterTimeTrailSection` — props `days`, `loading`, `error`, `unavailable`,
  `onExportCsv`, `onCopy`, `title`, `description`, `emptyTitle`, `emptyBody`,
  `headingLevel`, `className`. Editable daily narrative textareas are labelled
  per date; local edits override draft narrative until unmounted. Copy button
  calls `onCopy` (or clipboard when omitted), then shows "Copied" for two
  seconds with timer cleanup. Export CSV calls `onExportCsv(entries)` with
  edited narratives. States: loading skeleton, unavailable empty state, error
  notice, empty state, days. Reduced motion applies to transitions; coarse
  pointer targets are 44px.

## Playbooks

- `PlaybookList` — props `playbooks`, `activeId`, `onSelect`, `onDelete`,
  `deletingId`, `title`, `headingLevel`, `className`. Section with heading
  `<title> (count)`; items are native select buttons (`aria-current="true"`
  for the active playbook) plus optional icon delete button with accessible
  label. States: active, hover, deleting disabled.
- `PlaybookDetailPanel` — props `playbook`, `rules`, controlled/uncontrolled
  `severityFilter`/`onSeverityFilterChange`, `titleAs`, `className`. Heading,
  description, jurisdiction/source filename metadata, severity filter group
  (`role="group"` with `aria-pressed` buttons and counts), and rules table
  with `scope="col"` headers, scrollable region label, clause area, severity
  badge, position, escalation owner, guidance, sample clause blockquote and
  source citation badge. Empty filter result shows `EmptyState`. Playbook
  shape and rule shape are presentation-only (`PlaybookSummary`,
  `PlaybookRuleItem`).
- `CompilePlaybookForm` — props `onSubmit`, `onCancel`, `className`. Form
  (`noValidate`) with optional text-file loader, name/jurisdiction/source
  filename inputs, guide textarea with character count, client validation
  (name, filename, 20+ characters) and async submit error `Notice` alert.
  Keyboard: native controls and visual-hidden file input.

## Review grid

- `ReviewPanel` — props `spans`, `counts`, filter/category/source values and
  callbacks, `categories`, `selectedId`, `onSelect`, `pageCount`, `bySource`,
  `title`, `headingLevel`, `className`. Structure: aside labelled by title;
  count; safety notice (`Lock` decorative); shared `Tabs` for
  All/Unreviewed/Kept/Redacted with counts (Base UI keyboard); two shared
  `Select` filters for category and detection source; shared `ReviewList`
  listbox of `ReviewListRow` options using `aria-selected` roving tab focus,
  ArrowUp/Down/Home/End selection, page/source/confidence metadata, missing-
  from-page warning and decision detail; detection summary footer and schedule
  note. Empty filter shows a status message. `SpanFilter`, `ReviewSpanItem`,
  `ReviewSpanCounts` and copy helpers (`reviewCategoryLabel`,
  `reviewSourceLabel`, `reviewConfidenceLabel`, `reviewDetectionSummary`,
  decision labels/tones, category labels) are exported. Presentation only:
  decisions and counts come from props/callbacks.
- `ReviewSummaryRow` — props `totalSpans`, `counts`, `categories`,
  `pageCount`, `replacementRunId`, `className`. Shows decided count, shared
  `ProgressBar` in a labelled group, remaining/all-decided `role="status"`
  message (unless replacement run exists), category colour legend with text
  labels and token swatches, `StatusDot` counts for Redacted/Kept/Needs
  review, and page count.

## Accessibility, responsiveness and states

- Table/grid semantics use `<table>`, `<caption>`, `scope="col"` and
  `scope="row"`. Sortable headers declare `aria-sort`. Wide tables and matrix
  grids scroll inside focusable regions without document-level horizontal
  overflow; narrow layouts stack form grids and selects at 720px.
- Selection and export outcomes are announced via live `role="status"`
  regions; form/load errors use `role="alert"`. Icons are decorative
  (`aria-hidden`) unless they carry a label. Status uses text plus tone/dot,
  never colour alone.
- Coarse pointer rules raise interactive controls to at least 44px where
  appropriate (sort buttons, icon buttons, chips, links, list items, tabs and
  checkboxes). Reduced-motion rules collapse transitions/animations.
- Light/dark themes use the same `--obiter-*` tokens; no
  Tailwind utilities are required. The `ob-tables-link--brand` text colour
  switches to `--obiter-status-info` in dark mode to keep AA contrast on
  surface and raised backgrounds.

## Licence and modifications

Elastic License 2.0 (`LICENSE`). Modifications: router links, queries,
mutations, auth/entitlement guards, contracts validation, downloads and API
wiring removed or replaced with props and callbacks; Tailwind utilities
rewritten as plain CSS on `--obiter-*` tokens; review panel composed on the
shared primitives; catalogue fixtures and tests are synthetic only.
