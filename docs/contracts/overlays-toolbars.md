# Overlays and toolbars contracts

Group 5 presentational components on `@obiter/ui/overlays`. Props and
callbacks only: authentication, queries, entitlements, document models,
router navigation, clipboard fallbacks where supplied and redaction decisions
stay in the application. All classes live in
`src/foundation/styles/overlays-toolbars.css` (imported by
`src/foundation/styles.css`) and use `--obiter-*` tokens only.

The subpath also re-exports the unchanged Group 5 primitives from the package
root: `Dialog` family, `Menu` family, `ContextMenu` family, `Popover` family,
`Tooltip` family, `ToastProvider`/`Toaster`/`useToast`, `KeyboardHint`,
`Toolbar` family, `UndoRedoControls`, `ZoomControls`, `ActionBar`, `SplitPane`,
`SidePanel` and `DockedPanel`. `ReviewZoomControls` is replaced by the shared
`ZoomControls`; no new component is needed. `AnswerActions` is retired and
excluded.

## Shared conventions

- Every modal uses the shared `Dialog` primitive: `role=dialog`, focus trap,
  initial focus, `Escape` dismissal (unless a pending/required state cancels
  it), focus restoration and `aria-labelledby`/`aria-describedby` from
  `DialogTitle`/`DialogDescription`. Form errors use `role=alert`; success
  states use `role=status`.
- Inputs, selects and buttons use the shared `Input`, `Select` and `Button`
  primitives. Pending actions use `loading`/`disabled` and never close the
  dialog while a request is in flight (unless the dialog is confirmation-only
  and the caller controls it).
- `className` is accepted only where noted by component props; wrappers are
  plain CSS classes prefixed `ob-`.
- Focus-visible outlines use `--obiter-ring`. Reduced-motion media query
  removes non-essential transitions. Coarse-pointer media query raises
  interactive controls to at least 44px where they are not already.
- Timestamps are formatted by a small `en-GB` formatter; callers can inject
  `formatDateTime`/`formatStamp` for locale or test determinism.
- Typed callback errors are shown in place when a component catches them;
  rejected promises never leave a dialog in an indefinite busy state.

## Document and workspace dialogs

### `DocumentNameDialog` / `NewDocumentDialog`

- Props: `open`, `onOpenChange`, `title`, `description`, `submitLabel`,
  `initialName`, optional `extension`, `onSubmit(name) => Promise<void>|void`.
  `NewDocumentDialog` wraps it with title "New document", description, label
  "Create", initial name "Untitled document" and `extension="docx"`.
- Anatomy: small `Dialog`, title, description, form with `Input label="Name"`
  (extension shown as trailing suffix), inline validation error, `DialogFooter`
  Cancel/Submit and `DialogCloseButton`.
