# Catalogue compositions

Whole screens are composition fixtures with invented data only. Grouped by
domain to match `src/react/domains/`:

- `shell/` — app shell, navigation and layout compositions
- `tables/` — sortable matters/documents tables, matrix review, chronology,
  provenance, model traces, time trail and review grid compositions
- `overlays/` — dialogs, menus, sheets, toolbars and review-bar compositions
- `controls/` — Group 4 controls and forms state catalogue
- `design-standard/` — page layout, cards, status labels, filters, responsive tables and authority map primitives
- `documents/` — document workspace, redaction and catalogue review workflow
- `research/` — search, legal sources, citation and verification screens
- `agent/` — agent conversation and evidence screens
- `settings/` — auth, account, organisation, matters and playbooks screens

Compositions never import application routers, API clients, auth, storage or
real document text. Reusable visual children live under `src/`.
