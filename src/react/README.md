# React layer

React implementation on top of `src/foundation/`.

- `index.ts` — core `@obiter/ui` barrel (primitives, theme hooks, icons types).
  Existing names and props stay unchanged.
- `primitives/` — shared React primitives and patterns (existing controls,
  textareas, field wrappers, validation, policy switches, lock badges, upload
  controls, workspace header, overlays, tables, document patterns,
  `ObiterMark`, `PersonName`, `AgentPresence`).
- `shell/` — Group 2 presentational navigation and layout components
  (`@obiter/ui/shell`): app-shell frame, sidebars, title bars, tabs, splits,
  contents panels, command palette, menus, right slot and shell states. Props
  and callbacks only; routing, auth and data loading stay in apps.
- `tables/` — Group 6 tables and review grids (`@obiter/ui/tables`): sortable
  matters and documents tables, matrix review and form, chronology forms,
  audit timeline/provenance, model trace inspector, time trail, playbooks and
  the detected-span review grid and summary. Props and callbacks only;
  exports, queries and decisions stay in apps.
- `overlays/` — Group 5 presentational dialogs, sheets, menus, floating and
  sticky toolbars, toasts, confirmation gates, review bars and redaction
  contextual bars (`@obiter/ui/overlays`). Props and callbacks only;
  authentication, queries and decision logic stay in apps.
- `domains/` — product UI grouped by domain: `documents/` (`@obiter/ui/documents`),
  `research/` (`@obiter/ui/research`), `agent/` (`@obiter/ui/agent`) and
  `settings/` (`@obiter/ui/settings`). Whole screens live in
  `catalogue/compositions/`, not here; domain components take props and stay
  presentation-only.
- `icons/` — thin React wrappers around `src/foundation/icons/` path data,
  plus the tree-shakable `@obiter/ui/icons` exports and shell subset.
- `theme.ts`, `theme-toggle.tsx` — theme storage/hooks and the toggle control.
- `lib/` — `cn` and `useMediaQuery` helpers.
