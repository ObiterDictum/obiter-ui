# @obiter/ui

Shared Obiter design tokens, accessible React components and document-first
interaction patterns for web, desktop and redaction interfaces.

UI owns presentation only. Authentication, storage, network, document and
redaction decision semantics stay in the application.

## Quick start

Requires Bun. Playwright browser installation is only needed for the browser
tests.

```bash
bun install
bun run catalogue                 # serve http://127.0.0.1:4173
bun run typecheck
bun run test                      # unit, accessibility and tree-shaking tests
bun run build                     # catalogue bundle + library declarations
bun run format:check
bun run leak-check                # public-repo, path and synthetic-fixture guard
bun run test:e2e                  # Playwright chromium + mobile projects
bun run verify                    # typecheck, unit tests, build and e2e
```

If Playwright browsers are missing on a fresh machine, run
`./node_modules/.bin/playwright install chromium` once.

## Exports

| Export                              | Purpose                                                                                               |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `@obiter/ui`                        | Components, theme hooks and helpers; imports tokens and component CSS                                 |
| `@obiter/ui/tokens.css`             | Light/dark `--obiter-*` tokens, status colours and 15 category colours                                |
| `@obiter/ui/fonts.css`              | Self-hosted Inter and IBM Plex Mono Latin subsets                                                     |
| `@obiter/ui/styles.css`             | Component CSS entry point (imports tokens)                                                            |
| `@obiter/ui/tailwind.css`           | Optional Tailwind 4 `@theme` compatibility mapping                                                    |
| `@obiter/ui/testing/overflow-check` | Shared overflow checker for Playwright layouts (`expectNoOverflow`, `findOverflow`, `overflowReport`) |
| `@obiter/ui/icons`                  | Tree-shakable icon set with existing names and props                                                  |
| `@obiter/ui/icons/shell`            | Shell icon subset                                                                                     |
| `@obiter/ui/person-name`            | Existing person-name helpers                                                                          |
| `@obiter/ui/agent-presence`         | Agent presence indicator                                                                              |
| `@obiter/ui/brand/*`                | Obiter brand assets                                                                                   |
| `@obiter/ui/shell`                  | Presentational app-shell navigation, layout, tabs, splits and states                                  |
| `@obiter/ui/settings`               | Settings sections, auth screens, onboarding, home, matters and playbooks                              |
| `@obiter/ui/agent`                  | Presentational Agent / Heilbron conversation, claims, evidence and composer UI                        |
| `@obiter/ui/tables`                 | Tables, data lists, matrix review, chronology, provenance, traces, playbooks and review grids         |
| `@obiter/ui/overlays`               | Group 5 dialogs, drawers, menus, toolbars, toasts and review bars                                     |
| `@obiter/ui/research`               | Search, citations, judgment/legislation readers, verification/evidence                                |
| `@obiter/ui/documents`              | Document viewer/desk shells, redaction workspace, runs, finalise/share                                |

Existing Obiter names and props are preserved for `Button`, `Input`, `Select`,
`DatePicker`, `Switch`, `Tabs`, `Dialog`, `Menu`, `ContextMenu`, `Popover`,
`ToastProvider`, `EmptyState`, `Skeleton`, `ProgressBar`, `Table`, `ListRow`,
`SidePanel`, `DockedPanel`, `StatusDot`, `Badge`, `Card`, `PersonName`,
`KeyboardHint`, `ObiterMark` and `AgentPresence`.

Shared primitives for document-first workflows:

- `IconButton`, `Toolbar` / `ToolbarGroup` / `ToolbarDivider` / `ToolbarSpacer`
- `Tooltip`, `SegmentedControl`, `UndoRedoControls`, `ZoomControls`
- `ReviewList`, `ReviewListRow`, `SplitPane`, `Notice`, `ActionBar`
- `DocumentSheet`, `DocumentPageNumber`, `DocumentMark`, `RedactionBar`
- `DocumentCompare` (authorised comparison, linked scroll/zoom, compact toggle)
- `PageContainer`, `PageHeader`, `FilterRow`, `FilterOption`, `ResponsiveTable`
- `StatusLabel` (with `StatusDot` alias) and `cardClassName`
- `AuthorityCard`, `RelationshipConnectorLabel`, `TreatmentStatusBadge`
- `ThemeToggle`, `useAppTheme`, `useThemeChoice`, `setAppTheme`,
  `applyAppTheme`, `THEME_STORAGE_KEY`, `useMediaQuery`

Domain surfaces are available from their subpaths:

- `@obiter/ui/shell` — app-shell frame, sidebars, title bars, tabs, splits,
  contents panels, command palette, menus, right slot and shell states.
- `@obiter/ui/settings` — settings sections, auth/access screens, onboarding,
  home, matters, playbooks and governed integrations.
- `@obiter/ui/agent` — Agent / Heilbron conversation turns, claims, evidence,
  composer, history, diagrams, panel and Word add-in tab.
- `@obiter/ui/tables` — sortable matters/documents tables, matrix review,
  chronology, audit timeline, provenance, model traces, time trail, playbooks
  and review grids.
