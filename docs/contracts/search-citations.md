# Search, citations and evidence contracts

Group 7 provides search, citation, judgment/legislation reading and
verification/evidence presentation as `@obiter/ui/research` and the root Word
add-in tab exports. Plain CSS lives in `src/foundation/styles/research.css` and
uses `--obiter-*` tokens only. All fixtures are invented UK legal data
(`.example` hosts, synthetic citations and parties); no real judgment text or
client data is used.

## Shared data boundary

- Presentation only: components take controlled props and callbacks. Fetching,
  URL routing, query state, persistence, verification mutation hooks,
  clipboard/toast orchestration, entitlement and legal decisions stay in the
  application.
- `types.ts` mirrors the visual shapes from the contracts used by the source
  views (search hits, snippets, judgment paragraphs/covers, legislation acts and
  provisions, verification findings/runs/evidence, source actions and the
  authority map). No Zod or `@obiter/contracts` dependency is shipped.
- Helpers exported for apps and tests: `searchResultRows`,
  `filterSearchResultRows`, `formatResultSummary`, court labels,
  `getLegalSearchEmptyFeedback`, `getLegalSearchElsewhereLinks`,
  `countActiveLegalSearchFilters`, `getLegislationScheduleGuidanceFeedback`,
  `getLegislationScheduleResubmitQuery`, source/attribution helpers,
  `legislationStatusDisplay`, `legislationCheckedLabel`, `judgmentSections`,
  `judgmentPageSections`, `placePages`, `judgmentAnnotations`,
  `judgmentCitationTarget`, `formatJudgmentCitation`,
  `verificationFindingCounts`, `verificationSummaryCounts`,
  `verificationCountsLabel`, failure/version/dismissal copy,
  `verificationWordDiff` and `dedupeFindings`.

## Search chrome and discovery

- `SearchCommandBar` — `<form role="search" class="ob-research-searchbar">` with
  a visually hidden label (default `Search case law and legislation`), search
  input (`type="search"`, `name="query"`), leading magnifier icon, submit
  button (`Search` / `Searching…`) and a `Clear search` icon button only when
  `query` is non-empty. Props: `query`, `onQueryChange`, `onSubmit`, `onClear`,
  `isSearching`, optional `inputRef`, `label`, `placeholder`, `inputId`,
  `autoFocus`, `className`. Controlled only; Enter submits the form. Focus ring
  is drawn on the field container; coarse pointers get a 44px clear button.
- `SearchFacets` — `<aside aria-label="Filters">` with Type fieldset radios
  (All results / Case law / Legislation with counts), Court fieldset radios
  (All courts and tribunals plus court labels, first five with Show more/fewer
  toggle) and Date decided `DatePicker`s. Props: `response`, `filters`
  (`LegalSearchRequestFilters`), `type`, `onTypeChange`, `onFiltersChange`,
  `onClear`. Empty type counts are disabled; Clear appears only when a type,
  court or date filter is active. Controlled only.
- `SearchToolbar` — filter chips for court, from/to dates and type with
  accessible remove labels (`Remove <filter> filter`), `Clear all` and a
  right-aligned summary. Props: `summary`, `court`, `dateFrom`, `dateTo`,
  `type`, `onRemoveCourt`, `onRemoveDateFrom`, `onRemoveDateTo`,
  `onRemoveType`, `onClear`.
- `SearchResultList` — `<ul aria-label="Search results">` of judgment and
  legislation articles. Props: `rows`, `selectedIndex`, `onSelectIndex`,
  `onPreview`. Keyboard focus and mouse enter select a row
  (`aria-current`/`data-current`); Preview buttons call `onPreview` for narrow
  or side-panel views. Judgment rows render title link, citation/court/date,
  highlighted snippet, extract provenance and Find Case Law notices for Find
  Case Law URLs. Legislation rows render Act details and actions for Act hits,
  and extent/status/extract for provisions (`May not be up to date` warning
  text, not colour alone). Links use `href`/`canonicalUrl` or `#` fallback;
  apps supply real locations.
- `SearchPreview` — Card region `aria-label="Result preview"` or empty prompt.
  Props `row`, `embedded`. Renders judgment preview (italic title, snippet,
  provenance, `Open judgment`, `Authority map`, `Open original`, licence
  notices keyed by hit id) or legislation preview (provision/Act metadata,
  status, extract, checked label, `Open provision`, `Authority map`,
  `legislation.gov.uk`). Presentation only; no fetching.
