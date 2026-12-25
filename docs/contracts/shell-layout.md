# Shell layout, contents and state contracts

Layout pieces provided in Group 2 on `@obiter/ui/shell`. Plain CSS lives in
`src/foundation/styles/shell.css`; every colour references `--obiter-*` tokens
so light, dark and forced-colours modes share the same values.

## Frame and page scaffold

- `ContentFrame` — centred container (max 1216px, 48px inline padding,
  responsive to 32px/16px). Props `children`, `className`. No semantics.
- `PageScaffold` — default and compact page header + body. Props `title`,
  optional `eyebrow`, `description`, `actions`, `children`, `className`,
  `compact`; unifies the compact page-scaffold variants into one
  `ContentFrame`-based component. Structure: header with
  optional eyebrow, h1 title (28px default, 18px compact), optional
  `PagePanelToggle` in the title row, description (max 68ch) and actions; body
  stack with 40px gap. States: default, compact, narrow layout stacked.
  Keyboard: actions and panel toggle follow normal tab order.
- `PagePanelProvider` / `PagePanelToggle` — context for a page contents panel
  (`name`, `expanded`, `controls`, `toggle`, `buttonRef`). Toggle renders only
  when it matches the current site (page when collapsed, panel when expanded),
  with `aria-label` "Show/Hide <name>", `aria-controls`, `aria-expanded`,
  sidebar icon and tooltip including `Ctrl+\`. Keyboard: Enter/Space click.

## Shell frame

- `AppShellLayout` — presentational wrapper: `authRoute` renders children
  directly, `loading` renders `ShellBootLoading`, otherwise wraps children in
  `ShellFrame`; supplies `ToastProvider`/`Toaster`. Props extend `ShellFrame`
  props plus `authRoute`, `loading`, `loadingLabel`.
- `ShellFrame` — app shell composition. Props include platform, layout
  (`sidebar` | `tabs` | `clean`), user, organisation, modules, section, trail,
  matter context, matter list, account actions, palette/feedback/settings/home
  handlers, contents body/title/label, right-slot ReactNode and controlled or
  uncontrolled state for sidebar collapse, contents hidden, focus mode and right
  slot. Structure: sidebar (or rail on narrow/collapsed) + title bar + rounded
  pane containing optional `ContentsPanel` and `<main>` (or `<div>` with
  `landmark={false}` for embedded catalogue use) + optional right slot. States:
  expanded sidebar, rail, tabs/clean chrome, focus mode (hides sidebar and
  contents), narrow contents overlay with scrim, offline banner slot ready,
  right-slot open/closed. Keyboard: Ctrl/⌘+\\ toggles nav, Ctrl/⌘+J toggles
  right slot, Ctrl/⌘+. toggles focus mode, `g` sequences call `onNavigate` with
  module hrefs, Escape leaves focus mode or closes the narrow contents overlay
  and restores focus to the panel toggle. Keyboard shortcut hooks are wired to
  window listeners and ignore typing targets.
- `ErrorReportingBoundary` — class error boundary rendering `role="alert"`
  fallback with title/description; calls `onError(error, info)` and never
  imports app telemetry. States: children or fallback.

## Contents panel and section lists

- `ContentsPanel` — `<aside aria-label>` with optional id, header title and
  `PagePanelToggle site="panel"`, scrollable body. Props `label`, `title`,
  `overlay`, `onDismiss`, `children`, `className`. Overlay mode positions
  absolute on the left with shadow; clicking a link calls `onDismiss` when
  overlay. Keyboard: links/buttons normal tab order; close handled by parent
  scrim/Escape.
- Section primitives: `ContentsGroup` (`title`, `count`), `ContentsNote`,
  `ContentsRow` (`label`, `meta`, `tone`, `href` anchor or button, `current`
  -> `aria-current="page"`, icon, wrap modifier), `ContentsFilter` (role group
  with `aria-pressed` buttons). States: hover/current, tones
  danger/warning/info/subtle, wrapped label.
- `MattersListContents` — filters group (Active/Archived/All defaults) plus
  recent matters rows; empty note "No matters yet."
- `MatterContents` — Documents and Checks groups; `documentsLoading` skeleton;
  empty "No documents yet."; shows current document by item flag.
- `VerifyContents` / `RedactContents` — grouped run lists (`ContentsGroupData`
  with rows/count/more) with loading skeleton, error note, empty note
  ("No Verify runs yet." / "No redaction runs yet.").
- `SearchContents` — recent searches list or note "No recent searches."
- `SettingsContents` — `<nav aria-label="Settings sections">` with icons,
  `aria-current="page"`, trailing caret for current item.
  All section components are data-driven props only; grouping, permissions and
  loading state live in the app.

## Right slot, shell states and hints

- `RightSlot` — `<aside aria-label>` with Base UI tabs (`aria-label="Panel
tabs"`), tab icons, truncated active label, inactive icon-only triggers with
  tooltips. Tabs prop is `{id, label, icon, content}[]`; single-tab panels omit
  the tab bar. States: open panel, single tab, mobile fixed bottom sheet
  (<=767px), scrollable body. Keyboard: Base UI Tabs roving tab order and
  arrow keys.
- `RightSlotPortalProvider`, `RightSlotPortal`, `RightSlotOutlet` — portal
  target registry (`comments` | `checks` | `history`), hooks
  `useRightSlotTarget`, `useShownRightSlotTab`, `useShowRightSlotTab`.
  Outlet shows "Opening the document…" status until a portal target is
  populated. Keyboard: portal content follows normal tab order.
- `ShellOfflineBanner` — optional `offline` override or navigator online
  listener; `role="status"` warning banner with title/message.
- `ShellBootLoading` — centred Obiter mark, `role="status"` label and skeleton.
- `ShellNotFound`, `ShellPermissionDenied`, `ShellError` — `StatePage` layout
  with icon tile, h1, description, primary/secondary actions and footer. Links
  use existing `.ob-btn` styles; entity not-found variant accepts `entity` and
  back label/href; permission denied uses warning tint and lock icon; general
  error offers retry (disabled without callback) and Home. Keyboard: standard
  links/buttons.
- `ShellQueryError` — wraps shared `EmptyState`; props `label`, `failure`,
  optional title/body/message/backAction. Failure variants map to readable
  wording without importing app API classes.
- `useOffline` — browser online/offline subscription with SSR guard.

## Licence and modifications

Elastic License 2.0 (`LICENSE`). Tailwind utilities rewritten to plain CSS on
`--obiter-*` tokens; app queries, router links, entitlement checks and telemetry
removed. Synthetic fixtures only.
