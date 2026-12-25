# Component contracts

Each contract records the presentation contract for one component or family so
consumers and implementations stay aligned:

- purpose and anatomy (element/role, heading level, icon slots);
- props/attributes and defaults, including `className` and native passthrough;
- controlled/uncontrolled state and callback signatures;
- visual states (default, hover, focus-visible, active/pressed, selected,
  disabled, loading, error/invalid, empty, read-only/locked, light/dark,
  coarse pointer/touch, reduced motion, print/forced colours where relevant);
- keyboard and focus contract (tab order, arrows/Home/End, Escape, Enter/Space,
  shortcuts, focus return, roving tabindex, aria attributes);
- accessibility contract (role, name, live regions, decorative icons, contrast,
  non-colour cues);
- CSS contract (classes, tokens, required state attributes, layout assumptions,
  stacking/portal/top-layer behaviour);
- data boundary (presentation-only props; app owns auth/network/loading/legal
  decisions; synthetic examples only);
- licence and modifications.

- [controls-forms.md](controls-forms.md) — Group 4 shared controls, fields, validation, policy switches, lock badges, uploads, workspace header, auth card shell and model picker.
- [overlays-toolbars.md](overlays-toolbars.md) — Group 5 dialogs, drawers, menus, popovers, tooltips, toasts, command bars, floating toolbars and redaction/review bars.
- [tables-grids.md](tables-grids.md) — Group 6 sortable matters/documents tables, matrix review, chronology, provenance, model traces, time trail, playbooks and review grid contracts.
- [search-citations.md](search-citations.md) — Group 7 search, authority map, source actions, judgment/legislation readers and verification/evidence components.
- [documents-redaction.md](documents-redaction.md) — Group 8 document viewer/desk, redaction workspace, spans/marks, runs/versions/model picker, finalise/save/share and print guard.
- [agent.md](agent.md) — Group 10 Agent / Heilbron conversation, claims, evidence, verification states, composer, history, diagram, panel, runs and Word add-in (`AnswerActions` retired and excluded).
- [settings-appshell.md](settings-appshell.md) — Group 11 settings sections, auth/access screens, onboarding, home, matters, playbooks and governed integrations.
- [shell-layout.md](shell-layout.md) — Group 2 layout, contents, page scaffold, right slot and shell state contracts.
- [shell-navigation.md](shell-navigation.md) — Group 2 sidebar, rows, account menu and shortcut contracts.
- [shell-tabs-splits.md](shell-tabs-splits.md) — Group 2 matter tabs, split pane and split side contracts.