- `SearchSnippet` — `<p>` with matched terms wrapped in `<mark>`; props
  `snippet`, `className`. `JudgmentExtractProvenance` and
  `LegislationExtractProvenance` render `Scales` icon, extract label, `·` and
  `Open paragraph` / `Open provision` anchors. Props `hit`, `snippet`/`hit`,
  `className`.
- `ActSearchDetails` / `ActSearchActions` — Act metadata `<ul>` list, outline
  list and primary `Read the Act` link plus `legislation.gov.uk` external link.
  Props `hit` (and `className` on actions).
- `FindCaseLawNotices` — native `<details open aria-label="Find Case Law
licence notices">` with summary icon/toggle (`+`/`−`) and the two licence
  notices. Props `className`; unused notices stay native and collapse/expand
  without JavaScript.
- `SearchPagination` — load-more region with count note, error alert and
  `Load more` button. Props `response`, `loading`, `error`, `onLoadMore`.
  Renders a top-N note when no pagination object exists; hides when complete
  with no error.
- `SearchFeedbackPanel` — centred Card with `role="status"` (or `alert` when
  `tone="error"`), eyebrow, title, body, optional action and external public
  search links. Props `eyebrow`, `title`, `body`, `tone` (`neutral` default,
  `warning`, `error`), `action`, `searchLinks`, `className`.
- `SearchLanding` — two-column landing with recent searches (clearable empty
  note), court shortcut buttons/coverage note, example searches and sources
  card. Props: `courtLabel`, `courtShortcuts`, `recentSearches`,
  `onCourtShortcut`, `onRecentSearch`, `onRunQuery`, `onClearRecents`,
  optional `examples`.
- `SearchNotices` — status cards for incomplete judgment/legislation coverage
  and legislation guidance; shows `Use this citation` when the guidance
  supplies a resubmit query. Props `response`, `onResubmit`.
- `SearchKeyboardShortcuts` — Base UI Dialog with title `Keyboard Shortcuts`,
  list of keyboard hints and Close control. Props `onClose`. Focus is trapped
  by the dialog; Escape/close restores focus; list documents `ArrowDown/j`,
  `ArrowUp/k`, `Enter`, `?` and `Escape`.

## Authority map and source actions

- `AuthorityMapButton` — trigger (secondary button or inline link
  `appearance`) and a Base UI Dialog titled `Authority map` describing
  `title (citation)` or `title`. Props: `target` (`{ citation?, statute?,
title }`), `appearance`, controlled/uncontrolled `open` /
  `defaultOpen` / `onOpenChange`, `state` (`idle`/`loading`, `error`, `empty`,
  `ready { content }`), `onRetry`, `fullMapHref`, `className`. Loading shows
  skeleton blocks; error offers Retry; empty explains no verified map is
  recorded; ready renders app content. Close button is always available.
- `SourcePageLinks` — `Open original` external button-styled link with
  ArrowUpRight icon and a `Back to search` ghost link. Props `sourceUrl`,
  `backHref` (default `#search`), `backLabel`.
- `SourceActions` — menus for `Save to matter` and `Cite in document`, plus
  `Copy citation` with a polite live status. Props: `source` (`kind`,
  `sourceId`, `title`, `citation`, `sourceUrl`), `matters`, `mattersState`,
  `targets`, `targetsState`, `onSaveToMatter`, `onCiteInDocument`,
  `onCopyCitation`, `savePending`, `targetsPending`. Loading/error/empty menu
  rows are explicit; disabled citation targets show a refusal from
  `citationTargetRefusal` (view-only, PDF/TXT read-only, not editable). Copy
  falls back to `navigator.clipboard.writeText` when no callback is given.
  Helper `sourceCitation` formats `Title citation` / `Title, provision`.

## Judgment reader

- `JudgmentPageText` — renders paragraph text with highlighted search query
  (`mark`), inline citation links from `judgmentCitationTarget`, page markers
  (`Page N`, `data-page-marker`, focus target) and native `<details>`
  footnotes with a floating note body. Props: `text`, `query`, `at`, `pages`,
  `paragraph`, `sourceUrl`, `heldLegislation`. Citations become links only for
  known court/legislation hosts; unknown links remain spans with canonical
  title. Footnote markers stay keyboard accessible.
