# Settings and remaining app-shell contracts

Group 11 provides the presentational Settings, authentication, onboarding,
home, matters, playbooks and integration UI as `@obiter/ui/settings` with
`src/foundation/styles/settings.css`.

Every component is presentation plus callbacks. Auth, API requests, Turnstile
loading, query/mutation state, router navigation, entitlements, device or local
SQLite storage stay in the application. All catalogue and test fixtures use
invented people, firms and `.example` addresses only. Retired `AnswerActions`
is explicitly excluded and is not exported or rendered anywhere in the domain.
Paid billing is not part of the Group 11 surface and no billing UI was
invented.

## CSS and theme contract

- Entry point `src/foundation/styles/settings.css` is imported by
  `src/foundation/styles.css`. React-free plain CSS on `--obiter-*` tokens only.
- Prefixes: `ob-auth*`, `ob-bot-check*`, `ob-settings*`, `ob-home*`,
  `ob-matters*`, `ob-matter-*`, `ob-playbook*`, `ob-integration*`,
  `ob-trace*`, `ob-audit-timeline*`, `ob-welcome*`.
- Layout uses CSS grid/flex with responsive breakpoints at 760/900/960px,
  wrapping controls/toolbars, horizontal scroll containers for wide tables
  (`.ob-settings-table-scroll`/`.ob-table-wrap`), minimum 44px targets on
  `(pointer: coarse)`, reduced-motion overrides, and a `forced-colors` ring
  fallback. There is no Tailwind utility class in the domain.
- Light and dark themes inherit tokens from `tokens.css`; no component hard
  codes a branded surface colour except the integration tile colour washes
  derived from each integration's own mark/lettermark hex.

## Settings sections and shared fields

- `SETTINGS_SECTIONS`, `settingsSectionsFor(context)`,
  `settingsSectionFrom(value, context)` and `validateSettingsSearch(search)` —
  metadata and availability rules for Account, Security, Preferences, My
  activity, Organisation, Members, Modules, Audit log, Model traces,
  Integrations and Agent. Apps own the actual route/search state.
- `SettingsRouteView` — `PageScaffold` layout with `SettingsNavigation` and
  section content. Props: `sections`, `current`, `onSelect`, optional `title`,
  `description`, `actions`, `children`. `SettingsNavigation` renders a
  `<nav aria-label="Settings sections">` of buttons with `aria-current="page"`
  on the selected section.
- `SectionHeading`, `ReadOnlyField`, `PasswordField`, `SavedNotice`,
  `ErrorNotice`, `roleLabel`, `formatDate`, `formatDateTime`, `initialsOf` —
  shared field and copy helpers. `ReadOnlyField` outputs valid `<dt>`/`<dd>`
  pairs (helper text is inside the `<dd>`). `PasswordField` has a keyboard
  button toggling `password`/`text` with `aria-pressed` and
  Show/Hide label. `SavedNotice` is `role="status"`; errors are `role="alert"`.
- `AccountSection` — profile name form with local dirty/save/reset state,
  sign-in email read-only field, `SignedInDevices`, and delete account action.
  Props: `user`, `active`, optional sessions/current id/loading/error and
  callbacks `onSaveProfile`, `onChangeEmail`, `onDeleteAccount`. Includes
  presentational `ChangeEmailDialog` and `DeleteAccountDialog`.
- `SignedInDevices` — device table with current-device badge, per-session sign
  out and confirmation dialog for signing out other devices. `describeUserAgent`
  maps common browser/OS strings without telemetry. Revocation is disabled for
  the current session.
- `SecuritySection` — current/new/confirm password form with length and match
  validation, `Saved` status and `TwoFactorSection`.
- `TwoFactorSection`, `TwoFactorEnrolForm`, `BackupCodesPanel` — enable, enrol
  with QR/manual secret, confirm, backup-code regeneration and disable flows;
  callbacks `onEnable`, `onConfirm`, `onDisable`, `onRegenerate`. Backup codes
  support copy/download callbacks with a safe in-browser default.