- Validation: `checkDocumentName` trims, removes a matching `.extension`
  suffix, requires 1–200 characters and rejects `/`, `\` and control
  characters. Errors are local and clear on edit. Rejecting `onSubmit` shows
  its message.
- Keyboard: initial focus selects the name; Enter submits; Escape/Cancel close
  through Dialog. Exports `DOCUMENT_NAME_MAX_LENGTH`, `DEFAULT_DOCUMENT_NAME`,
  `checkDocumentName` and `DocumentNameCheck`.

### `FeedbackDialog`

- Props: `onClose`, optional `onSubmit(payload)`, plus optional `pagePath`,
  `appVersion`, `platform` defaults. Payload includes `kind`, `message`,
  `includePage` and optional context fields only when `includePage` is true.
- States: editing, sending (buttons disabled, submit reads "Sending…"),
  sent (`role=status` thanks message and Close), error (`role=alert`, stays
  editable). Message counter `n / 4,000`; message required; optional page
  context checkbox. Send disabled while message is blank.
- Anatomy: medium `Dialog`, title/description, `Select` label "Kind",
  textarea `aria-label="Message"` with `aria-describedby` counter, context
  checkbox, buttons. Escape is ignored while sending.

### `DeleteDocumentDialog` (`matter-tab-actions.tsx`)

- Props: optional `documentName`, `onClose`, `onDelete()` and optional
  `onDeleted()`. Confirmation dialog with "Delete document" danger action and
  Cancel. On rejection the error stays in a `role=alert` and the dialog stays
  open; on success calls `onDeleted` then `onClose`. Escape/Cancel ignored while
  deleting.

### `RequiredUpdateDialog` / `AppUpdateNotice`

- `RequiredUpdateDialog`: `required`, `saving`, `saveFailed`, `onUpdate`,
  `onClose`. Required dialogs cancel Escape/outside dismissal; non-required
  dialogs close on Escape. Saving disables and labels "Saving your work…";
  `saveFailed` adds a `role=alert` explaining that the update waits until work
  is saved.
- `AppUpdateNotice`: `ready`, `platform` (`web|desktop`), `required`, `saving`,
  `saveFailed`, `onUpdate`, optional `onClose`. Returns `null` when not ready;
  shows the small brand-style update button ("Reload to update" or "Restart to
  update", "Saving…") or renders `RequiredUpdateDialog` for required/failed
  save states.

### `WelcomeGuideDialog`

- Props: `open`, `onOpenChange`, `steps: WelcomeStep[]` (`id`, `title`, optional
  `art`, `body`), optional `initialStep`, `onMarkSeen`, `onFinish`.
- Anatomy: medium `Dialog`, close button, optional art tile, live step count
  "Step n of m", title/body, dot step buttons with `aria-current="step"` and
  `aria-label="Step n: title"`, Skip/Back/Next or Get started.
- Keyboard: ArrowLeft/ArrowRight (ignoring modifier keys) move between steps;
  buttons and dot buttons follow normal tab order; initial focus is on the
  primary button. Closing calls `onMarkSeen`; finishing also calls `onFinish`.
  Empty steps render nothing.

### `ChangeEmailDialog`

- Props: `onClose`, optional `onSubmit({newEmail,password})` returning
  `{ok,message?}` or void. States: form, submitting, pending confirmation
  message with the new address, error alert. Confirm disabled until both fields
  are non-empty; Escape ignored while submitting; close button in header.

### `ConflictCheckDialog`

- Props: `onCheck({query,includeArchived}) => Promise<ConflictCheckResult>`,
  optional `triggerLabel`, `onOpenMatter`, `formatDateTime`. Exports
  `ConflictCheckMatchField`, `ConflictCheckMatch`, `ConflictCheckResult`.
- Anatomy: secondary trigger "Conflict check", large dialog, search input
  `aria-label="Conflict check search query"`, Run check, include archived
  checkbox, summary count/time, match list with badges for matched fields,
  archived and ethical wall states, snippet, and link button for non-walled
  matches when `onOpenMatter` is supplied. Query under two characters keeps Run
  check disabled; errors and empty results are explicit.

### `CreateMatterDialog`

- Props: optional `trigger` (default "Create matter"; `null` hides trigger),
  `variant` (`primary|secondary`), `size` (`sm|md`), controlled `open` /
  `onOpenChange`, `onCreate({name,clientReference?,primaryJurisdiction})`,
  optional `onCreated`. Validates name and jurisdiction, shows inline errors,
  disables submit while pending, resets fields and closes on success.

### `DeleteAccountDialog`

- Props: `email`, `onClose`, `onDelete(password) => Promise<{ok,message?}|void>`,
  optional `onDeleted`. Password field and typed-email confirmation; danger
  action only enabled when the typed email matches exactly and a password is
  entered. Errors stay inline; success calls `onDeleted` and closes. Escape is
  ignored while submitting.

### `LeaveOrganisationDialog`

- Props: `matters`, `members`, `selfId`, `onClose`, `onLeave(transfers)`,
  optional `organisationName`, `loading`, `loadError`, `onRetry`. Exports
  `OrganisationMember`, `OwnedMatter`.
- Anatomy: title/description, loading/error with Retry, `role=alert` uncovered
  matter list, one `Select` per owned matter ("New owner for <title>"), empty
  "You own no matters." state, Cancel/Leave organisation. Confirm requires an
  owner for every matter; rejected leave errors may include
  `uncoveredMatters` to add to the list. Escape ignored while pending.

### `MatterEthicalWallsControls` / `MatterEthicalWallsDialog`

- Props: `matterName`, `currentUserId`, `canLift`, `walls`, `members`,
  `onCreateWall({blockedUserId,reason})`, `onLiftWall({wallId,reason})`,
  optional `loading`, `loadError`, `formatDateTime`; dialog also takes `open` /
  `onOpenChange`. Controls wrapper adds optional `size` and `triggerLabel` and
  manages its own open state. Exports `EthicalWallEntry`.
- Anatomy: add-barrier card with Select (eligible members only, excluding self
  and actively blocked members) and reason textarea, active barrier rows with
  Lift wall → reason input → Cancel/Confirm lift, error alert, and previously
  lifted list. Buttons disabled while empty/pending. Errors stay inline.

### `MatterShareControls` / `MatterShareDialog`

- Props: `matterName`, `owner`, `shares`, `addable`, `onGrant`, `onUpdateShare`,
  `onRevokeShare`, optional `ownerIsYou`, `loading`, `loadError`; dialog also
  takes `open`/`onOpenChange`. Controls wrapper adds `size`, `triggerLabel`,
  Share button and overlapping initials stack button with accessible name.
  Exports `MatterAccessLevel`, `MatterPerson`, `MatterShare`.
- Anatomy: owner row, share rows with access `Select` (`Can view`/`Can edit`)
  and Remove, add-person form with colleague Select, access Select and Add.
  Access count uses singular/plural. Errors from callbacks appear in
  `role=alert`; loading and load error replace the list. `PersonName` renders
  the owner (with "(you)" when `ownerIsYou`); initials are decorative.

### `MatterTransferControls` / `MatterTransferDialog`

- Props: `matterName`, `members`, `excludedUserId`, `onTransfer({newOwnerUserId})`,
  dialog `onClose`, optional `loading`, `loadError`, `onRetry`; controls add
  `canTransfer`, `as` (`button|menu-item`), `triggerLabel`, `onOpenChange`.
  Controls render nothing when `canTransfer` is false. Dialog Select excludes
  the excluded owner; Confirm disabled until a candidate is chosen.

### `RemoveMemberDialog`

- Props: `member {id,name}`, `members`, `selfId`, `matters`, `onClose`,
  `onRemove({userId,transfers})`, optional `loading`, `loadError`, `onRetry`.
  Mirrors LeaveOrganisation transfer rows, defaults each owner to `selfId`,
  offers "Transfer all to me", handles `uncoveredMatters`, and exposes a danger
  Remove member action gated on every matter having a valid owner.

### `TransferOwnershipDialog`

- Props: `organisationName`, `members`, `selfId`, `onClose`,
  `onTransfer({userId})`, optional `loading`, `loadError`, `onRetry`.
  Candidates exclude self and existing owners. Confirm requires a chosen member
  and typed organisation name matching exactly; danger action shows inline
  errors.

### `BulkDecisionDialog`

- Props: `open`, `accepting`, `count`, optional `undecidableCount`,
  `versionNumber`, `pending`, `unavailable`, `onCancel`, `onConfirm`, `isMac`.
  Title clarifies "supported" when undecidable changes exist; description
  explains saved version and undo shortcut via `formatShortcut`. Cancel receives
  initial focus and Escape calls `onCancel`. Confirm button is primary for
  accept and danger for reject; disabled when pending/unavailable.

### `DiscardWorkDialog`

- Props: `triggerLabel`, `title`, `body`, `confirmLabel`, `onConfirm`. Trigger
  opens a medium dialog with cancel and danger confirm; pending disables
  dismissal; errors stay inline and the dialog remains open.

### `ParkedDraftsDialog`

- Props: `items`, optional `triggerLabel`, `onCopyAll(draftId)`,
  `onApply(draftId)`, `formatStamp`. Draft item: `draftId`, `updatedAt`,
  optional `edits`, `otherCount`, `appliableCount`, `loading`, `error`; edit:
  `key`, `kind` (`insert|delete|text`), optional `paragraphLabel`, `oldText`,
  `newText`, `status` (`changed` marks "Changed by someone else").
- Anatomy: medium dialog with scrollable draft sections, Copy all to clipboard
  (becomes Copied), Apply to current version, loading/error/empty messages,
  edit list, other-change note and status notice. `onApply` may return
  `{applied}` to produce the restored-as-drafts notice.

### `FinalizeDialog`

- Props: `sourceFilename`, `totalSpans`, `counts`, optional
  `firstUndecidedSpanId`, `mixedTextGroups`, `detectionMode`
  (`model+supplement|heuristics+supplement|unknown`), `triggerLabel`, controlled
  `open`/`onOpenChange`, `onShowSpan`, `onFinalize(request)`, `pending`, `error`,
  `defaultOutputMode`. Exports `FinalizeRequest`, `MixedTextGroup`,
  `RedactionOutputMode`, `RedactionDetectionMode` and
  `DETECTION_COVERAGE_CAVEAT`.
- Anatomy: trigger "Finalise" with lock icon; large dialog with status counts,
  undecided warning (`role=alert`) and Show them, mixed-decision groups with
  Show them, limited-detection warning, output radio fieldset (Redacted PDF /
  Pseudonymised Word), mode explanation, required confirmation checkboxes,
  review status line and Cancel/Finalise button.
- Gates: submit stays disabled while undecided spans, mixed groups, missing
  detection acknowledgement or missing page-review check exist. Submit sends
  `outputMode` plus the appropriate detection acknowledgement. Pending disables
  submit; errors stay inline; closing resets checkboxes.

### `SaveToMatterDialog`

- Props: `matters`, `onSave(matterId) => Promise<{documentId,versionNumber}>`,
  optional `loading`, `loadError`, `onOpenDocument(target)`, `triggerLabel`,
  controlled `open`/`onOpenChange`. Exports `SaveToMatterResult`.
- Anatomy: secondary "Save to matter" trigger; dialog with loading/error/empty/
  matter `Select`, save error alert, Cancel/Save to matter, then success status
  with optional Open document and Done. Closing resets selection and result.

### `ShareOutput`

- Props: `filename`, `ready`, optional `getBlob`, `onShare({filename,blob,file})`,
  `supported`. Returns `null` unless the platform supports file sharing or
  `supported` is supplied. Button is disabled until `ready`; native sharing is
  used when no `onShare` is supplied; status (`role=status`) reports shared,
  cancelled or manual-download fallback.

## Menus, floating tools and bars

### `DocumentRowMenu`

- Props: `documentName`, optional `initialName`, `extension`, `onRename(name)`,
  `onRenamed(name)`. Menu trigger is a 28px icon button labelled
  "Actions for <name>" (44px on coarse pointers); menu content has Rename…
  which opens `DocumentNameDialog`. Submitting a changed name awaits
  `onRename`, then calls `onRenamed`; errors appear in the name dialog.

### `HighlightBubble`

- Props: `documentName`, optional `containerRef`, `showPlaybook` (default
  false), `onAskAgent(prompt, excerpt)`, `onCheckPlaybook(prompt, excerpt)`,
  `onLogDate(payload)`, `onCopyCitation(citation)`, controlled `selection`
  (`{text, rect?}`), `onDismiss`, `inline`, `className`. Exports
  `HighlightSelection`, `HighlightSelectionRect`, `HighlightLogDatePayload`.
- Behaviour: without controlled `selection`, listens to selection/mouse/key
  events within `containerRef` (minimum 8 characters, excludes inputs,
  toolbars and aside elements) and positions itself above/below the selection
  with viewport clamping. With controlled `selection`, renders without DOM
  listeners; `inline` skips fixed positioning for static demos.
- Anatomy: `role=toolbar aria-label="Selection actions"`, Ask Agent, optional
  Check Playbook, Log date (`aria-pressed`), Copy citation (becomes Copied for
  1.8s), and an inline log form with date/title inputs, error alert, Cancel and
  Save event. Prompt formats match the source. Escape or an outside mousedown
  dismisses; Log date toggles the form; buttons prevent selection loss on
  mousedown. Exports no query/entitlement logic.

### `PdfWorkspaceToolbar`

- Props: `zoom`, `onZoom(next)`, optional `find` (`DocumentFindToolbar`),
  `onExportText`, `onDownload`, `mark`. Exports `DocumentFindOptions`.
- Anatomy: shared `Toolbar label="Document tools"` with zoom group (Zoom out,
  live percentage, Zoom in; 50–200% bounds), optional find group (Find input,
  match status, previous/next, Match case and Whole word toggle buttons with
  `aria-pressed`), Export and optional Download icon buttons, "View only, not
  editable" note and optional mark slot. Toolbar arrow/Home/End navigation
  skips text entry.

### `PendingCitationBar`

- Props: `citation`, `canInsert`, `label` (default "Pending citation"),
  `onInsert`, `onCancel`. Form landmark with instruction, truncated citation,
  primary Insert (disabled with explanatory title when cursor placement is
  unavailable) and ghost Cancel; submitting inserts only when `canInsert`.

### `PictureSizeToolbar`

- Props: `control: PictureSizeControl | undefined` with `runId`,
  `columnWidthPx`, `lockRatio`, `resized`, optional `unavailable`,
  `onLockRatio`, `onResize(size)`, `onReset`. Exports `PictureSize`,
  `PictureSizeToolbarRect`, `PictureSizeToolbarPlacement`,
  `centimetresFromPx`, `pxFromCentimetres` and
  `pictureSizeToolbarPlacement`.
- Behaviour: finds `[data-picture-run-id]`, measures its styled/rendered size
  and nearest `[data-document-sheet]`, clamps placement within page and
  viewport (below/above fallback), and repositions on resize/scroll. Inputs
  show centimetres (0.1cm steps, enter/blur commits) and preserve aspect ratio
  when locked. Checkbox toggles ratio; Reset to original size disables when not
  resized; unavailable state is a `role=status` note.

### `ReviewDecisionBar` / `ReviewBulkBar`

- `ReviewDecisionBar`: `item` (`ReviewLead` author/text/initials/reviewer slot
  and kind label), optional `location`, `position`, `total`, `reason`,
  `pending`, `canPrevious`, `canNext`, `onPrevious`, `onNext`, `onAccept`,
  `onReject`. Section `aria-label="Decision bar"` displays reviewer initials
  coloured by slot token, author/kind, position count, location, change text,
  Previous K / Next J and Reject R / Accept A (disabled when pending, missing
  item or `reason`). Empty item explains how to choose a change.
- `ReviewBulkBar`: `count`, optional `versionNumber`, `reason`, `onAccept`,
  `onReject`, `onClear`. Shows selection count, Clear, optional reason note,
  Reject/Accept buttons; Reject switches to inline confirmation
  (`role=alert`) naming the saved version before confirming. Accept/Reject are
  disabled while a blocking reason exists. Exports `ReviewItem`, `ReviewLead`.

### `DecisionBar`

- Props: `span` (`DecisionBarSpan` or undefined), `position`, `total`,
  `decisions`, `occurrences`, `pending`, `error`, `canPrevious`, `canNext`,
  `onPrevious`, `onNext`, `onDecide(decision)`, `onApplyToAll(decision)`,
  optional `shortcuts` (default true). Exports `DecisionBarRecord`,
  `DecisionBarSpan`, `RedactionDecision` and `decisionStateClass`.
- Anatomy: section `aria-label="Decide the selected span"`; empty state when no
  span; selected state shows text, category label, status dot/label, record
  line, source/confidence explanation and caveat, page label, prev/next
  controls, Apply to all occurrences when available, more-decisions menu
  (Pseudonymise P / Override to redact / Override to keep), Keep visible (R) and
  Redact (Enter) buttons with `aria-keyshortcuts` and `KeyboardHint`, and an
  error alert.
- Keyboard: when enabled and no dialog/menu is open, window shortcuts map
  Enter→accept, R→reject, P→pseudonymise while ignoring typing targets,
  modifiers, composition, repeats and form controls. Menu follows Base UI Menu
  keyboard and Escape behaviour.

### `ContextualBar`

- Props: `selection` (`ContextualSpanSelection | ContextualAreaSelection |
null`), optional `canUndo`, `onConfirm(spanId)`, `onKeep(spanId)`,
  `onRemoveSpan`, `onRemoveArea`, `onApplyAll(spanId, 'confirm'|'keep')`,
  `onUndo`, optional `label` (default `Selected redaction item`) and
  `areaLabel` (default `Selected covered area`) for distinguishing multiple
  bars on one page. Exports selection types.
- Area state: section `aria-label={areaLabel}` with title, page
  instruction, Remove area (Delete shortcut) and optional Undo.
- Span state: section `aria-label={label}` with suggestion or
  decision heading, category/confidence/page meta, truncated excerpt, Redact R
  and Keep visible K (suggestion determines primary), Apply to all matches when
  multiple occurrences need resolving, Remove mark for manual marks, optional
  Undo. Callbacks receive the selection id.

## Licence and modifications

Elastic License 2.0 (`LICENSE`) retained. Tailwind utilities were rewritten to
plain CSS on `--obiter-*` tokens; router, query, auth, entitlement, telemetry,
desktop-bridge, document-model and clipboard/network wiring were removed in
favour of props and callbacks. The catalogue and tests use invented names,
addresses, emails and dates only.
