# React domains

Product UI grouped by domain:

- `documents/` — document workspace and redaction (`@obiter/ui/documents`)
- `research/` — search, citations, verification (`@obiter/ui/research`)
- `agent/` — agent panel and conversation UI (`@obiter/ui/agent`)
- `settings/` — auth, account, organisation and settings (`@obiter/ui/settings`)

Add the matching `package.json` subpath export when a domain folder is created.
Domain code imports shared primitives from `../primitives/` (or the package
root) and React-free assets from `../../foundation/`.
