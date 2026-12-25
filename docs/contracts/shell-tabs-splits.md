# Matter tabs, splits and save-state contracts

Group 2 tab and split components on `@obiter/ui/shell`, built on the shared
`SplitPane`, `Menu`/`ContextMenu`, `Tooltip` and `Skeleton` primitives. Plain
CSS lives in `src/foundation/styles/shell.css` and uses only `--obiter-*`
tokens.

## Save indicators

- `SaveStateMark` — reads `SaveStateLabel.indicator`: `none` renders nothing,
  `dot` renders a 6px pill dot (pulses when `saving` unless reduced motion),
  `warning`/`danger` render the warning icon tinted with status tokens. Marker
  is `aria-hidden`; `data-save-indicator` is exposed for styling/tests. Props
  `state`, `className`.
- `DocumentTabSaveIndicator` — returns nothing for null state, an empty hidden
  marker for `indicator="none"`, otherwise a focusable `role="img"` span with
  `aria-label={state.label}` wrapped in a tooltip showing `state.detail`
  (`data-save-state` exposes status). States: saved, unsaved, saving,
  warning/blocked, failed; keyboard: focusable for tooltip; `Escape`/blur hide
  tooltip through Tooltip primitive.
- `DocumentTrackChangesMark` — small filled badge with `StatusDot tone="info"`
  reading "Track changes on"; returns null when `trackChanges` is false.

## Matter tab button, strip and new-item menu

- `MatterTabButton` — tab-shaped context-menu trigger containing a label button,
  save indicator and close button (except pinned Overview). Props `tab`,
  `active`, `platform`, `status`, `isMac`, `onSelect`, `onClose`, `onPromote`,
  `onOpenToSide`, `onDelete`, `onTabDrag`. States: active
  (`aria-current="page"`, raised surface), inactive hover, preview italic,
  pinned icon-only with tooltip, save indicator variants, close button hidden
  until hover/focus but focusable, dragging (`draggable`, text/plain id).
  Keyboard: label button Enter/Space selects, double-click promotes preview
  tab; close button has `aria-label="Close <title>"` and tooltip including
  Ctrl/⌘+W on desktop; context menu offers "Open to the side" (disabled for
  non-documents), "Close tab" and optional danger "Delete document"; middle
  click closes. `TabIcon` and `tabAccessibleName` are exported helpers.
- `MatterTabStrip` — row composing tab buttons, new-item menu, track-changes
  mark, presence slot, overflow menu, split-view button and optional panel
  toggle. Props include tabs, activeId, statuses, platform, compact,
  canManageDocuments, sideOpen, presence, callbacks for select/close/open-side/
  close-side/delete/new/upload/verify/redact/promote. Full mode shows
  `role="group" aria-label="Open in this matter"` horizontally scrollable tabs
  plus an "All open tabs" menu; compact mode shows a menu button with `<n> open`
  and current title plus save marker; split button label switches "Open a
  document to the side" / "Close split view" and disables when no beside
  document exists. Keyboard: native controls tab order, menu items via shared
  Menu primitive.
- `MatterNewItemMenu` — "New in this matter" menu trigger. Items: Blank
  document (N), Upload documents (U), Verify <document>/a document (V),
  Redact <document>/a document (D); Verify/Redact disabled without an active
  document or while busy. Accelerator keys are captured on the menu content
  without modifiers, run the action and close the menu. Props
  `activeDocumentName`, `busy`, `onNewDocument`, `onUploadDocuments`,
  `onVerify`, `onRedact`, `onAction`, `className`.

## Split pane and split side

- `MatterTabsPane` — composed pane: optional tab strip slot, body, single-pane
  content or shared `SplitPane` when `side` is provided (30–72% bounds, reset
  50%), optional drop target button. Props `strip`, `children`, `side`,
  `sideLabel`, `primaryLabel`, `split`, `defaultSplit`, `onSplitChange`,
  `resetSplit`, `dropActive`, `dropLabel`, `onDrop`, `className`. States:
  single pane, split with divider focused/hovered, drag target overlay.
  Keyboard: divider arrow keys step (Shift = 10%), Home/End jump to bounds,
  PageUp/PageDown step 10%, double-click resets; divider is
  `role="separator"` with `aria-valuenow/min/max/valuetext` and `aria-controls`.
  Drop target is a button with "Open to the side".
- `MatterSplitSide` — read-only side section with header title, "Read only"
  tooltip trigger (focusable), swap-sides button ("Make this the document you
  edit" title), close-split button, scrollable body. Props `title`,
  `versionLabel`, `readOnlyLabel`, `readOnlyDetail`, `onSwap`, `onClose`,
  `loading`, `emptyMessage`, `children`, `className`. States: loaded children,
  loading skeleton, empty note "Open a document to the side to compare it
  here." Section aria-label is `<title>, read only`.

## Licence and modifications

Elastic License 2.0 (`LICENSE`). Tailwind utilities rewritten to plain CSS on
`--obiter-*` tokens; app tab-state hooks, queries, router links and delete
dialog wiring replaced with props; split reuses the shared accessible
`SplitPane`. Synthetic fixtures only.