- `PreferencesSection` — theme (Light/Dark/Match system), layout
  (Sidebar/Tabs/Clean), preferred editor (Obiter Editor/Microsoft Word/Scribo
  preview), passive time trail, client/court export pack and welcome-guide
  trigger; controlled callback props with local fallback.
- `OrganisationSection`, `OrganisationUpdates`,
  `OrganisationLifecycleAndBreakGlass` — organisation name form, role read-only
  view, require-updates switch, soft-delete schedule/restore and audited
  read-only break-glass start/end forms with status lists. Owner-only
  lifecycle surfaces; validation requires an item ID and an 8+ character
  reason. Includes create-organisation branch when no organisation exists.
- `MembersSection`, `InviteMemberForm`, `PendingInvites`,
  `DepartedMembersSection` — people table (licence badge, role select for
  owners, expandable per-member module overrides), invite form (role,
  optional legal-role attestation, optional module permissions disclosure),
  pending invite revoke, and departed-member 30-day archive with restore
  status badges.
- `ModulesSection`, `MODULE_ORDER`, `MODULE_CATALOGUE`, `MODULE_STATUS_BADGES`
  — organisation module table with seat usage, default member access select,
  enable switch and legal-professional eligibility badge for licence-bound
  modules. Empty/loading/not-available states use `EmptyState`/`Skeleton`.
- `AuditTimeline`, `ExportManifestBar`, `AuditLogSection`,
  `buildAuditEventsUrl`, `AUDIT_SURFACE_META` — chronological audit rows with
  surface/entity labels, redacted private-item badge, SHA-256 transition pill,
  diff `<dl>`, manifest export outcome (`role="status"`), surface/action
  filtering and CSV download callback. `MyActivitySection` reuses the timeline
  without actor names.
- `ModelTraceInspector`, `ExportCertificateBar`, `ModelTracesSection`,
  `buildModelTracesUrl`, `ROUTE_OWNER_META`, `TRACE_OUTCOME_META`,
  `MODULE_LABELS` — content-free model-call rows (provider/model, route owner,
  data classes, tokens/cache, latency, cost, outcome/refusal/error badges,
  hashes, token map), module/route/outcome/provider filters, CSV and
  provenance-certificate callbacks.
- `AgentSection`, `OrganisationAgentSettingsSection`,
  `OrganisationAgentAccessSection`, `OrganisationAgentAccessReadOnly`,
  `MonthlyUsageCard`, `OrganisationModelBlock`, `AgentModelForm`,
  `AgentConnections`, `ConnectionModels`, `UserAgentModelSection`,
  `AGENT_SESSION_PROVIDERS`, `AGENT_PROVIDER_META`,
  `OLLAMA_DEFAULT_BASE_URL`, `OLLAMA_PRESET_MODELS`, `THINKING_LEVELS`,
  `thinkingName`, `effectiveAccessMode` — access mode (Managed EU/BYOK/
  Disabled), EU sovereign lockdown, Managed EU matter-document opt-out,
  monthly usage progress, provider/model/snapshot/key form with local Ollama
  presets, connection add/edit/test/remove dialogs, connection model checkbox
  list with probe fallback, personal route form and device history notice.
  Owner/admin can change; members see read-only `ReadOnlyField` summaries with
  "Only an owner or admin can change this setting." No auth/model API is called.

## Authentication and access

- `AuthLayout`, `AuthHeading`, `AuthForm`, `AuthDone`, `AuthFoot`, `AuthCard`,
  `authCardClassName`, `PRIVACY_POLICY_URL`, `TERMS_OF_SERVICE_URL` — shared
  auth frame with Obiter mark, theme toggle, centred narrow/wide column and
  legal footer. `AuthLayout` renders `<main>` by default and a `<div>` when
  `embedded` is set so catalogue compositions do not nest landmarks. Screens
  expose an `embedded` prop that forwards this.