- `@obiter/ui/overlays` — dialogs, drawers, menus, toolbars, toasts,
  confirmation gates, review bars and redaction contextual bars.
- `@obiter/ui/research` — search chrome/results/preview, judgment and
  legislation readers, authority map, source actions and verification UI.
- `@obiter/ui/documents` — document desk shells, redaction workspace, runs and
  versions, model picker, finalise/share output and PDF/text page states.

Components take props and callbacks only. Auth, network, routing, persistence,
detection and legal-disclosure decisions stay in the application. See
[docs/contracts/README.md](docs/contracts/README.md) for the per-component
contracts.

## Repository layout

- `src/foundation/` — React-free tokens, plain CSS, fonts, brand assets and
  Phosphor icon path data shared by React wrappers and other consumers.
- `src/react/` — React components: root primitives, `shell/` navigation and
  layout, `overlays/` dialogs, menus, toolbars and review bars, `tables/`
  tables and review grids, icon wrappers and per-domain product UI under
  `domains/`.
- `catalogue/compositions/` — whole-screen composition fixtures grouped by
  domain with invented data only.
- `docs/contracts/` — per-component props, states, keyboard, accessibility and
  licence notes.
- `examples/redact-integration.tsx` — typechecked document review composition.
- `scripts/` — catalogue build/serve and leak-check tooling.

## Document-first pattern

The catalogue demonstrates the standard end to end:

1. Open the document with one primary action: **Redact this document**.
2. Review directly on the page. One contextual action bar carries the selected
   item, secondary **Keep visible** and primary **Redact**.
3. Undo/redo decisions in place; version and authorisation labels stay clear.
4. When every item is decided, the primary action becomes **Export redacted
   copy** behind a confirmation gate that requires a whole-document check and
   preserves safety warnings.
5. The finished-copy view keeps the sanitised document large and in place,
   shows a quiet completion state, offers download as the primary action and
   keeps save, audit details and another version secondary.
6. Comparison is opt-in for authorised reviewers only, with linked scroll and
   zoom. When `canCompare` is false, the original is never mounted in the DOM.

Catalogue fixtures are synthetic and safe to change. No real documents, client
data, private corpus or model checkpoints are used.

## Consumption

Consume this package as a pinned git dependency or workspace submodule; never
commit an absolute checkout path.

```json
{
  "dependencies": {
    "@obiter/ui": "github:ObiterDictum/obiter-ui#<pinned-commit>"
  }
}
```

```tsx
import '@obiter/ui/tokens.css'
import '@obiter/ui/fonts.css'
import { Button, DocumentCompare } from '@obiter/ui'
import { Lock } from '@obiter/ui/icons'
```

The package has no unpublished `@obiter/*`, `workspace:` or `file:`
dependencies, so a fresh `bun install` works without a monorepo. Keep the
consuming app on a compatible React 19 version; `react` and `react-dom` are
peer dependencies. `tailwindcss` 4 is an optional peer used only by
`@obiter/ui/tailwind.css`. When combining the plain component CSS with Tailwind
utilities, place this package's CSS in a layer below Tailwind's utilities so
utility overrides take effect, then compare rendered screens. See
[docs/integration.md](docs/integration.md) for integration guidance and
[examples/redact-integration.tsx](examples/redact-integration.tsx) for a
typechecked composition.

## Licence

Source-available under the Elastic License 2.0 (`LICENSE`). It is not open
source. The Elastic License 2.0 does not grant rights to use the Obiter name or
logo; the included brand assets are provided only for use in Obiter interfaces.
Third-party notices, including the full MIT licence for the Phosphor icon
paths and a summary of the font package licences with canonical OFL 1.1 links,
are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Provenance and
synthetic fixture notes are in [PROVENANCE.md](PROVENANCE.md).

## Documentation

- [docs/standards.md](docs/standards.md) — visual and interaction checklist
- [docs/integration.md](docs/integration.md) — component usage and consumption
- [docs/contracts/README.md](docs/contracts/README.md) — component contracts
- [PROVENANCE.md](PROVENANCE.md) — origin, licences and synthetic fixtures
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) — third-party licences

Automated tests verify rendering, package exports, contrast tokens, keyboard
behaviour, reduced motion, touch targets, tree-shaking and automated axe checks.
They support the design target but do not by themselves establish WCAG 2.2 AA
conformance; visual inspection and manual assistive-technology testing remain
necessary.

## Known gaps and next steps

- `@obiter/ui` stops at presentation; consumers supply real detection state,
  authorisation from the server, document rendering and persistence.
- The catalogue uses a synthetic text download to prove sanitised output; real
  DOCX/PDF byte generation stays in the consuming application.
- `cn` retains `tailwind-merge` compatibility for existing consumers, which adds
  to the Button-only bundle; replace it only if legacy class-merging behaviour
  is no longer needed.
- `@obiter/ui/tailwind.css` is a compatibility bridge; new consumers should use
  the plain component CSS and tokens directly.
- Manual screen-reader testing and full 200% browser-zoom review across Windows
  High Contrast and forced-colours modes should be repeated before release.
