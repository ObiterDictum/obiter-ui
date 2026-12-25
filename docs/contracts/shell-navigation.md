# Shell navigation contracts

Navigation pieces extracted in Group 2 (Navigation and layout). They are
presentational React components on `@obiter/ui/shell`; routing, auth, role
checks and data loading stay in the application. Shared styles live in
`src/foundation/styles/shell.css` and use only `--obiter-*` tokens.

## Title bar family

- `TitleBar` — chooses sidebar, tabs or clean chrome from `chrome`/`focusMode`.
  Sidebar chrome: back/forward `TitleButton`s, optional exit-focus button,
  `BreadcrumbNav`, `TitleBarActions`. Tabs chrome: home link, `ModuleTabs`,
  actions, settings link, `ThemeToggle`, `AccountMenu`. Clean chrome:
  `ShellMenuButton` slot, `BreadcrumbNav`, actions. Props include platform,
  user, trail, modules, matter switcher data, callbacks and optional
  `breadcrumbLabel`; `className` passes through. States: focus mode, desktop
  drag region (`is-drag`/`is-no-drag`), clear-traffic-light padding, active
  `aria-current` links. Keyboard: normal tab order; buttons are labelled via
  `aria-label`, disabled controls are omitted from actions.
- `TitleButton` — 32px icon button with tooltip. Props `label`, `onClick`,
  `buttonRef`, `children`, `className`. Focus-visible ring on `.ob-shell-title-icon`.
- `BreadcrumbNav` — `<nav aria-label>` with optional organisation link,
  chevron separators, `aria-current`-free links and current text; last crumb can
  be replaced by `lastCrumbSlot` (for `MatterSwitcher`).
- `TitleBarActions` — optional update-notice slot plus `PaletteTrigger`
  (title-bar variant). `showSearch` controls the trigger.
- `TabsTitleBar` / `CleanTitleBar` — standalone layouts; each takes an explicit
  `menu` slot for clean chrome. `TitleBar` composes them with `ShellMenuButton`.

## Module tabs and matter switcher

- `ModuleTabs` — `<nav aria-label="Modules">` with `ModuleTab` links. Current
  item uses `aria-current="page"`, filled icon weight and `--obiter-fill`.
  Optional `matterSwitcher` is inserted after the `matters` module; optional
  `detail` renders next to the matching current module. Counts include
  `title` note ("3 active", "2 unresolved findings", "1 waiting") and use tone
  classes (`is-warning`, `is-danger`, `is-info`, `is-subtle`). Keyboard: links
  follow DOM tab order.
- `MatterSwitcher` — menu trigger button showing the matter name. Props
  `matterId`, `matterName`, `matters`, `onSelectMatter`, `onAllMatters`, `limit`.
  Menu has a filter input (`aria-label="Filter matters"`), filtered matter rows
  with reference in mono caption, empty result text, selected dot and "All
  matters". Keyboard: trigger opens the menu; input filters (list mode); arrow
  keys and Enter move/activate items via the shared Menu primitive; Escape
  closes and clears the filter on close. `matterChoices` is exported for tests
  and app-side prefiltering.

## Palette and menus

- `PaletteTrigger` — sidebar or title-bar button with search icon, "Search
  Obiter" label (visually hidden below 1024px while remaining the accessible
  name), and shortcut hint. Props `variant`, `onOpen`, `isMac`, `className`,
  `triggerRef`; falls back to `CommandPaletteProvider` when `onOpen` is omitted.
- `CommandPaletteProvider` — presentational context with `open(trigger?)`,
  `feedback()`, `welcomeGuide()`. Hooks `usePaletteActions`,
  `usePaletteActionsOptional`, `useCommandPalette`. No dialogs are mounted by
  the provider; apps own the open state and overlay composition.
