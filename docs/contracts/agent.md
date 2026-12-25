# Agent and Heilbron contracts

Group 10 provides the presentational Agent / Heilbron UI as
`@obiter/ui/agent` with `src/foundation/styles/agent.css`. All components are presentation plus
callbacks: streaming sockets, API calls, personal SQLite storage, router links
and model catalogues stay in the application.

## Retired `AnswerActions` — explicitly excluded

Local **Accept**, **Edit** and **Reject** answer buttons (`AnswerActions`) were
retired and removed from Heilbron completed answers. They are deliberately
**not** ported anywhere in `@obiter/ui/agent`, its CSS, contracts or
catalogue. Tests assert that no `AnswerActions` export exists and catalogue
fixtures contain no answer action buttons.

## Conversation turns, claims and outcomes

- `AgentWindowView` — law-only research window shell. Props:
  `sessionId`, `title`, `titleAs` (`h1` | `h2`, default `h1`), `headingAs`
  (`h1` | `h2`, default `h1`), `runs`, `activeRunId`, `loading`, `error`,
  `notFound`, `notFoundFallback`, `panelToggle`, `privacyNote`, `heading`,
  `subheading`, `composer`, `turnProps`, `renderTurn`, `className`. With no
  `sessionId` it renders the idle `AgentPresence`, "Ask Heilbron about the law
  of England and Wales", the law-only privacy statement and
  `MatterTextNote`. Loading uses `role="status"` "Loading conversation…";
  errors use `role="alert"`.
- `AgentConversation` — shared conversation thread. Props `sessionId`, `title`,
  `titleAs`, `runs`, `activeRunId`, `loading`, `error`, `notFound`,
  `notFoundFallback`, `composer`, `headerSlot`, `emptyState`, `turnProps`,
  `renderTurn`, `className`. Only the latest live run receives `live`; the
  composer is sticky in an existing session and a new run scrolls the thread
  end into view.