- `BotCheck`, `BOT_CHECK_TIMEOUT_MS` — presentation-only bot-check status panel
  (`pending`/`passed`/`unavailable`) with optional `onRetry`. Unlike the source
  Turnstile loader, it performs no network/script loading; the app owns the
  provider integration and passes the state.
- `SignInRouteView`, `SignInTwoFactorStep`, `SignInTwoFactorView`,
  `ResendVerificationControl` — password/email-link mode switch, notice/error
  regions, email verification resend, and 6-digit/backup-code second factor
  with trust-device switch and "Start sign-in again". `SignInTwoFactorView`
  wraps the step in the auth frame.
- `ForgotPasswordRouteView`, `ResetPasswordRouteView` — reset request and
  submitted state; single-use token failure state, password length/match
  validation and back-to-sign-in paths.
- `RequestAccessRouteView`, `request-access-form` helpers
  (`CATEGORY_OPTIONS`, `JURISDICTION_OPTIONS`, `countryFromSelect`,
  `validateRequestAccess`) — name/email/category radio cards/jurisdiction
  select/organisation name/set-up-organisation checkbox/terms-privacy
  attestations and bot-check slot. Success shows "Check your inbox".
- `RequestAccessConfirmRouteView`, `Outcome` — verified (sign in or create
  account), pending review, expired and invalid outcomes with status icons and
  action buttons; loading/error/missing token states.
- `AcceptInviteRouteView`, `InviteFailureNotice`, `failureCopy` — signed-in
  accept, signed-out register (via `AccountSetupForm`), sign-in-to-accept,
  request-access, resend verification, missing/invalid/expired/revoked/
  already-accepted/wrong-email/unverified/already-member failures. Failure
  notices are `role="alert"` with plain-language titles and next steps.
- `AccessSetupRouteView`, `AccountSetupForm` — approved-email setup form with
  password rules, invited-email read-only mode, check-inbox state and optional
  create-organisation/personal-workspace branch.
- Keyboard/accessibility: native inputs, labels, fieldsets/legends, tab order,
  Enter submits, buttons expose loading/disabled, error text is programmatically
  descriptive, decorative icons `aria-hidden`, focus-visible outlines via
  tokens. Two-factor code input uses `inputMode`/`one-time-code`.

## Home, matters, playbooks and integrations

- `HomeRouteView`, `AttentionSection`, `attentionSummaryText`,
  `attentionExplanation`, `attentionReason`, `attentionTitle`,
  `attentionStatus`, `attentionMeta`, `ATTENTION_LIMIT` — page scaffold,
  ranked attention queue rows with non-colour icon/reason labels, loading
  skeletons, error card, empty message and footer links. `RecentDocumentsCard`
  and `YourMattersCard` render presentational rail rows (skeletons, empty/error
  copy, redacted badge).
- `FirstRunChecklist`, `firstRunAudience`, `firstRunSteps`, `firstRunProgress`,
  `firstRunComplete` — admin/member step derivation, remaining step list,
  completed summary with `CheckCircle`, dismiss and step-action callbacks.
  `HomeEmpty`, `SEARCH_EXAMPLE_QUERIES` — setup steps, example/recent search
  rows and starter cards. `welcomeSteps`, `WelcomeGuideSteps`,
  `judgmentCoverage` — eight onboarding steps including agent/data disclosure
  and keyboard hints; no retired answer-action copy.
- `MattersRouteView`, `MattersTable`, `MatterTile`, `MatterPreview`,
  `matters-rows` helpers — searchable/filterable matter table (all/needs
  attention/domain chips), open-work status dots, selection preview with
  documents and upload/open buttons, loading/error/empty states. Wide table is
  contained in a labelled scrollable `.ob-table-wrap` and does not overflow
  the page on narrow viewports.
