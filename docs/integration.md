# Integrator guide

`@obiter/ui` is presentation-only. It contains no auth, storage, network,
legal reasoning or redaction decision logic. Applications own domain state,
authorisation and persistence.

## Imports

```ts
import '@obiter/ui/tokens.css'
import '@obiter/ui/fonts.css'
import {
  ActionBar,
  Button,
  DocumentCompare,
  DocumentMark,
  DocumentSheet,
  RedactionBar,
  ReviewList,
  ReviewListRow,
  SidePanel,
  Toolbar,
  UndoRedoControls,
} from '@obiter/ui'
import { EyeSlash, Lock, X } from '@obiter/ui/icons'
```

The package root also imports component styles and tokens, so importing
`@obiter/ui` alone styles the components. `@obiter/ui/styles.css` is available
for explicit CSS-only entry points. `@obiter/ui/tailwind.css` remains a
compatibility export for consumers that still use Tailwind and the legacy
`@theme` mappings. `@obiter/ui/icons` is tree-shakable; import only the icons
you need. Subpaths `./person-name`, `./agent-presence`, `./brand/*` and
`./icons/shell` match the existing Obiter package exports.

## Document review pattern

Use `DocumentCompare` for single and comparison views. Pass `canCompare` only
from server-verified authorisation and do not construct an original node when
comparison is unavailable:

```tsx
<DocumentCompare
  canCompare={authorisedReviewer}
  mode={view}
  onModeChange={setView}
  originalLabel="Original"
  originalMeta="Version 2 of 4 · Authorised reviewers only"
  redactedLabel="Redacted copy"
  redactedMeta="Live preview · not exported"
  original={authorisedReviewer ? <OriginalDocument /> : null}
  redacted={<SanitisedDocument />}
/>
```

`DocumentCompare` never mounts the original when `canCompare` is false or when
the selected view is the redacted copy. In compact layouts it shows one
document at a time, defaulting to the redacted copy unless the initial view is
explicitly `original`. Linking scroll and shared zoom are built in.

Compose document surfaces with `DocumentSheet`, `DocumentMark` and
`RedactionBar`:

```tsx
<DocumentSheet label="Original under review">
  <p>
    I,{' '}
    <DocumentMark
      category="Person name"
      state="pending"
      selected={selectedId === item.id}
      onClick={() => setSelectedId(item.id)}
    >
      {item.text}
    </DocumentMark>
    , will say as follows.
  </p>
  <p>
    Redacted output: <RedactionBar label="Address redacted" />
  </p>
</DocumentSheet>
```

- `state`: `pending | redacted | kept | pseudonymised | error`. Each state also
  uses a distinct border pattern and adds the state to the accessible name.
- `RedactionBar` renders no original text; pass only a non-sensitive label.
- Configure category colours with `--ob-mark-bg` and `--ob-mark-ink`, or reuse
  the `--obiter-span-*` tokens.

## One primary action per state

Use `ActionBar` at the bottom edge of the document for the selected item or
the current state's single primary action:

```tsx
<ActionBar
  label="Decision for selected item"
  context={<p>{selected.text}</p>}
  status="Check the surrounding words before deciding."
  navigation={previousNextControls}
  secondary={
    <Button variant="secondary" size="sm">
      Keep visible
    </Button>
  }
  primary={
    <Button variant="primary" size="sm">
      Redact
    </Button>
  }
/>
```

When review is complete, replace the contextual actions with the single export
action. Use `Dialog` for the export gate and require the whole-document
checkbox before enabling export. Keep loading, failed detection and unsupported
states in the same document frame with `Notice` and `ProgressBar`.

## Secondary details and navigation

Put filters, technical details and audit history in `SidePanel`, using
`SegmentedControl` for on-demand filters and `ReviewList` / `ReviewListRow` for
the item list. Keyboard arrows move through options. In finished views, the
audit panel must not list original redacted text.

Use `Toolbar`, `ToolbarGroup`, `ToolbarDivider`, `ToolbarSpacer`,
`UndoRedoControls` and `ZoomControls` for compact document chrome. Toolbar
arrow keys, Home and End move between enabled controls and skip disabled ones.
`SplitPane` provides a focusable separator with Arrow/Shift+Arrow, Home/End,
PageUp/PageDown, double-click reset and compact stacking.