- `JudgmentParagraphActions` — paragraph gutter button (with tooltip
  `Paragraph actions` and accessible label `Paragraph N actions`) opening a
  menu with `Copy with citation`, `Copy citation` and `Copy link`. Props:
  `number`, `text`, `name`, `citation`, optional `page`, `paragraphHref`,
  `onCopy`, `className`. Copy uses `navigator.clipboard.writeText` fallback or
  calls `onCopy(kind, value)`; result is announced in a polite live region.
- `JudgmentReaderTools` — reader wrapper adding in-case search slot, `Go to ¶`
  form (paragraph `1`, page `p. 2`), hash navigation for `#para-N`, `#page-N`,
  `#opinion-N` and a floating `Copy quote with citation` action when text is
  selected. Props: `children`, `name`, `citation`, `searchControl`,
  `clearSearch`, `revealTarget`, `onCopyQuote`. Copy uses
  `copyJudgmentSelection` (plain + HTML clipboard formats) unless a callback
  is supplied. Errors and copy state are polite status messages.
- `JudgmentCover` — front-page `<header aria-label="Front page">` with
  term/citation/appeal/title/parties/counsel lines from `cover.lines`; counsel
  table is labelled `Counsel`. Props `cover`.
- `OpinionsCard` — Card with `Opinions` heading and ordered links
  `#opinion-N` plus paragraph ranges. Props `opinions` (from `opinionsOf`).
- `JudgmentEntry` — renders headings (section or opinion, opinion heading is
  focusable and carries `data-opinion-heading`), paragraph rows with gutter,
  paragraph actions, page anchors, citation text, footnotes, images, quote
  style, tables and indent levels 1–6. Props: `paragraph`, `previous`, `at`,
  `owner`, `showNumbers`, `showHeadings`, `opinionId`, `courtText`, `pages`,
  `query`, `name`, `citation`, optional `sourceUrl`, `heldLegislation`,
  `paragraphHref`, `onCopyParagraph`.
- `JudgmentPreviewDialog` — Base UI Dialog with title, citation/court/date
  description, optional `Paragraph [N]` badge and `Open full page` link. Props:
  `target`, `open`, `onOpenChange`, `state` (`idle`/`loading`, `error`,
  `loaded { data }`), `onRetry`, `fullPageHref`. Loading shows skeleton rows,
  error offers Retry, withdrawn shows the notice, empty shows empty copy and
  loaded paragraphs highlight the target paragraph with `is-target` and scroll
  it into view.

## Legislation reader

- `LegislationProvisionBody` — renders repealed status panel
  (`[data-legislation-status="repealed"]`), amended-not-held warning panel
  (`role="note"`, `[data-legislation-status="amended_not_held"]`) and the
  provision document (`article role="document"`) with text and recursive
  subsections. Props: `provision`, `documentIdentity`, `provisionLabel`,
  `title`, optional `heading`, `standalone`, `linkHref`, `officialBaseUrl`.
  Subsection links go to `linkHref(labelPath)` or `/ln/<identity>/<labelPath>`;
  withheld subsections show `May not be up to date` and an official version
  link built from `officialBaseUrl` (default `https://www.legislation.gov.uk`).
  Missing wording renders `EmptyState`.
- `LegislationActReader` — two-column Act reader with collapsible contents
  navigation (`Act contents`, `aria-current="location"` on the active section)
  and a paper reading column. Props: `act`, `hash`, `provisions` (record keyed
  by `labelPath`), `entries`, `loading`, `error`, `targetMissing`,
  `hasPreviousPage`, `hasNextPage`, `fetching`, `fetchingPrevious`,
  `fetchingNext`, `onLoadPrevious`, `onLoadNext`, `onRetry`, `linkHref`,
  `officialBaseUrl`.
  Contents flatten and sort by `docOrder`; clicking a link closes the narrow
  contents panel and moves focus to the heading; headings are focusable
  targets. Includes statuses for loading, error/retry, missing target, empty
  text and previous/next loading. At 1100px and wider the sidebar is sticky;
  below it stacks and Contents toggles open/closed.
- `Catalogue compositions` (not package components) cover the full
  `CaseLawDocumentView`, `LegislationActView`, `LegislationProvisionView`,
  `LegalSearchView` and `AuthorityMapExplorerView` screens with synthetic data.

## Verification and evidence