- `MatterRouteView`, `MatterOverview`, `MatterExportPackSection`,
  `MatterSavedSources` — compact matter header with owner/admin actions,
  document list, overview facts/open work, saved-source list with open/remove
  and export-pack summary with generate callback (`Signed`/`Unsigned` and
  manifest hash). Loading/error/empty branches included.
- `PlaybooksRouteView`, `CompilePlaybookForm` — firm playbook list, rule table
  with severity filter (All/Standard/Fallback/Unacceptable/Escalation), source
  citation badges, compile form with text-file selection, validation, warning
  notice and delete/compile callbacks. (Source labels `playbooks*` under the
  broad remaining app-shell scope; the shared form/table patterns are ported
  here.)
- `IntegrationsSection` — governed connections panel, verified channel
  identities, integration directory with filter segmented control, search,
  connected strip, grouped cards, planned/available/connected status chips,
  empty directory clear action and detail route with back link.
- Integrations detail pieces: `IntegrationRule`, `IntegrationStatusBadge`,
  `IntegrationStatusChip`, `IntegrationTile`, `integrationHex`, `brandWash`,
  `IntegrationCard`, `integrationSearch`, `integrationHref`, `ConnectedStrip`,
  `IntegrationDetailHeader`, `IntegrationAccess`, `IntegrationCapabilities`,
  `DiscordIntegrationSetup`, `IntegrationDetail`, `GovernedConnectionsPanel`,
  `ConnectIntegrationForm`, `LinkIdentityForm`, `PLATFORM_LABELS`,
  `providerLabel`, `connectionErrorMessage`, `INTEGRATIONS`,
  `INTEGRATION_GROUPS`, `INTEGRATION_FILTERS`, `filterIntegrations`,
  `integrationById`, `integrationCounts`, `integrationGroupTitle`,
  `integrationWorksWith`. Card overlay links are keyboard focusable with
  `aria-label`; status is conveyed by dot + text; policy switches and revoke
  actions are disabled for locked/revoked connections; access/capability
  details use headings and lists. Connection/identity forms validate required
  fields and report submission errors via `role="alert"`.

## Word add-in shell and host sample

- `WordAddinShellView`, `WordAddinTabPanel`, `WORD_ADDIN_TABS` — presentational
  Microsoft Word task-pane shell. Props: `status` (`loading` | `unauthenticated` |
  `error` | `ready`), `error`, `organisationName`, `matterName`, `activeTab`,
  `onTabChange`, `onRetry`, `children`, `className`. Ready state renders the
  workspace header, a `<nav aria-label="Obiter Word sections">` of five
  `aria-pressed` tab buttons (Agent, Changes, Verify, Redact, Matter) and the
  panel body. Loading is `role="status"`, errors `role="alert"` with Retry.
  Word host adapters/Office.js and network clients stay in the Word add-in.
- `EmbedHostSampleComposition` (catalogue composition only) —
  presentation-only synthetic host wrapper using shared `Button`, `Input`,
  `ThemeToggle` and the Obiter mark. It demonstrates a host top bar, synthetic
  sign-in form (empty validation only), signed-in placeholder panel and return
  to sign-in; host sessions and the embedded module stay in the host app.

## Data boundary

Components accept plain data props and optional callbacks only. No component
imports `@obiter/contracts`, a router, auth client, query client, Turnstile
script, network `fetch` or local SQLite. Structural helpers (`settingsSection*`,
`filterMatterRows`, `attentionSummaryText`, `validateRequestAccess`,
`failureCopy`, etc.) are pure functions. Catalogue fixtures are synthetic and
all actions are inert demo handlers.

## Licence and modifications

Elastic License 2.0 (`LICENSE`). Integration marks in `integration-marks.ts`
are CC0 1.0 data from Simple Icons 11.15.0 used only to identify the relevant
services. Tailwind classes were replaced with plain CSS on shared `--obiter-*`
tokens; router, query, auth, Turnstile, format and contracts imports were
removed and replaced by props and local formatting helpers.