- `CommandPaletteDialog` — Base UI `Dialog` with palette surface (`role=dialog`,
  sr-only title "Search Obiter"). Props `open`, `groups`, `onClose`, `onSelect`,
  optional controlled `query`/`onQueryChange`, `filterRows`, `placeholder`,
  `emptyLabel`, `isMac`. Structure: combobox input (`role=combobox`,
  `aria-expanded`, `aria-autocomplete=list`, `aria-controls`, `aria-activedescendant`),
  grouped listbox with `role=option` rows, empty message and keyboard footer.
  States: default, active row (`is-active`), disabled (`aria-disabled`,
  skipped by keyboard movement), links vs buttons, no matches. Keyboard:
  ArrowDown/ArrowUp wrap and skip disabled rows, Home/End jump, Enter activates
  the active row (Ctrl/Cmd+Enter opens a link in a new tab), Escape closes;
  focus returns through the Dialog primitive. Rows with `href` render anchors;
  other rows render buttons.
- `AccountMenu` — avatar trigger (`aria-label` includes initials and name),
  loading skeleton, menu profile block, account settings, feedback, welcome
  guide, sign out and platform footer. Props `user`, `platform`, `actions`,
  `loading`, `className`. Keyboard through the shared Menu primitive.
- `ShellMenuButton` / `ShellMenuPopup` — clean-chrome popover menu. Props
  modules, section, recent matters, current matter, account name, sign out and
  optional theme toggle. `ShellMenuButton` owns open state and closes the popup
  after selecting a menu item; `ShellMenuPopup` renders the positioner/popup
  contents. Keyboard: trigger opens popover, links/buttons in DOM order, Escape
  closes. Duplicate nav labels are avoided by giving each instance a unique
  accessible name where needed.

## Sidebar and sidebar rows

- `Sidebar` — `<aside aria-label={label}>` with brand mark/name/organisation,
  `PaletteTrigger`, `<nav aria-label={label}>` module list, optional recent
  matters, settings link, theme toggle, collapse toggle and account menu.
  Props `id`, `label`, `orgName`, `platform`, `modules`, `section`,
  `recentMatters`, `currentMatterId`, `user`, `accountActions`, callbacks,
  `themeToggle`, `clearsTrafficLights`, `paletteTrigger`, `className`. Current
  module uses `aria-current="page"`; rows include count title notes and danger
  dot for `alertTone="danger"`. Keyboard: anchors/buttons in tab order.
- `SidebarRail` — collapsed `<nav aria-label={label}>` with home mark, rail
  items, settings, theme toggle, expand toggle and account menu; bottom bar on
  narrow viewports with horizontal overflow containment. Props mirror Sidebar
  plus `onExpand`.
- `ModuleRow`, `RailItem`, `SidebarCollapseToggle`, `MatterRow` — exportable
  rows. `RailItem` uses tooltip with shortcut hint and optional button mode
  (`onClick` + `aria-expanded`/`aria-controls`) or anchor mode. `MatterRow`
  shows initials (`matterInitials`), name and mono client reference;
  `aria-current="page"` when current. `SidebarCollapseToggle` exposes
  `aria-expanded`, `aria-label` "Collapse/Expand sidebar", tooltip and
  `toggle-nav` shortcut hint. Helpers: `countNote`, `countToneClass`,
  `matterInitials`.
- `ShortcutHint`, `useShellShortcuts`, `matchShellKey`, `isTypingTarget`,
  `moduleShortcut`, shortcut label helpers — global shortcut handling: primary
  shortcuts (Ctrl/⌘+K palette, +\\ navigation, +J right slot, +. focus mode)
  and `g` sequences (h/m/v/r/p/s/l/a) with 800ms window. Typing targets
  (inputs, textareas, selects, contentEditable and `[data-paragraph-id]`) and
  composing events are ignored. Sequence state resets on mismatch.

## Licence and modifications

Elastic License 2.0 (`LICENSE`) retained. Tailwind utility classes were
rewritten to plain CSS (`ob-shell-*`) on `--obiter-*` tokens; router, query,
auth, entitlement and toast wiring were removed in favour of props and
callbacks; markup keeps the same structure and keyboard expectations. All
catalogue and test fixtures are invented.