- `VerifyFinding` — finding article (`data-state`) with state icon (paired with
  text), `StatusDot` state label, type/story/checked metadata, excerpt,
  attributed/cited authority, what was compared, explanation, uncertainty note,
  dismissal record (former-member marker preserved), checked-source evidence
  links (`Open judgment`/`Open provision`) and actions `Open finding`,
  `Dismiss finding`, `Reopen finding` when callbacks are supplied. Props:
  `finding`, `currentUserId`, `checkedLabel`, `onDismiss`, `onUndismiss`,
  `onOpen`. Dismissed findings are muted but keep their recorded evidence and
  dismissal reason.
- `VerifyDismissDialog` — Base UI Dialog `Dismiss this finding?` with
  document/state description, explanation that the document is not changed,
  optional reason textarea (max 2,000 characters, hint), Cancel and `Dismiss
finding`. Props: `finding`, `documentLabel`, `open`, `onOpenChange`,
  `onDismiss` (may return false or throw to keep open), `pending`, `error`.
  Failure is announced in an alert.
- `VerificationSourceEvidence` — source passage evidence block. For
  `quote_fidelity` it shows `Draft quotation`, the source passage(s), word-diff
  marks (`mark.ob-research-evidence__diff-mark`) and the diff explanation.
  Props: `finding`, `passages`, `state` (`loading`/`error`/`ready`),
  `errorMessage`, `onRetry`, `className`. Missing passages are stated rather
  than invented; empty evidence says `No source evidence attached.`
- `VerificationEvidencePanel` — non-modal finding evidence dialog (Base UI
  Popover anchored to a marker when `placement="floating"`, fixed bottom sheet
  when `"drawer"`, `role="dialog" aria-modal={false}`). Props: `open`,
  `finding`, `position`, `canGoPrevious`, `canGoNext`, `onPrevious`, `onNext`,
  `onClose`, `onShowInDocument`, `placement`, `anchor`,
  `storedVersionNote`, `unmappedReason`, `runId`, `evidencePassages`,
  `evidenceState`, `evidenceError`, `onRetryEvidence`. Shows badges, excerpt,
  `Show in document`, unmapped/uncertainty notes, previous/next controls,
  `View evidence`/`Hide evidence` and version note. Escape, outside click and
  Close call `onClose`; Escape restores focus to the anchor when present.
- `VerifyFinding` states: `clear` (success), `flagged` (danger), `review_required`
  (warning) and `not_checked` (neutral) or `dismissed`; every state includes
  readable text and an icon, never colour alone.
- `VerificationMarkerLayer` — absolute overlay supplied with marker positions by
  the app. Props: `markers` (`id`, `findingId`, `label`, `state`,
  `marker {left,top}`, optional `boxes`), `activeId`, `panelOpen`,
  `onOpenFinding`, `onClosePanel`, `className`. Markers are buttons with
  `aria-haspopup="dialog"`, `aria-expanded` when active, state `data-state`,
  Escape closes the active panel; boxes are decorative (`aria-hidden`).
- `VerificationDock` — application-level status dock (bar or panel). Props:
  `panel`, `id`, `loading`, `unavailableMessage`, `errorMessage`, `run`,
  `findings`, `findingsPending`, `findingsError`, `hasNextPage`, `loadingMore`,
  `startPending`, `ready`, `dirty`, `stale`, `unreadableText`,
  `checkedVersionNumber`, `currentVersionNumber`, `currentUserId`, `indexOpen`,
  `startError`, `onStartRun`, `onOpenFinding`, `onOpenIndex`, `onCloseIndex`,
  `onDismissFinding`, `onUndismissFinding`, `onRetryFindings`,
  `onLoadMoreFindings`. States: loading skeleton, unavailable, error, not
  checked, checking/queued, checked (versioned), out of date, nothing checked,
  run stopped/failed, dirty warning, completed-empty and dismissed-findings
  note. Primary button reads `Run Verify` / `Retry Verify` / `Run again`;
  `All findings` opens `VerificationFindingsIndex`. A polite status live region
  is focused after starting a run.
- `VerificationFindingsIndex` — Base UI Dialog `All findings` with checked
  version/unsaved/stale copy, mappable versus extracted-text coverage note,
  error alert + Retry, loading/empty states, deduped `VerifyFinding` list with
  Open/Dismiss/Undismiss callbacks, optional load-more and Close. Props:
  `open`, `onOpenChange`, `run`, `findings`, `checkedVersionNumber`, `dirty`,
  `stale`, `mappable`, `currentUserId`, `findingsError`, `findingsPending`,
  `hasNextPage`, `loadingMore`, `totalFindings`, `onOpenFinding`,
  `onDismissFinding`, `onUndismissFinding`, `onLoadMore`, `onRetryFindings`.
  Internal dismiss dialog calls `onDismissFinding(finding, reason)`.
