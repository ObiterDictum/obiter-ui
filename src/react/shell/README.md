# Shell navigation and layout

Group 2 presentational components exported from `@obiter/ui/shell`. They keep
the Obiter app-shell structure and visual language using plain CSS
(`src/foundation/styles/shell.css`) and `--obiter-*` tokens only.

- `frame.tsx` — `AppShellLayout`, `ShellFrame` (sidebar/rail, keyboard
  shortcuts, focus mode, contents overlay, right slot).
- `sidebar*.tsx`, `account-menu.tsx`, `palette-trigger.tsx`,
  `shell-menu-popup.tsx` — sidebar, rail, rows and menus.
- `title-bar*.tsx`, `module-tabs.tsx`, `matter-switcher.tsx` — title bar
  chrome, breadcrumb, module tabs and matter switcher.
- `contents-panel.tsx`, `contents-sections.tsx`, `page-scaffold.tsx`,
  `content-frame.tsx`, `page-panel.tsx` — contents panels, section lists and
  page scaffolds.
- `command-palette.tsx`, `command-palette-dialog.tsx` — palette context and
  accessible dialog.
- `matter-tab-*.tsx`, `matter-split*.tsx`, `document-tab-save-indicator.tsx` —
  matter tabs, new-item menu, split pane/side and save indicators.
- `right-slot.tsx`, `right-slot-portal.tsx` — right slot panel and portal
  outlet.
- `shell-shortcuts.tsx`, `shell-states.tsx`, `error-boundary.tsx` — shortcut
  helpers/hooks, shell state screens and error boundary.

All components take props and callbacks; routing, queries, auth, permissions
and storage stay in the application. Contracts are in `docs/contracts/shell-*.md`.
Catalogue compositions live in `catalogue/compositions/shell/` with invented
data only.
