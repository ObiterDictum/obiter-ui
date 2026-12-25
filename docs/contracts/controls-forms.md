# Controls and forms contracts

Group 4 extracts and completes the shared controls and form patterns in
`@obiter/ui`: the existing basics primitives (Button, IconButton, Input,
Select, Switch, DatePicker, Tabs, Badge, StatusDot, ProgressBar, Card,
EmptyState, Skeleton, SegmentedControl, Notice) plus text areas, field
wrappers, validation/error states, policy switches, lock badges, upload
controls, workspace header, model picker and auth card shell. All styling is
plain React-free CSS on `--obiter-*` tokens in
`src/foundation/styles/{base,controls,forms}.css`. Components are
presentational; apps own submission, persistence, auth, uploads, model
runtime detection and routing. Catalogue fixtures are synthetic.

## Form controls and fields

- `Button` / `buttonClassName` — Base UI `Button` wrapper supporting native or
  custom `render` (`nativeButton`), `variant` (`primary|secondary|ghost|danger`),
  `size` (`sm|md|lg`), `loading`, `iconStart`/`iconEnd`, native attributes and
  `ref`. Defaults to `type="button"`; loading disables and sets `aria-busy`
  with a decorative spinner. States: default, hover, active, focus-visible,
  pressed (`aria-pressed`), disabled, loading; coarse-pointer icon/small
  targets 44px; reduced motion stops transitions/spinner. Keyboard: native
  Enter/Space, tab order unchanged.
- `IconButton` — icon-only `Button` with required `label` (accessible name),
  optional `pressed`, `shortcut`, `tooltip` (or `false`) and `tooltipSide`.
  Wraps the button in the shared Tooltip unless disabled/opted out; disabled
  buttons keep a title fallback. Keyboard: Tab focuses, Enter/Space clicks,
  tooltip opens on focus; Escape/blur closes through Tooltip.
- `Input` and `Textarea` — labelled text controls with `label`, `helperText`,
  `error`, `invalid`, `id`, native attributes, `ref` and `Input` `trailing`
  slot. Error/invalid sets `aria-invalid` and links hint/error through
  `aria-describedby`; error text uses danger token plus text (not colour
  only). States: default, placeholder, hover, focus/focus-visible, disabled,
  read-only, invalid/error, with trailing icon; 44px minimum height on coarse
  pointers. Keyboard: native editing and Tab; `Enter` in single-line input
  submits its form.
- `Select` and `SelectOption` — Base UI Select with `options`, `value` or
  `defaultValue`, `onValueChange(value|null)`, optional label, `placeholder`,
  `helperText`, `error`, `invalid`, `name`, `disabled`, `size`
  (`default|compact`) and `ariaLabel` when unlabelled. Trigger is labelled by
  the visible label (`aria-labelledby`) or `ariaLabel`; invalid/error exposes
  `aria-invalid` and described-by hint. States: closed, open/highlighted,
  selected, compact, invalid, disabled, coarse pointer. Keyboard: Enter/Space
  or arrow down opens the listbox; arrow keys move highlight, Enter selects,
  Escape closes, Tab leaves; type-ahead per Base UI.
- `Switch` — Base UI `Switch.Root` with required `label` (accessible name),
  `checked`, `onCheckedChange(checked)` (only the boolean is forwarded),
  optional `disabled`, `className` and visible children. Root has
  `role="switch"`, `aria-checked`, `aria-disabled` when disabled; decorative
  track/thumb are `aria-hidden`. States: off, on (brand track + checked row
  tint), hover, focus-visible, disabled (`data-disabled`/`aria-disabled`),
  reduced motion; coarse-pointer minimum height 44px. Keyboard: Space/Enter
  toggles; Tab moves focus.
- `PolicySwitch` — presentational policy row with `label`, optional
  `description`, `note`, `status`, `switchLabel`, `onLabel`/`offLabel`,
  `checked`, `onCheckedChange`, `disabled` and `locked`. `locked` disables
  the switch and shows a `Read-only` `LockBadge` when no status is supplied;
  status badges sit beside the control. States: enabled/disabled/locked,
  on/off, locked note. Keyboard follows `Switch`.
- `LockBadge` — `Badge` with a decorative lock icon (default) or custom
  `icon`/`icon:false`, `tone` and children. Use text such as “Read-only” or
  “Writes gated” so status is never conveyed by colour alone. Non-interactive.