- `VerificationMarkerLayer`, `VerificationDock` and `VerificationFindingsIndex`
  are presentation-only; the app owns range mapping, fetching, starting runs,
  dismissal persistence and permission errors.

## Word add-in tabs

`src/react/primitives/word-addin-tabs.tsx`, exported from `@obiter/ui` and
re-exported by `@obiter/ui/research`:

- `VerifyTab` — Verify button (`Verify document citations` / `Checking
citations…`), error alert, empty note and finding list with status labels
  (`Verified`, `Uncertain — review source`, `Not found in authority corpus`)
  and `Jump to citation` when the host is available. Props: `matterId`, `busy`,
  `error`, `findings`, `hostAvailable`, `onVerify`, `onJumpToCitation`,
  `className`.
- `RedactTab` — detect button (`Detect sensitive spans` / `Scanning for
PII…`), error alert, empty note and span list with label, replacement,
  original text, `Redact as tracked change` and `Jump to span`. Props:
  `matterId`, `busy`, `error`, `spans`, `hostAvailable`, `onDetect`,
  `onApplyRedaction`, `onJumpToSpan`, `className`.
- `MatterArtefactsTab` — section `aria-label="Matter artefacts"` with error,
  loading, empty note and document rows showing name and `vN`. Props:
  `documents`, `error`, `loading`, `className`.

## CSS, themes and accessibility contract

- CSS entry: `src/foundation/styles/research.css`, imported by
  `src/foundation/styles.css`. Every colour uses `--obiter-*` tokens; no
  Tailwind utility classes. Classes are `ob-research-*` and `ob-addin-tab*`.
- Reading paper surfaces (`.ob-research-case-paper`,
  `.ob-research-act-reader__paper`,
  `.ob-research-provision__document--standalone`,
  `.ob-research-document-preview`) inherit the shared paper tokens; under
  `[data-theme='dark']` they locally map paper to `--obiter-bg` and
  `--obiter-text` so status and warning colours keep AA contrast instead of
  pairing dark-theme light status colours with light paper.
- Status/citation pills (`.ob-research-citation-pill`) pair tone with text and
  use the semantic status tokens; finding icons and labels repeat the state in
  words. Focus-visible outlines use `--obiter-ring` on interactive controls.
- Responsiveness: search layout uses container queries to move from stacked
  filters to two columns (filters/results) and three columns (with preview) at
  72rem; research layout and Act reader switch to two columns at 1100px;
  authority map switches to 320px + graph at 52rem; verification layout
  switches to main + 22rem side at 62rem. Filter tabs and scenario chips scroll
  horizontally instead of overflowing the page. Mobile footnote bodies open as
  fixed bottom panels; document markers and previews clip safely.
- Touch: coarse pointers get 44px minimum targets on search clear/filter
  controls, buttons, facet options, list rows, links, tabs, markers, findings
  and close controls where appropriate.
- Motion: transitions are limited to colour/120ms and disabled under
  `prefers-reduced-motion: reduce`.
- Keyboard: native buttons/radios/details/links retain tab order; Base UI
  Dialog/Popover/Tabs/Menu supply focus trapping, roving tab order and Escape
  handling; custom menus, go-to form, details summaries and marker buttons
  have accessible labels and live status announcements.
- No network, storage, routing, auth, telemetry or legal-decision semantics
  live in these components. Catalogue fixtures are synthetic only.

## Licence and modifications

- Licence: Elastic License 2.0 (`LICENSE`).
- Modifications: router links, TanStack Query loaders, API endpoints,
  verification workspace context/mutation hooks, app routing, auth and
  telemetry were removed; components take controlled props and callbacks or
  receive preloaded presentation state. Tailwind utility classes were rewritten
  as plain `ob-research-*`/`ob-addin-*` CSS on `--obiter-*` tokens. Clipboard
  actions degrade to `navigator.clipboard` and announce status without
  requiring an app toast provider. The Word add-in tabs use callback props
  instead of a host adapter. Catalogue fixtures are synthetic.