- `AgentTurn` — a single user goal plus Heilbron response. Props `run`, `live`,
  `presence`, `latestEvent`, `progress`, `draftText`, `steps`, `stepsOpen`,
  `verification`, `evidenceHref`, `claimHref`, `withheldQuotes`,
  `onOpenJudgment`, `className`. Completed turns render deliverables:
  prose/tables through `ClaimList`, `SearchRecord`, `RemovedClaims`,
  `AgentDiagram`, `DocumentChangeSet`, scope caveats and
  `InsufficientEvidenceNotice` when `stopReason="insufficient_evidence"`.
  Failed turns show actionable `FailureNotice` copy (limit exceeded, provider
  quota exhausted, or the server message). Refused and cancelled turns show
  their message. Waiting turns render `PendingApprovalNotice`. Live turns show
  an `aria-live="polite"` progress label with `formatRunProgressLabel`
  ("Waiting to start…", "Searching UK legal authorities…", "Reading judgment
  passages…", "Drafting legal analysis…", "Verifying citations and claims…")
  and streamed text under the label "Unverified draft". Optional research
  steps render in a native `<details>` disclosure using `AgentStepList`.
  Presence is `thinking`/`working` while live, `done` when completed, `stuck`
  on failure/refusal, `needs_approval` while waiting and `idle` when cancelled.
- `presenceForRun(run, latestEvent?)` — shared presence mapping; a tool
  `step_started` event switches `running` to `working`.
- `ClaimList`, `runClaims`, `claimNumbers` — claims render `quoted` (`<q>`),
  `paraphrase`, `inference` (labelled "Analysis: " with "Rests on claim n"
  links), `negative` and `framing` claims. `use="reported"` adds "Reported: ".
  Standalone quotes use a quoted block style. Each claim exposes citation
  buttons `Show evidence n: <label>` (`aria-expanded`, `aria-controls`) that
  toggle the inline `EvidencePanel`. Withheld quotations render
  `WithheldQuote` with "(quotation unavailable)".
- Claim checks (`#674` source-check states):
  - deterministic labels appear only when evidence is expanded: "Quote found
    word for word in source", "Citation matched to a served source", "Search
    completed without error";
  - supported model check appears only when expanded as "Model check by
    `<checker>`: supported";
  - `overstated` and `not_addressed` verdicts appear immediately as a
    `role="note"` warning with an `aria-hidden` warning icon and screen-reader
    "Warning: " prefix;
  - `model === null` with `modelCheckStatus="unconfirmed"` shows the failed
    source-check warning "Couldn't confirm the source supports this"
    immediately and after expanding;
  - `skipped` and `not_needed` checks, and older answers without a model check
    status, show no invented failure;
  - no claim check text says "verified" or "checked against the source".
- `AgentVerificationBanner` — answer/turn-level summary banner. Props `state`
  (`verified` | `partial` | `unverified` | `contradicted`), optional `title`,
  `detail`, `failedSourceChecks`, `className`. Role `status` with
  `data-state`; high-contrast icon plus text, never colour alone. A positive
  `failedSourceChecks` count shows "Source check failed" or
  "`n` source checks failed". Helpers `deriveVerificationState(run)` and
  `countFailedSourceChecks(run)` derive the outcome from claims, removed
  claims and failed searches.
- `SearchRecord` — `<div role="group" aria-label="Searches">` heading
  "Searched", scope line, query/scope/hit rows and "Search failed" warning
  with icon. Group role avoids duplicate `region` landmarks across turns.
- `RemovedClaims` — native `<details>` "Removed during checking (n)" with
  reasons in words: "No source supported it.", "A source contradicted it.",
  "It depended on a claim that was removed."
- `InsufficientEvidenceNotice`, `FailureNotice`, `DocumentChangeSet`,
  `PendingApprovalNotice`, `failureMessage` — successful insufficient-evidence
  notice, alert-tone failure copy, staged change counts and approval preview
  (`title (filename) · n sections · n words`, "Nothing has been written yet.
  Review and approve to apply.").
- `AgentStepList`, `StepIcon` — labelled step list (`aria-label`, default
  "Steps") with status icons: running spinner/in-progress, done, failed,
  refused; live empty runs show "Starting". Labels cover `search_corpus`,
  `get_paragraph`, `matter_documents`, `read_document_version` and the Heilbron
  session tools; dropped claims show "Dropped a sentence with no source" or
  "Cited a source it had not read". Timeline helpers include
  `agentTimelineRows`, `agentToolLabel`, `agentRunSummary`,
  `agentRunStatusLabel`, `agentRunStatusTone`, `agentStopReasonLabel`,
  `formatDuration` and `formatRunProgressLabel`.

## Evidence

- `evidenceLabel(evidence)` — stable accessible label for corpus/case-law
  paragraphs, legislation provisions, document spans, searches and MCP results.
- `EvidenceLink` — renders an anchor when `href` is supplied, a button when
  `onOpen` is supplied, otherwise a plain span. No router dependency.
- `EvidencePanel` — labelled `group` ("Evidence: `<label>`") with evidence
  detail: case-law excerpt, paragraph, court (readable court codes such as
  `ewhc-kb` → "King's Bench Division"), formatted decision date (`14 Feb 2025`),
  speaker, passage type, treatment state/note; corpus paragraph/citation;
  legislation provision, currency and currency-check state; document name,
  character range and excerpt; search query/scope/hits/failed/complete; MCP
  summary. Optional `onOpenJudgment` callback or `evidenceHref`.
- `courtLabel`, `formatDecisionDate` helpers and `CaseLawEvidenceItem` type.
- `WithheldQuote` — reference label "Judgment/citation, paragraph n" as a link
  when `href` is provided, with a "(quotation unavailable)" note.

## Composer, model and thinking controls

- `AgentComposer` — textarea and controls. Props: `models`; controlled or
  default `modelId`, `thinking`, `safeEgress`, `value`; callbacks
  `onModelChange`, `onSafeEgressChange`, `onValueChange`, `onSubmit`; `live`,
  `busy`, `disabled`, `modelsLoading`, `modelsError`, `error`, `conflict`,
  `matterId`, `matterName`, `attachedDocumentName`, `onRemoveDocument`,
  `showStarters`, `starters`, `placeholder`, `className`. The hidden label
  "Message" names the textarea; `aria-maxlength` comes from
  `AGENT_GOAL_MAX_LENGTH = 2000`; textarea grows up to 192px. Enter submits
  unless Shift is held or IME composition is active. Send is labelled "Send",
  disabled while empty/live/unavailable and shows a spinner while busy/live.
  Live runs disable input and show "Wait for the current answer before sending
  another message." (visible in law-only chat, screen-reader-only inside a
  matter). Safe mode defaults on, exposes `aria-pressed`, label "Safe" /
  "Safe off" and a full explanation in `title`. Matter/document scope chips
  appear when supplied and document chip has "Remove `<name>`". Starters fill
  the editor. Error messages use `role="alert"`; `conflict` shows "An answer
  is already in progress. Wait for it to finish, then try again." Missing
  models show "Loading models…", the supplied error or "Set up a model and API
  key in Settings → Agent.".
- `AgentModelControls` — pill trigger showing short model label and thinking
  level ("Sonnet 5.5 · Medium"), optional "Local" badge for Ollama. Opens a
  Popover (`aria-label="Model and thinking"`) with a model radio group sorted
  with Obiter first then group name, selected check icon, and a divider plus
  `ThinkingChoice` when the model offers thinking. Arrow keys/Home/End move
  and select within both radio groups; picking a model closes the popover while
  changing thinking keeps it open. Disabled state exposes disabled controls.
- `ThinkingChoice` — `role="radiogroup"` with `role="radio"` buttons, selected
  filled style, disabled/opacity state, Arrow/Home/End focus-and-select
  behaviour. Helpers in `agent-models.ts`: `shortModelLabel`, `thinkingName`,
  `thinkingPillLabel`, `thinkingFooterLabel`, `offersThinking`,
  `thinkingForModel`, `conversationTitle`.

## History, panel, runs and Word add-in

- `AgentContents` — `<nav aria-label="Conversations">` with "New conversation",
  loading status, error alert, empty label, and groups "Today",
  "Previous 7 days", "Older". Session rows show title and relative time
  (`Just now`, `nm ago`, `nh ago`, `nd ago`), `aria-current="page"` on the
  active conversation, and callbacks/hrefs instead of router state. Helpers:
  `groupConversationSummaries`, `relativeTime`, `AGENT_CONVERSATION_GROUPS`.
- `AgentPanel` — matter-scoped panel with presence, "New conversation", "Open
  in full view", `MatterChip`/`DocumentChip` scope chips, idle "Ask Heilbron
  about this matter" heading, privacy note, conversation/loading/error states,
  `RunsList` and optional `AgentRunView`. Props include `matterId`,
  `matterName`, `documentName`, `includeDocument`, `onRemoveDocument`,
  `presence`, `sessionId`, `onNewConversation`, `fullViewHref`,
  `onOpenFullView`, `runs`, `activeRunId`, `loading`, `error`, `conversation`,
  `composer`, `turnProps`, `renderTurn`, `privacyNote`,
  `matterTextNoteProps`, earlier-run props, `onOpenSettings`, `evidenceHref`.
- `AgentPanelToggle`, `AgentPanelContext`, `useAgentPanel`,
  `AgentPanelContextValue`, `AgentPanelPrompt` — context-driven panel toggle
  with `aria-label` "Hide/Show agent panel", `aria-expanded`,
  `aria-controls` (default `app-shell-right-slot`), tooltip and shortcut hint.
  Context value carries `open`, `toggle`, optional `openWithPrompt`,
  `pendingPrompt` and `consumePendingPrompt`; apps own the open state and
  prompt queue.
- `MatterChip`, `DocumentChip`, `MatterTextNote` — scope chips and the
  privacy-boundary note. `MatterTextNote` renders the model-unconfigured,
  law-only (nothing), local Ollama zero-egress, matter-text-to-model,
  document-attached-not-sent and default provider messages from props; it
  never reads settings or network state.
- `RunsList` — role `group` labelled "Earlier runs" with loading skeleton, error alert,
  goal, status Badge (`success`/`danger`/`warning`/`info`/`neutral`),
  UK-formatted timestamp and selection callback.
- `AgentRunView` — legacy run view with optional loading skeleton, error
  alert, goal, polite summary ("Waiting to start", "Working · read n sources",
  "Worked for 12s · read 1 source"), `AgentStepList`, "Cancel run" button while
  live, and completed/failed/cancelled/refused outcomes. Refused runs show the
  message and missing setting with a "Settings" callback. Completed answers
  show sentences with evidence citations, dropped-sentence note and numbered
  sources with document excerpts.
- `WordAddinAgentTab` — Word add-in "Agent" section: labelled prompt textarea,
  "Ask Agent"/"Drafting suggestion…" button disabled when busy, no matter or
  empty prompt, error alert, user/assistant messages, "Apply all (n) as
  tracked changes" when multiple edits exist, proposed redlines with
  strike-through old text and new text, "Apply as tracked change"/"Applied"/
  "Applying…" buttons, "Jump to clause" and the applied note "Applied as a
  native Word tracked change." Word host adapter calls stay in the app.
- `AgentContents` and `AgentPanel` accept `className`; all components keep
  native attributes where applicable.

## Diagram

- `AgentDiagram` — interactive SVG hierarchy/rich diagram block (root `role="group"` labelled with the title, details `role="group"` "Diagram details"). Props `block`,
  `run` context (`id`, `matterId`, `evidence`), `fullHeight`, `className`,
  `evidenceHref`, `onOpenJudgment`. Header shows title and
  "`n` nodes · `m` edges"; controls Zoom in, Zoom out and Reset; group filter
  buttons use `aria-pressed`; nodes are focusable `role="button"` SVG groups with
  `aria-pressed`, Enter/Space activation and an accessible name from their
  visible label and subtitle; connector edges merge
  incoming relations ("applied by", "followed by", "cited by", etc.) and show
  reasoning notes with quotes split from prose. The details `<aside>` shows
  selected node/connector detail, numbered/badged details and linked
  `EvidencePanel`s. `fullHeight` adds wheel zoom and a dark/aside scroll
  layout. Layout helpers `layoutDiagram`, `mergeConnectors`,
  `truncateDiagramText`, `PositionedNode`, `MergedConnector` are exported
  React-free.

## Accessibility, CSS and responsive contract

- Visually hidden text uses `.ob-sr`; live progress uses
  `aria-live="polite"`; warnings use `role="note"` with an icon and hidden
  "Warning: " prefix; errors use `role="alert"`; verification banners use
  `role="status"` with text, icon and border, not colour alone.
- Focus-visible outlines use `--obiter-ring` on links, buttons, rows, composer
  controls, model options and diagram filters; diagram nodes receive a focus
  stroke on their rect.
- CSS lives in `src/foundation/styles/agent.css` (imported by
  `src/foundation/styles.css`) using only `--obiter-*` tokens and `.ob-agent-*`
  classes, with light/dark token support. Layouts stack below 860px/900px in
  the catalogue; diagrams switch to a single column, conversation views stay
  free of page-level horizontal overflow, and the composer remains usable
  narrow. Coarse pointers get 44px minimum touch targets on primary controls.
  `prefers-reduced-motion` removes the streaming dot pulse, pulse animations
  and transitions. Print inherits the shared print rules; no component relies
  on fixed pixel colours.
- Catalogue: `catalogue/compositions/agent/agent.tsx` demonstrates
  conversation turns (verified and contradicted), tool/step disclosure,
  failed source checks, streaming/unverified draft, empty and error/refused
  states, composer scope/model controls, history sidebar, verification state
  gallery, matter panel and Word add-in. Fixtures are invented UK legal
  examples only (`Foxglove Logistics Ltd v Harrowgate HA [2026] EWHC 114
(Synthetic)`).

## Licence and modifications

Elastic License 2.0 (`LICENSE`). Tailwind utility classes were rewritten to
plain `.ob-agent-*` CSS on `--obiter-*` tokens; React Query, TanStack Router,
personal encrypted store, API/streaming hooks, personal case-law quote tokens
and Word host adapter were removed in favour of props and callbacks. The
verification banner, `titleAs`/`headingAs` heading-level props, composer scope
chips, arrow-key radio navigation, native step disclosure and standalone
verification helpers are presentation-only additions for the shared library;
catalogue and test fixtures are synthetic.