## Controls and forms

Group 4 controls share the same plain CSS and token contract. Import them
from `@obiter/ui` (plus `@obiter/ui/documents` for `RedactionModelPicker` and
`@obiter/ui/settings` for `AuthCardShell`):

```tsx
import {
  DropZone,
  ErrorNotice,
  FieldRow,
  PasswordField,
  PolicySwitch,
  ReadOnlyField,
  Textarea,
  UploadButton,
} from '@obiter/ui'
import { RedactionModelPicker } from '@obiter/ui/documents'
import { AuthCardShell } from '@obiter/ui/settings'
```

`Input`, `Textarea`, `PasswordField` and `Select` expose `error`/`invalid`
states with `aria-invalid` and described-by hints. `PolicySwitch` combines a
labelled `Switch` with optional status `LockBadge`, `DropZone`/`UploadButton`
pass selected files to an `onFiles` callback, and `RedactionModelPicker`
receives models and runtime state from the application. None of these
components submit forms, upload files, probe WebGPU or store data. See
[docs/contracts/controls-forms.md](contracts/controls-forms.md).

## Theme hooks

```tsx
import {
  ThemeToggle,
  THEME_STORAGE_KEY,
  applyAppTheme,
  setAppTheme,
  useAppTheme,
  useThemeChoice,
} from '@obiter/ui'
```

Themes are applied with `data-theme="light" | "dark"` on `<html>` and persisted
under `obiter.theme.v2`. `useAppTheme`, `setAppTheme`, `useThemeChoice` and
`THEME_STORAGE_KEY` match the existing Obiter app-shell names; `useTheme` and
`setTheme` are aliases. Call `applyAppTheme` before first paint in SSR or
browser entry points.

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

The package has no `workspace:` or `file:` dependencies and only references
published npm packages; a fresh `bun install` works without a monorepo. Import
the package, tokens, fonts and icons as described above. Pin a commit or tag
and update deliberately; keep the consuming app's React 19 version compatible
with the peer dependency. `tailwindcss` 4 is an optional peer, needed only when
importing `@obiter/ui/tailwind.css`. When using Tailwind utilities alongside the
plain component CSS, put this package's CSS in a layer below Tailwind's
utilities so overrides behave predictably.

## Stable integration example

See [`examples/redact-integration.tsx`](../examples/redact-integration.tsx) for
a typechecked composition showing the document-first review screen with
comparison gating, document marks, a contextual action bar and an on-demand
details panel. It uses only `@obiter/ui` and React, with synthetic data.

## Agent / Heilbron surface

Import the presentation-only Agent UI from `@obiter/ui/agent`; its styles are
included by `@obiter/ui/styles.css` / `@obiter/ui`:

```ts
import '@obiter/ui/tokens.css'
import '@obiter/ui/fonts.css'
import {
  AgentComposer,
  AgentContents,
  AgentTurn,
  AgentWindowView,
  AgentVerificationBanner,
} from '@obiter/ui/agent'
```

Pass synthetic or app-owned data through props. Streaming sockets, model
catalogues, conversation history, evidence links, settings and Word host
calls stay in the application. Local Accept/Edit/Reject answer actions
(`AnswerActions`) were retired and are not part of the shared surface. See
[docs/contracts/agent.md](contracts/agent.md) for props, states and
accessibility details.

## Overlays and toolbars

Group 5 dialogs, menus, toolbars, toasts and review bars are available from
`@obiter/ui/overlays`:

```ts
import '@obiter/ui/styles.css'
import {
  ConflictCheckDialog,
  ContextualBar,
  PdfWorkspaceToolbar,
  WelcomeGuideDialog,
} from '@obiter/ui/overlays'
```

They are presentation-only: supply callbacks such as `onCheck`, `onFinalize`,
`onLeave` and `onDecide`; auth, queries, entitlements and redaction decisions
stay in the application. Plain CSS lives in
`src/foundation/styles/overlays-toolbars.css` on `--obiter-*` tokens. See
`docs/contracts/overlays-toolbars.md`.
