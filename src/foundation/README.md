# Foundation (framework-free)

This folder is the React-free layer shared by React components and other
consumers. It must not import React or any UI framework.

- `tokens.css` — `--obiter-*` tokens, light/dark themes, status, category and
  chart colours.
- `fonts.css` — fontsource imports for Inter and IBM Plex Mono; `fonts/LICENSE.md`
  records the OFL 1.1 sources.
- `styles/` — plain component CSS (`base`, `controls`, `forms`, `overlays`,
  `overlays-toolbars`, `document`, `documents`, `redaction`, `review`, `shell`,
  `tables`, `research`, `agent-presence`, `agent`, `settings`) built on the
  tokens. `forms.css` holds textarea, field, validation, policy, upload,
  workspace header, auth card and model picker styles; `overlays-toolbars.css`
  holds dialog, drawer, menu, toolbar and bar styles; `tables.css` holds tables,
  matrices, chronology, provenance, traces, playbooks and review grids;
  `research.css` holds search, citation, reader and verification/evidence
  styles; `documents.css` and `redaction.css` hold document/desk shells, paper
  surfaces, PDF/text page marks and overlays, finalise/share and print guards;
  `agent.css` holds conversation, claim, evidence, composer, diagram and panel
  styles; `settings.css` holds settings sections, auth/access screens,
  onboarding, home, matters, playbooks and integration styles.
- `styles.css` — component CSS entry point (imports tokens and component CSS).
- `print.css`, `tailwind.css` — print rules and the optional Tailwind 4 `@theme`
  compatibility mapping.
- `brand/` — Obiter mark, wordmark, favicon, 28-file PNG ladder and the Redact
  icon. Copy files unchanged; never redraw the logo.
- `icons/` — per-icon Phosphor path data (MIT) consumed by the React wrappers in
  `src/react/icons/`. See `THIRD_PARTY_NOTICES.md` for the licence text.