- `FieldRow` — labelled row wrapper with `label`, optional `htmlFor`, `hint`,
  `error` and children. Uses a real `<label>` when `htmlFor` is supplied.
- `ReadOnlyField` — `<dt>`/`<dd>` pair (`label`, `value`, `helper`) for use
  inside a `<dl>`; helper is a block span inside the `<dd>` so `<dl>` content
  remains valid. Read-only, non-interactive.
- `SectionHeading` — accessible section heading with `id`, `title`,
  `description`, optional `actions`, `level` (`h2|h3`, default `h2`) and
  `className`. Heading level is explicit for document outline.
- `PasswordField` — labelled `Input` with built-in visibility toggle, required
  by default, `value`/`onChange(value)`, `autoComplete`
  (`current-password|new-password|off`), optional `inputRef`, `helperText`,
  `error`, `invalid`, `disabled`, `readOnly`, `autoFocus`, `name`, `id`.
  Toggle is a real button with `aria-pressed` and accessible name
  `Show <label lowercase>` / `Hide <label lowercase>`; decorative eye icons
  are `aria-hidden`. States: hidden, revealed, error, disabled, read-only;
  coarse pointer 44px toggle. Keyboard: Tab to the toggle, Enter/Space flips
  visibility without submitting the form.
- `SavedNotice` — returns `null` unless `show`; otherwise `<p role="status">`
  with a decorative check icon and success text. Polite status update.
- `ErrorNotice` / `WarningNotice` — framed inline `Notice` wrappers with a
  decorative warning icon and message. Error uses `role="alert"` and danger
  tokens; warning uses `role="status"` and warning tokens; borders and text
  work without colour. Props include `message` or children, native div
  attributes and `className`. `Notice` itself keeps `tone`, `title`, `icon`,
  `action` and role (`alert` for danger, `status` otherwise).

## Choice, navigation and status controls

