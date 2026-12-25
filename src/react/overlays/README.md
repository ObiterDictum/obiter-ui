# Overlays and toolbars (`@obiter/ui/overlays`)

Group 5 presentational overlays and toolbars shared across Obiter surfaces.
Props and callbacks only; authentication, queries, document models, router
navigation and redaction decisions stay in the application.

Components use the shared `Dialog`, `Menu`, `Popover`, `Tooltip`, `Toast`,
`SidePanel`, `DockedPanel`, `Toolbar`, `ActionBar`, `KeyboardHint` and form
primitives at the package root. New CSS lives in
`src/foundation/styles/overlays-toolbars.css` and uses `--obiter-*` tokens only.

See `docs/contracts/overlays-toolbars.md` for the full props, state, keyboard
and component contract.