- `SegmentedControl` — tab-style option group with roving tabindex, required
  `label`, `value`, `onValueChange`, `options` (`value`, `label`, optional
  `icon`, `count`, `disabled`) and size `sm|md`. Container has `role="tablist"`
  and horizontal overflow containment for narrow widths. Keyboard: Arrow
  Left/Right wrap enabled options, Home/End jump; disabled options skipped;
  click selects; selected tab has `aria-selected` and `tabIndex=0`, others
  `-1`.
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` — Base UI tabs suite.
  `Tabs` root owns value/defaultValue; list is a labelled `tablist`; triggers
  expose `aria-selected` and panels are `role="tabpanel"` linked to triggers.
  States: selected, hover, focus-visible, disabled; triggers inherit muted
  text token for contrast in light and dark. Keyboard: Arrow Left/Right
  moves between enabled tabs, Home/End jump, Enter/Space activates.
- `DatePicker` — text date field in `dd/mm/yyyy` with numeric input mode,
  calendar popover button and optional label/helper. Helpers:
  `formatDdMmYyyy`, `parseDdMmYyyy`. States: closed, open, selected date
  (`aria-current="date"`), hover, focus-visible. Keyboard: ArrowDown opens
  the calendar, Enter commits text, Escape closes and returns focus to the
  calendar button; calendar days are native buttons.
- `Badge` / `LockBadge` — non-interactive tone labels (`neutral|brand|info|
success|warning|danger`); text always accompanies tone.
- `StatusDot` — non-interactive status with decorative dot plus required text;
  dot colour pairs with visible status wording.
- `ProgressBar` — labelled determinate (`value`, clamped 0–100) or
  indeterminate (omitted value) progressbar with optional `label` and
  `helperText`; accessible name falls back to label/helper or “Progress”.
- `Card`, `CardHead`, `CardBody`, `CardFoot` — presentational section with
  `h2` title id, head action slot, body and footer.
- `EmptyState` — title (`titleAs` h2/h3/h4/p), body, decorative `icon` and
  `action` slot. Loading `Skeleton` is `aria-hidden` decorative block.

## Upload, workspace and auth

- `DropZone` (`MatterDropZone` alias) — wrapping drop target with `onFiles`,
  optional `pending`, `disabled`, controlled `dragging`, `dropLabel` and
  native div attributes. Exposes `aria-busy` while pending; drag enter/over
  of Files shows an `aria-hidden` overlay with `FileArrowUp` icon and label;
  drag leave checks `relatedTarget` containment; drop passes `File[]` to the
  app. Does not upload, queue or store files. Keyboard alternative is a
  sibling upload button.
- `UploadButton` (`MatterUploadButton` alias) — button-styled `<label>` around
  a visually hidden native file input with `onFiles`, `label`, `inputLabel`,
  `pending`, `activeFile`, `disabled`, `multiple`, `accept`, `variant` and
  `size`. Pending shows `Uploading <file>…`/`Uploading…` and disables the
  input; focus-within shows the ring; disabled dims and blocks the input.
  Keyboard: native file input is focusable and opens the file chooser with
  Enter/Space; change forwards files and resets the input value. Accepted
  default types are `.docx`, `.pdf`, `.txt` and matching MIME types.
- `NewDocumentButton` — `Button` wrapper with Plus icon, `label`, `variant`
  (`primary|secondary`), `size`, `pending`, `disabled` and `onClick`. The app
  opens its own creation dialog.
- `WorkspaceHeader` — word add-in header with `userLabel`, `productName`,
  `organisations` (`id`, `name`, `kind`), `activeOrganisationId`, `matters`
  (`id`, `name`), `activeMatterId`, `switchingWorkspace`, `onSwitchWorkspace`,
  `onSelectMatter` and optional labels. Two labelled `Select`s (Workspace,
  Matter) in a two-column grid; workspace disables while switching or empty,
  matter disables when there are no matters and shows “No matters”. No
  session/API logic.
- `AuthCardShell` — `@obiter/ui/settings` auth card layout with
  `headerAction`, `productName` default “Obiter” and children. Renders
  the untouched `ObiterMark`, product name, optional header action,
  `ThemeToggle` and a `Card` body on the canvas background. Presentational
  only: no auth forms, storage or submission.
- `RedactionModelPicker` — `@obiter/ui/documents` radio-card model picker with
  `models` (`id`, `label`, `description`, `sizeMb`, optional `fp16SizeMb`,
  `webgpuDtype`), `value`, `onChange`, `disabled`, `runtime`
  (`checking|webgpu|wasm`), optional `runtimeLabel` and `label` (default
  “Detection model”). Shows runtime label (“Checking on-device runtime…”,
  “On-device WebGPU (FP16)”, “On-device WASM (INT8)”) and selects FP16 size
  when WebGPU + `fp16` dtype is available. Options are `role="radio"` in a
  labelled `radiogroup`; roving tabindex, Arrow Up/Down/Left/Right wrap,
  Home/End jump, Enter/Space select through native buttons; disabled state
  disables all radios. Runtime capability detection and model storage stay
  in the app.

## CSS, accessibility and data boundary

- Classes are `ob-*` BEM-style in `src/foundation/styles/base.css`,
  `controls.css` and `forms.css`; selectors use `[data-*]`, `[aria-*]` and
  `[disabled]` state attributes. No Tailwind utility classes are required by
  extracted components; tokens cover light/dark, status and focus rings.
- Focus-visible outlines use `--obiter-ring`; inputs/selects use border/ring
  tokens plus visible focus shadow. `prefers-reduced-motion` removes
  transitions/spinner animation; coarse pointers raise touch targets to 44px.
- Icons in controls are decorative (`aria-hidden`) because adjacent text or
  the control’s accessible name carries meaning. Status never relies on
  colour alone: text plus badge/dot/icon and error descriptions.
- Apps own all data, validation decisions, auth, uploads, model runtime
  probing/storage, routing and persistence. Catalogue and tests use invented
  labels, `.example` addresses, synthetic bytes and no real documents or
  judgment text.

## Licence and modifications

Elastic License 2.0 (`LICENSE`). The shared primitives were extended with a
plain CSS forms sheet, Textarea, error/helper Select fields, Switch
callback/disabled fixes, FieldRow/ReadOnlyField/SectionHeading/PasswordField/
SavedNotice, ErrorNotice/WarningNotice, PolicySwitch/LockBadge,
DropZone/UploadButton/NewDocumentButton, WorkspaceHeader, AuthCardShell and
RedactionModelPicker. Tailwind utilities were rewritten to plain CSS on
`--obiter-*` tokens; hooks, queries, router, toast, dialog, localStorage and
WebGPU probing were removed and replaced with props and callbacks.
