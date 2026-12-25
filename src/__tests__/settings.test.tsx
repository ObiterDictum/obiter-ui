import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { useState } from 'react'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import axe from 'axe-core'
import * as settings from '../react/domains/settings'
import {
  AcceptInviteRouteView,
  AccessSetupRouteView,
  AccountSection,
  AccountSetupForm,
  AgentConnections,
  AgentModelForm,
  AgentSection,
  AttentionSection,
  AuditLogSection,
  AuditTimeline,
  BackupCodesPanel,
  BotCheck,
  CompilePlaybookForm,
  ConnectionModels,
  FirstRunChecklist,
  ForgotPasswordRouteView,
  HomeEmpty,
  HomeRouteView,
  IntegrationsSection,
  InviteMemberForm,
  MatterExportPackSection,
  MatterRouteView,
  MatterSavedSources,
  MattersRouteView,
  MembersSection,
  ModelTraceInspector,
  ModelTracesSection,
  ModulesSection,
  MonthlyUsageCard,
  OrganisationAgentAccessSection,
  OrganisationLifecycleAndBreakGlass,
  OrganisationSection,
  OrganisationUpdates,
  PasswordField,
  PlaybooksRouteView,
  PreferencesSection,
  RequestAccessConfirmRouteView,
  RequestAccessRouteView,
  ResetPasswordRouteView,
  SavedNotice,
  SecuritySection,
  SettingsRouteView,
  SignInRouteView,
  SignInTwoFactorStep,
  SignedInDevices,
  TwoFactorEnrolForm,
  TwoFactorSection,
  UserAgentModelSection,
  WelcomeGuideSteps,
  WordAddinShellView,
  WordAddinTabPanel,
  attentionSummaryText,
  buildAuditEventsUrl,
  buildModelTracesUrl,
  validateRequestAccess,
  welcomeSteps,
  type AcceptFailure,
  type AgentConnection,
  type AgentModelSummary,
  type AuditEvent,
  type ChannelIdentity,
  type DepartedMember,
  type HomeAttentionItem,
  type IntegrationConnection,
  type MatterDocumentRecord,
  type MatterRecord,
  type ModelCallTrace,
  type OrganisationAgentSettings,
  type OrganisationInvite,
  type OrganisationMember,
  type Playbook,
  type PlaybookRule,
  type SettingsSession,
  type SettingsUser,
} from '../react/domains/settings'
import {
  demoAgentConnections,
  demoAgentSettings,
  demoAttentionItems,
  demoAuditEvents,
  demoBreakGlassSessions,
  demoChannelIdentities,
  demoConnectedIntegrations,
  demoDepartedMembers,
  demoDiscordStatus,
  demoDocumentsByMatter,
  demoIntegrationConnections,
  demoInvites,
  demoMatterDocuments,
  demoMatterSummaries,
  demoMatters,
  demoMembers,
  demoModelTraces,
  demoModules,
  demoOpenWorkByMatter,
  demoOrganisation,
  demoPlaybookRules,
  demoPlaybooks,
  demoProviderModels,
  demoRecentDocuments,
  demoSavedSources,
  demoSessions,
  demoUser,
  demoUserAgentSettings,
} from '../../catalogue/compositions/settings/data'

afterEach(cleanup)

describe('settings domain export surface', () => {
  it('exports the Group 11 settings, auth, home, matters and integration components', () => {
    for (const name of [
      'AccountSection',
      'SecuritySection',
      'PreferencesSection',
      'OrganisationSection',
      'MembersSection',
      'ModulesSection',
      'AuditLogSection',
      'ModelTracesSection',
      'AgentSection',
      'IntegrationsSection',
      'GovernedConnectionsPanel',
      'AuthLayout',
      'AuthHeading',
      'AuthForm',
      'AuthCard',
      'BotCheck',
      'SignInRouteView',
      'RequestAccessRouteView',
      'ResetPasswordRouteView',
      'AcceptInviteRouteView',
      'HomeRouteView',
      'MattersRouteView',
      'MatterRouteView',
      'PlaybooksRouteView',
      'FirstRunChecklist',
      'WelcomeGuideSteps',
      'welcomeSteps',
      'SETTINGS_SECTIONS',
      'INTEGRATIONS',
      'WordAddinShellView',
    ] as const) {
      expect((settings as Record<string, unknown>)[name], name).toBeDefined()
    }
    expect(Object.keys(settings)).not.toContain('AnswerActions')
  })

  it('keeps retired AnswerActions out of the settings source', () => {
    const dir = resolve(import.meta.dir, '../react/domains/settings')
    const paths = readdirSync(dir, { recursive: true })
      .map(String)
      .filter((name) => name.endsWith('.ts') || name.endsWith('.tsx'))
    expect(paths.length).toBeGreaterThan(20)
    for (const name of paths) {
      const text = readFileSync(resolve(dir, name), 'utf8')
      expect(text, name).not.toContain('AnswerActions')
      expect(text, name).not.toContain('agent-answer-actions')
    }
  })
})

describe('word add-in shell', () => {
  it('switches word add-in tabs and renders loading, error and signed-out states', () => {
    const onTabChange = vi.fn()
    render(
      <WordAddinShellView activeTab="agent" onTabChange={onTabChange}>
        <WordAddinTabPanel tab="agent" title="Agent">
          <p>Synthetic agent panel</p>
        </WordAddinTabPanel>
      </WordAddinShellView>,
    )
    const verify = screen.getByRole('button', { name: 'Verify' })
    expect(
      screen
        .getByRole('button', { name: 'Agent' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    fireEvent.click(verify)
    expect(onTabChange).toHaveBeenCalledWith('verify')
    cleanup()

    render(<WordAddinShellView status="error" error="Synthetic offline" />)
    expect(screen.getByRole('alert').textContent).toContain('Synthetic offline')
    cleanup()
    render(<WordAddinShellView status="unauthenticated" />)
    expect(
      screen.getByRole('heading', { name: 'Sign in to Obiter' }),
    ).toBeTruthy()
  })
})

describe('settings fields, account and sessions', () => {
  it('saves a changed profile name and resets back to the saved value', async () => {
    const onSaveProfile = vi.fn()
    render(
      <AccountSection
        user={demoUser}
        sessions={demoSessions}
        currentSessionId="ses_current"
        onSaveProfile={onSaveProfile}
      />,
    )
    const nameInput = screen.getByLabelText('Name') as HTMLInputElement
    const save = screen.getByRole('button', {
      name: 'Save changes',
    }) as HTMLButtonElement
    expect(nameInput.value).toBe('Alex Morgan')
    expect(save.disabled).toBe(true)

    fireEvent.change(nameInput, { target: { value: 'Alexandra Morgan' } })
    expect(save.disabled).toBe(false)
    fireEvent.click(save)
    await waitFor(() => {
      expect(onSaveProfile).toHaveBeenCalledWith('Alexandra Morgan')
    })
    expect(screen.getByText('Saved')).toBeTruthy()

    fireEvent.change(nameInput, { target: { value: '   ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByText('Name is required.')).toBeTruthy()
  })

  it('revokes individual and other signed-in devices', async () => {
    const onRevoke = vi.fn()
    const onRevokeOthers = vi.fn()
    render(
      <SignedInDevices
        sessions={demoSessions}
        currentSessionId="ses_current"
        onRevoke={onRevoke}
        onRevokeOthers={onRevokeOthers}
      />,
    )
    expect(screen.getByText('Chrome on macOS')).toBeTruthy()
    expect(screen.getByText('This device')).toBeTruthy()
    expect(screen.getByText('Obiter desktop app')).toBeTruthy()

    const signOutButtons = screen.getAllByRole('button', { name: 'Sign out' })
    expect(signOutButtons.length).toBe(2)
    fireEvent.click(signOutButtons[0]!)
    await waitFor(() => {
      expect(onRevoke).toHaveBeenCalledWith('tok_desktop_synthetic')
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Sign out of all other devices' }),
    )
    expect(
      screen.getByRole('dialog', { name: 'Sign out of all other devices' }),
    ).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: 'Sign out other devices' }),
    )
    await waitFor(() => expect(onRevokeOthers).toHaveBeenCalled())
  })

  it('toggles password visibility and shows saved and error notices', () => {
    const onChange = vi.fn()
    render(
      <PasswordField
        label="Current password"
        autoComplete="current-password"
        value="secret"
        onChange={onChange}
      />,
    )
    const input = screen.getByLabelText('Current password') as HTMLInputElement
    expect(input.type).toBe('password')
    fireEvent.click(
      screen.getByRole('button', { name: 'Show current password' }),
    )
    expect(input.type).toBe('text')
    expect(
      screen
        .getByRole('button', { name: 'Hide current password' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    render(<SavedNotice message="Saved" show />)
    expect(screen.getByRole('status').textContent).toContain('Saved')
  })
})

describe('security, password and two-factor', () => {
  it('validates password length and confirmation before saving', async () => {
    const onChangePassword = vi.fn()
    render(<SecuritySection onChangePassword={onChangePassword} />)
    const current = screen.getByLabelText('Current password')
    const next = screen.getByLabelText('New password')
    const confirm = screen.getByLabelText('Confirm new password')
    fireEvent.change(current, { target: { value: 'old-password' } })
    fireEvent.change(next, { target: { value: 'short' } })
    fireEvent.change(confirm, { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
    expect(screen.getByRole('alert').textContent).toContain(
      'Password must be at least',
    )

    fireEvent.change(next, { target: { value: 'a-strong-password' } })
    fireEvent.change(confirm, { target: { value: 'different-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
    expect(screen.getByRole('alert').textContent).toContain(
      'The new passwords do not match.',
    )

    fireEvent.change(confirm, { target: { value: 'a-strong-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
    await waitFor(() =>
      expect(onChangePassword).toHaveBeenCalledWith(
        'old-password',
        'a-strong-password',
      ),
    )
  })

  it('walks through two-factor setup, enrolment and backup codes', async () => {
    const onConfirm = vi.fn()
    render(
      <TwoFactorSection
        enabled={false}
        setup={{
          totpURI:
            'otpauth://totp/Obiter:alex@example.test?secret=SYNTHETICDEMO2FASECRET',
          secret: 'SYNTHETICDEMO2FASECRET',
          backupCodes: ['4F2A-91BC-7D0E', 'A83C-55F1-9B21'],
        }}
        onConfirm={onConfirm}
      />,
    )
    expect(screen.getByText(/Two-factor authentication is off/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Set up' }))
    const password = screen.getByLabelText('Confirm your password')
    fireEvent.change(password, { target: { value: 'synthetic-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await waitFor(() =>
      expect(screen.getByLabelText('Authentication code')).toBeTruthy(),
    )
    expect(screen.getByText('SYNTHETICDEMO2FASECRET')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Authentication code'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm and turn on' }))
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith('123456'))
    expect(screen.getByText('4F2A-91BC-7D0E')).toBeTruthy()
    expect(screen.getByText('A83C-55F1-9B21')).toBeTruthy()
  })

  it('shows an error and no secret key when two-factor setup is missing', async () => {
    render(<TwoFactorSection enabled={false} />)
    fireEvent.click(screen.getByRole('button', { name: 'Set up' }))
    fireEvent.change(screen.getByLabelText('Confirm your password'), {
      target: { value: 'synthetic-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await waitFor(() =>
      expect(
        screen.getByText('Could not start two-factor setup. Try again.'),
      ).toBeTruthy(),
    )
    expect(screen.queryByLabelText('Authentication code')).toBeNull()
    expect(screen.queryByText('SYNTHETICDEMO2FASECRET')).toBeNull()
  })

  it('renders the enrolment form and copies backup codes via callback', () => {
    const onCopy = vi.fn()
    render(
      <>
        <TwoFactorEnrolForm
          setup={{
            totpURI: 'otpauth://totp/Obiter?secret=ABC123',
            backupCodes: [],
          }}
          qr="data:image/png;base64,AA=="
          code=""
          onCodeChange={() => undefined}
          onSubmit={() => undefined}
          error="That code is not correct."
        />
        <BackupCodesPanel codes={['AAAA-BBBB', 'CCCC-DDDD']} onCopy={onCopy} />
      </>,
    )
    expect(
      screen.getByRole('img', { name: 'QR code for your authenticator app' }),
    ).toBeTruthy()
    expect(screen.getByText('That code is not correct.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(onCopy).toHaveBeenCalledWith(['AAAA-BBBB', 'CCCC-DDDD'])
  })
})

describe('preferences and onboarding', () => {
  it('emits theme, layout, editor and optional matter tool changes', () => {
    const onThemeChange = vi.fn()
    const onPreferredEditorChange = vi.fn()
    const onPassiveTimeTrailChange = vi.fn()
    const onShowWelcomeGuide = vi.fn()
    render(
      <PreferencesSection
        themeChoice="light"
        onThemeChange={onThemeChange}
        preferredEditor="obiter"
        onPreferredEditorChange={onPreferredEditorChange}
        onPassiveTimeTrailChange={onPassiveTimeTrailChange}
        onShowWelcomeGuide={onShowWelcomeGuide}
      />,
    )
    fireEvent.click(screen.getByRole('tab', { name: /^Dark$/ }))
    expect(onThemeChange).toHaveBeenCalledWith('dark')
    fireEvent.click(screen.getByRole('tab', { name: 'Scribo (preview)' }))
    expect(onPreferredEditorChange).toHaveBeenCalledWith('scribo')
    const trail = screen.getByRole('tablist', { name: 'Passive time trail' })
    fireEvent.click(within(trail).getByRole('tab', { name: 'On' }))
    expect(onPassiveTimeTrailChange).toHaveBeenCalledWith(true)
    fireEvent.click(screen.getByRole('button', { name: 'Show welcome guide' }))
    expect(onShowWelcomeGuide).toHaveBeenCalled()
  })

  it('ticks first-run steps, hides the checklist and renders the empty home', () => {
    const onDismiss = vi.fn()
    const onAction = vi.fn()
    const steps = settings.firstRunSteps('admin', {
      hasInviteOrSecondMember: true,
      hasMatter: true,
      hasDocument: false,
      hasVerificationRun: false,
      hasRedactionRun: false,
      hasRecentSearch: false,
    })
    expect(settings.firstRunProgress(steps)).toEqual({ done: 2, total: 4 })
    render(
      <>
        <FirstRunChecklist
          steps={steps}
          onDismiss={onDismiss}
          onAction={onAction}
        />
        <HomeEmpty
          showSetupSteps
          onCreateMatter={() => undefined}
          onSearch={() => undefined}
          onStepAction={onAction}
        />
      </>,
    )
    expect(screen.getByText('2 of 4 done')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Hide checklist' }))
    expect(onDismiss).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Search the law' }))
    expect(onAction).toHaveBeenCalledWith('search')
    expect(screen.getByText('Set up your workspace')).toBeTruthy()
    expect(screen.getByText('Try a search')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Search the law'), {
      target: { value: 'exclusion clause' },
    })
    fireEvent.submit(screen.getByLabelText('Search the law').closest('form')!)
  })

  it('renders the active home queue and welcome guide steps', () => {
    render(
      <HomeRouteView
        title="Good morning, Alex"
        description={attentionSummaryText({
          queue: 4,
          flagged: 2,
          reviews: 1,
          redactDecisions: 1,
          failed: 1,
        })}
        attention={{
          items: demoAttentionItems,
          total: demoAttentionItems.length,
        }}
        recentDocuments={demoRecentDocuments}
        matters={demoMatterSummaries}
        totalMatters={4}
      />,
    )
    expect(screen.getByText('Needs your attention')).toBeTruthy()
    expect(screen.getByText('2 flagged findings')).toBeTruthy()
    expect(screen.getByText(/4 items need your attention:/)).toBeTruthy()
    expect(screen.getByText('Recent documents')).toBeTruthy()

    const steps = welcomeSteps(false)
    expect(steps.length).toBe(8)
    expect(steps.map((step) => step.title)).toContain('Your data')
    render(<WelcomeGuideSteps />)
    expect(screen.getByText('Search case law and legislation')).toBeTruthy()
    const guide = screen.getByText('Your data').closest('li')?.textContent ?? ''
    expect(guide).toContain('Send matter documents to the model provider')
  })

  it('shows attention empty copy and summary text', () => {
    render(<AttentionSection items={[]} total={0} />)
    expect(
      screen.getByText(
        'No Verify findings, redaction decisions or failed runs are waiting.',
      ),
    ).toBeTruthy()
    expect(
      attentionSummaryText({
        queue: 0,
        flagged: 0,
        reviews: 0,
        redactDecisions: 0,
        failed: 0,
      }),
    ).toBe('Nothing needs your attention right now.')
  })
})

describe('organisation, members, modules and lifecycle', () => {
  it('renames an organisation and creates one when absent', async () => {
    const onRename = vi.fn()
    render(
      <OrganisationSection
        user={demoUser}
        organisation={demoOrganisation}
        onRename={onRename}
      />,
    )
    const input = screen.getByLabelText('Organisation name') as HTMLInputElement
    fireEvent.change(input, {
      target: { value: 'Harbourview Legal LLP (Synthetic)' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save name' }))
    await waitFor(() =>
      expect(onRename).toHaveBeenCalledWith(
        'Harbourview Legal LLP (Synthetic)',
      ),
    )
    cleanup()

    const onCreate = vi.fn()
    render(
      <OrganisationSection
        user={{ ...demoUser, role: 'member' }}
        organisation={null}
        onCreate={onCreate}
      />,
    )
    fireEvent.change(screen.getByLabelText('Organisation name'), {
      target: { value: 'New Firm LLP' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create organisation' }))
    await waitFor(() => expect(onCreate).toHaveBeenCalledWith('New Firm LLP'))
  })

  it('updates require-updates policy and shows lifecycle and break-glass panels', async () => {
    const onChange = vi.fn()
    render(
      <OrganisationUpdates
        role="owner"
        onChange={onChange}
        requireUpdates={false}
      />,
    )
    fireEvent.click(screen.getByRole('switch', { name: 'Require updates' }))
    expect(onChange).toHaveBeenCalledWith(true)

    const onSoftDelete = vi.fn()
    const onStartBreakGlass = vi.fn()
    render(
      <OrganisationLifecycleAndBreakGlass
        lifecycle={{
          status: 'active',
          deletedAt: null,
          purgeAfter: null,
          reason: null,
        }}
        breakGlassSessions={demoBreakGlassSessions}
        onSoftDelete={onSoftDelete}
        onStartBreakGlass={onStartBreakGlass}
      />,
    )
    fireEvent.change(screen.getByLabelText('Reason for deletion (optional)'), {
      target: { value: 'Firm merger' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Schedule 30-day soft delete' }),
    )
    await waitFor(() =>
      expect(onSoftDelete).toHaveBeenCalledWith('Firm merger'),
    )

    fireEvent.change(screen.getByLabelText('Item ID'), {
      target: { value: 'mat_1' },
    })
    fireEvent.change(screen.getByLabelText('Compliance reason'), {
      target: { value: 'Synthetic compliance audit' },
    })
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Start read-only break-glass access',
      }),
    )
    await waitFor(() =>
      expect(onStartBreakGlass).toHaveBeenCalledWith({
        entityType: 'matter',
        entityId: 'mat_1',
        reason: 'Synthetic compliance audit',
      }),
    )
  })

  it('renders members, module overrides, invites and departed archive recovery', async () => {
    const onInvite = vi.fn()
    const onRevokeInvite = vi.fn()
    const onRestore = vi.fn()
    render(
      <MembersSection
        members={demoMembers}
        pendingInvites={demoInvites}
        departedMembers={demoDepartedMembers}
        role="owner"
        selfId="usr_alex"
        onInvite={onInvite}
        onRevokeInvite={onRevokeInvite}
        onRestoreArchive={onRestore}
      />,
    )
    expect(screen.getByText('Priya Shah')).toBeTruthy()
    const manage = screen.getByRole('button', {
      name: /module access for Priya Shah/i,
    })
    fireEvent.click(manage)
    expect(manage.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Module access for Priya Shah')).toBeTruthy()
    expect(
      screen.getByLabelText('Module access for Priya Shah: Playbooks'),
    ).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'new.member@harbourview.example' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }))
    await waitFor(() =>
      expect(onInvite).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'new.member@harbourview.example',
          role: 'member',
        }),
      ),
    )

    fireEvent.click(screen.getAllByRole('button', { name: 'Revoke' })[0]!)
    await waitFor(() => expect(onRevokeInvite).toHaveBeenCalled())
    expect(screen.getByText('Daniel Mercer')).toBeTruthy()
    fireEvent.click(screen.getAllByRole('button', { name: 'Restore' })[0]!)
    await waitFor(() => expect(onRestore).toHaveBeenCalledWith('arc_1'))
  })

  it('validates invite attestation and module permissions form', () => {
    const onInvite = vi.fn()
    render(<InviteMemberForm role="owner" onInvite={onInvite} />)
    expect(screen.getByLabelText('Role')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: 'Module permissions (optional)' }),
    )
    expect(
      screen.getByText(
        /Untouched modules inherit your organisation's defaults\./,
      ),
    ).toBeTruthy()
    expect(
      screen.getByLabelText('Initial module access for Matters'),
    ).toBeTruthy()
  })

  it('updates modules, status badges and seat usage', async () => {
    const onUpdate = vi.fn()
    render(<ModulesSection modules={demoModules} onUpdate={onUpdate} />)
    expect(screen.getByText('Organisation modules')).toBeTruthy()
    expect(
      screen.getAllByText(/Verified legal-professional eligibility required/)
        .length,
    ).toBe(3)
    const enabled = screen.getByRole('switch', { name: 'Enable Matters' })
    fireEvent.click(enabled)
    expect(onUpdate).toHaveBeenCalledWith('matters', { enabled: false })
    expect(screen.getByText('5 / Unlimited')).toBeTruthy()
    cleanup()

    render(<ModulesSection modules={[]} notAvailable />)
    expect(
      screen.getByText('Module controls are not available yet'),
    ).toBeTruthy()
  })

  it('renders departed members independently with not-available state', () => {
    render(<settings.DepartedMembersSection members={demoDepartedMembers} />)
    expect(screen.getByText('Departed members & 30-day archive')).toBeTruthy()
    cleanup()
    render(<settings.DepartedMembersSection notAvailable />)
    expect(
      screen.getByText('Departed member archive is not available yet'),
    ).toBeTruthy()
  })
})

describe('audit, activity and model traces', () => {
  it('renders the audit timeline with hashes, redaction and manifest export', async () => {
    const onExportManifest = vi.fn().mockResolvedValue({
      signed: true as const,
      keyId: 'key-1',
      entryCount: 2,
    })
    render(
      <AuditTimeline
        events={demoAuditEvents}
        matterId="mat_1"
        onExportManifest={onExportManifest}
      />,
    )
    expect(screen.getByText('Private item (access removed)')).toBeTruthy()
    expect(screen.getByText(/Document · version · created/i)).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: 'Export tamper-evident manifest' }),
    )
    await waitFor(() =>
      expect(screen.getByText(/Ed25519 signed · key-1/)).toBeTruthy(),
    )
  })

  it('filters the audit log and downloads CSV', async () => {
    const onDownloadCsv = vi.fn()
    render(
      <AuditLogSection
        events={demoAuditEvents}
        onDownloadCsv={onDownloadCsv}
      />,
    )
    fireEvent.change(screen.getByLabelText('Action or search'), {
      target: { value: 'invite.sent' },
    })
    expect(screen.getByText(/Invite · sent/i)).toBeTruthy()
    expect(screen.queryByText(/Document · version · created/i)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }))
    await waitFor(() =>
      expect(onDownloadCsv).toHaveBeenCalledWith('all', 'invite.sent'),
    )
    expect(buildAuditEventsUrl('web', 'invite', 'csv')).toBe(
      '/api/organisations/audit-events?surface=web&action=invite&format=csv',
    )
  })

  it('renders my activity, empty and unavailable states', () => {
    render(<settings.MyActivitySection events={demoAuditEvents.slice(0, 2)} />)
    expect(screen.getByText('My activity')).toBeTruthy()
    cleanup()
    render(<settings.MyActivitySection notAvailable />)
    expect(
      screen.getByText('Activity history is not available yet'),
    ).toBeTruthy()
  })

  it('filters model traces and exports signed provenance certificates', async () => {
    const onDownloadCsv = vi.fn()
    render(
      <ModelTracesSection
        traces={demoModelTraces}
        onDownloadCsv={onDownloadCsv}
      />,
    )
    expect(screen.getByText('Model call traces')).toBeTruthy()
    expect(screen.getByText(/ollama\/qwen2.5:7b-instruct/)).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Provider or model'), {
      target: { value: 'qwen' },
    })
    expect(screen.getByText(/ollama\/qwen2.5:7b-instruct/)).toBeTruthy()
    expect(screen.queryByText(/anthropic\/claude-sonnet-4-5/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }))
    await waitFor(() =>
      expect(onDownloadCsv).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'qwen' }),
      ),
    )
    expect(
      buildModelTracesUrl(
        {
          moduleId: 'agent',
          routeOwner: 'all',
          outcome: 'ok',
          provider: 'anthropic',
        },
        'csv',
      ),
    ).toBe(
      '/api/organisations/model-traces?moduleId=agent&outcome=ok&provider=anthropic&format=csv',
    )
    const onExport = vi.fn().mockResolvedValue({
      signed: true as const,
      keyId: 'cert-key',
      traceCount: 3,
    })
    render(
      <ModelTraceInspector
        traces={demoModelTraces.slice(0, 1)}
        matterId="mat_1"
        onExportCertificate={onExport}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Export certificate' }))
    await waitFor(() =>
      expect(
        screen.getByText(/Exported Ed25519-signed certificate/),
      ).toBeTruthy(),
    )
  })
})

describe('agent settings and model connections', () => {
  const settingsValue: OrganisationAgentSettings = {
    ...demoAgentSettings,
    accessMode: 'managed_eu',
    strictLockdown: false,
    managedMatterOptOut: false,
    monthlyUsage: {
      periodYm: '2026-12',
      usedMicros: 45_000_000,
      reservedMicros: 2_000_000,
      capMicros: 100_000_000,
    },
  }

  it('changes access mode, EU lockdown and managed usage', () => {
    const onUpdate = vi.fn()
    render(
      <OrganisationAgentAccessSection
        settings={settingsValue}
        onUpdate={onUpdate}
      />,
    )
    expect(screen.getByText(/Monthly Managed EU usage/)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'BYOK' }))
    expect(onUpdate).toHaveBeenCalledWith({ accessMode: 'byok' })
    fireEvent.click(
      screen.getByRole('switch', { name: 'EU sovereign lockdown' }),
    )
    expect(onUpdate).toHaveBeenCalledWith({
      strictLockdown: true,
      accessMode: 'managed_eu',
    })
    fireEvent.click(
      screen.getByRole('switch', {
        name: 'Opt out of sending matter documents to Managed EU',
      }),
    )
    expect(onUpdate).toHaveBeenCalledWith({ managedMatterOptOut: true })
  })

  it('renders monthly usage and read-only agent settings', () => {
    render(
      <MonthlyUsageCard
        usage={{
          periodYm: '2026-12',
          usedMicros: 12_000_000,
          reservedMicros: 1_000_000,
          capMicros: 20_000_000,
        }}
      />,
    )
    expect(screen.getByText('$12.00 / $20.00 (65%)')).toBeTruthy()
    expect(screen.getByRole('progressbar')).toBeTruthy()
  })

  it('edits the organisation model, including Ollama local presets', async () => {
    const onSave = vi.fn()
    const models: AgentModelSummary[] = demoProviderModels
    render(
      <AgentModelForm
        settings={{
          ...settingsValue,
          keyLastFour: '4f2a',
          keySetAt: '2026-11-02T10:30:00Z',
        }}
        providerModels={models}
        onSave={onSave}
      />,
    )
    expect(screen.getByText('Key ending 4f2a, set 2 Nov 2026')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'Ollama (local)' }))
    expect(screen.getByTestId('ollama-zero-egress-notice')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Remove key' }))
    await waitFor(() =>
      expect(
        (
          screen.getByRole('button', {
            name: 'Save model',
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(false),
    )
    fireEvent.change(screen.getByLabelText('Ollama (local) model id'), {
      target: { value: 'qwen2.5:7b-instruct' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save model' }))
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          model: expect.objectContaining({
            provider: 'ollama',
            modelId: 'qwen2.5:7b-instruct',
          }),
        }),
      ),
    )
  })

  it('shows organisation model summary and edit toggle', () => {
    render(
      <settings.OrganisationModelBlock
        organisationId="org_harbourview"
        settings={{
          ...settingsValue,
          model: {
            provider: 'anthropic',
            modelId: 'claude-sonnet-4-5',
            snapshot: null,
            baseUrl: null,
          },
          keyLastFour: '4f2a',
        }}
      />,
    )
    expect(screen.getByText('claude-sonnet-4-5')).toBeTruthy()
    expect(screen.getByText(/Medium thinking · Key ending 4f2a/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    expect(screen.getByRole('button', { name: 'Save model' })).toBeTruthy()
  })

  it('edits personal model route and calls save', async () => {
    const onSave = vi.fn()
    render(
      <UserAgentModelSection
        settings={demoUserAgentSettings}
        onSave={onSave}
      />,
    )
    expect(screen.getByText('qwen2.5:7b-instruct')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    fireEvent.change(screen.getByLabelText('Model'), {
      target: { value: 'llama3.1:8b-instruct' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save route' }))
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: 'ollama',
          model: 'llama3.1:8b-instruct',
        }),
      ),
    )
  })

  it('adds and removes agent connections and toggles connection models', async () => {
    const onSave = vi.fn()
    render(
      <AgentConnections
        connections={demoAgentConnections}
        onSave={onSave}
        onRemove={() => undefined}
      />,
    )
    expect(
      screen.getByText('Harbourview OpenAI-compatible gateway'),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add connection' }))
    expect(screen.getByRole('dialog', { name: 'Add connection' })).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Connection name'), {
      target: { value: 'Synthetic local gateway' },
    })
    fireEvent.change(screen.getByLabelText('Base URL'), {
      target: { value: 'https://gateway.harbourview.example/v1' },
    })
    fireEvent.change(screen.getByLabelText('API key'), {
      target: { value: 'sk-synthetic-demo' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Save and load models' }),
    )
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Synthetic local gateway',
          baseUrl: 'https://gateway.harbourview.example/v1',
        }),
        undefined,
      ),
    )
    cleanup()

    const onProbe = vi.fn()
    function Harness() {
      const [enabled, setEnabled] = useState<string[] | null>(['gpt-4.1-mini'])
      return (
        <ConnectionModels
          connectionId="conn_demo"
          models={[
            { id: 'gpt-4.1-mini', name: 'GPT 4.1 mini' },
            { id: 'gpt-4.1', name: 'GPT 4.1' },
          ]}
          enabled={enabled}
          setEnabled={setEnabled}
          onProbe={onProbe}
        />
      )
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'GPT 4.1 (gpt-4.1)' }))
    expect(screen.getByText('2 of 2 turned on.')).toBeTruthy()
  })

  it('renders the agent section with policy switches and save state', async () => {
    const onUpdate = vi.fn()
    render(
      <AgentSection
        user={demoUser}
        organisation={demoOrganisation}
        settings={settingsValue}
        userSettings={demoUserAgentSettings}
        connections={demoAgentConnections}
        providerModels={demoProviderModels}
        onUpdate={onUpdate}
      />,
    )
    expect(screen.getByText('Access mode & EU sovereignty')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('switch', {
        name: 'Send matter documents to the model provider',
      }),
    )
    expect(onUpdate).toHaveBeenCalledWith({ matterTextToModel: true })
    expect(screen.getByText('Personal model routes')).toBeTruthy()
  })
})

describe('integrations', () => {
  it('filters and opens integration detail with access, safety and capabilities', () => {
    render(
      <IntegrationsSection
        integrations={settings.INTEGRATIONS}
        canManage
        organisationName={demoOrganisation.name}
        discordStatus={demoDiscordStatus}
        connected={demoConnectedIntegrations}
        connections={demoIntegrationConnections}
        identities={demoChannelIdentities}
      />,
    )
    expect(screen.getByText('Active connections')).toBeTruthy()
    expect(screen.getByText('Microsoft 365 Outlook')).toBeTruthy()
    expect(screen.getAllByText('Slack').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Discord').length).toBeGreaterThan(0)
    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Search integrations' }),
      {
        target: { value: 'Slack' },
      },
    )
    expect(screen.getAllByText('Planned').length).toBeGreaterThan(0)
    expect(screen.queryByText('Google Chat')).toBeNull()

    fireEvent.click(screen.getByRole('link', { name: 'Open Slack' }))
    expect(screen.getByRole('heading', { name: 'Slack' })).toBeTruthy()
    expect(screen.getByText('Planned. Not available yet.')).toBeTruthy()
    expect(screen.getByText('What the agent can do')).toBeTruthy()
    expect(screen.getByText('Access and safety')).toBeTruthy()
    expect(
      screen.getByText(
        'Coming with Slack. These abilities switch on when it ships.',
      ),
    ).toBeTruthy()
    fireEvent.click(screen.getByText('All integrations'))
    expect(screen.getByText('Active connections')).toBeTruthy()
  })

  it('governs connection policy and validates channel identity linking', async () => {
    const onUpdatePolicy = vi.fn()
    const onRevokeConnection = vi.fn()
    const onCreateConnection = vi.fn()
    const onCreateIdentity = vi.fn()
    const onDeleteIdentity = vi.fn()
    render(
      <settings.GovernedConnectionsPanel
        connections={demoIntegrationConnections}
        identities={demoChannelIdentities}
        canManage
        onUpdatePolicy={onUpdatePolicy}
        onRevokeConnection={onRevokeConnection}
        onCreateConnection={onCreateConnection}
        onCreateIdentity={onCreateIdentity}
        onDeleteIdentity={onDeleteIdentity}
      />,
    )
    expect(screen.getByText('Verified channel identities')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('switch', {
        name: 'Read-only mode for Microsoft 365 Outlook',
      }),
    )
    expect(onUpdatePolicy).toHaveBeenCalledWith('ic_1', false)

    fireEvent.click(
      screen.getByRole('button', { name: 'Revoke Practice MCP server' }),
    )
    expect(onRevokeConnection).toHaveBeenCalledWith('ic_2')

    fireEvent.click(screen.getByRole('button', { name: 'Connect' }))
    fireEvent.change(screen.getByLabelText('Display label'), {
      target: { value: 'Synthetic MCP' },
    })
    fireEvent.change(screen.getByLabelText('API token or secret'), {
      target: { value: 'secret-demo' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save connection' }))
    await waitFor(() =>
      expect(onCreateConnection).toHaveBeenCalledWith(
        expect.objectContaining({
          displayLabel: 'Synthetic MCP',
          readOnlyOverride: true,
        }),
      ),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Link identity' }))
    fireEvent.change(screen.getByLabelText('External handle'), {
      target: { value: '@new.user' },
    })
    fireEvent.change(screen.getByLabelText('External tenant ID'), {
      target: { value: 'T-01' },
    })
    fireEvent.change(screen.getByLabelText('External user ID'), {
      target: { value: 'U-01' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Link identity' }))
    await waitFor(() =>
      expect(onCreateIdentity).toHaveBeenCalledWith(
        expect.objectContaining({ externalHandle: '@new.user' }),
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Unlink @alex.morgan' }))
    expect(onDeleteIdentity).toHaveBeenCalledWith('ci_1')
  })
})

describe('matters and playbooks', () => {
  it('filters, selects and previews matters and opens matter detail', () => {
    const onOpenMatter = vi.fn()
    render(
      <MattersRouteView
        matters={demoMatters}
        documentsByMatter={demoDocumentsByMatter}
        openWork={demoOpenWorkByMatter}
        onOpenMatter={onOpenMatter}
      />,
    )
    expect(
      screen.getByText(
        '4 matters, most recently active first. 4 have open work.',
      ),
    ).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Search matters'), {
      target: { value: 'Harrowgate' },
    })
    expect(
      screen.getAllByRole('button', { name: /Harrowgate Housing Association/ })
        .length,
    ).toBeGreaterThan(0)
    expect(
      screen.queryByRole('button', { name: /Foxglove Logistics Ltd/ }),
    ).toBeNull()
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Open Harrowgate Housing Association',
      }),
    )
    expect(onOpenMatter).toHaveBeenCalledWith('mat_2')
  })

  it('renders matter detail, updates saved sources and generates an export pack', async () => {
    const onGenerateExportPack = vi.fn().mockResolvedValue({
      matterName: 'Foxglove Logistics Ltd',
      documents: [{ documentId: 'doc_1' }, { documentId: 'doc_2' }],
      redactionSchedule: [],
      verificationReport: [],
      signatureAlgorithm: 'ed25519' as const,
      keyId: 'key-1',
      manifestSha256: 'abcdef1234567890abcdef1234567890',
    })
    const onRemoveSource = vi.fn()
    render(
      <MatterRouteView
        matter={demoMatters[0]!}
        documents={demoMatterDocuments.filter(
          (doc) => doc.matterId === 'mat_1',
        )}
        openWork={demoOpenWorkByMatter.get('mat_1') ?? null}
        sources={demoSavedSources}
        isOwner
        onGenerateExportPack={onGenerateExportPack}
        onRemoveSource={onRemoveSource}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Foxglove Logistics Ltd' }),
    ).toBeTruthy()
    expect(
      screen.getByText('Witness statement — Fenwick (synthetic).docx'),
    ).toBeTruthy()
    expect(screen.getByText('Client & court export pack')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Export pack' }))
    await waitFor(() =>
      expect(screen.getByText(/Signed \(key-1\)/)).toBeTruthy(),
    )
    expect(screen.getByText(/sha256:abcdef123456…/)).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Foxglove Logistics Ltd v Harrowgate HA (Synthetic) from this matter',
      }),
    )
    expect(onRemoveSource).toHaveBeenCalled()
  })

  it('renders the matter overview empty state and saved sources loading state', () => {
    render(
      <>
        <settings.MatterOverview
          matter={demoMatters[0]!}
          openWork={{
            flaggedFindings: 0,
            reviewFindings: 0,
            redactionDecisions: 0,
            failed: 0,
            total: 0,
          }}
        />
        <MatterSavedSources sources={[]} />
        <MatterExportPackSection matterName="Foxglove" enabled={false} />
      </>,
    )
    expect(screen.getByText('Nothing is waiting on a person.')).toBeTruthy()
    expect(screen.getByText(/No sources saved yet/)).toBeTruthy()
    expect(screen.queryByText('Client & court export pack')).toBeNull()
  })

  it('filters playbook rules by severity and compiles a new playbook', async () => {
    const onCompile = vi.fn()
    const onDelete = vi.fn()
    render(
      <PlaybooksRouteView
        playbooks={demoPlaybooks}
        rulesByPlaybook={demoPlaybookRules}
        onCompile={onCompile}
        onDelete={onDelete}
      />,
    )
    expect(
      screen.getAllByText('Commercial supply agreements (synthetic)').length,
    ).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Unacceptable (1)' }))
    expect(screen.getByText('Uncapped IP infringement indemnity.')).toBeTruthy()
    expect(
      screen.queryByText('Cap aggregate liability at 12 months fees.'),
    ).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Compile from guide' }))
    fireEvent.change(screen.getByLabelText('Playbook name'), {
      target: { value: 'Synthetic Playbook' },
    })
    fireEvent.change(screen.getByLabelText('Source filename'), {
      target: { value: 'guide.txt' },
    })
    fireEvent.change(screen.getByLabelText(/Guide text/), {
      target: {
        value:
          '§ 4.2 Limitation of liability | Standard: cap fees for twelve months.',
      },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Compile playbook' }))
    await waitFor(() =>
      expect(onCompile).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Synthetic Playbook' }),
      ),
    )
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Delete SaaS reseller guide (synthetic)',
      }),
    )
    expect(onDelete).toHaveBeenCalledWith('pb_2')
  })

  it('validates compile-playbook form input', async () => {
    render(
      <CompilePlaybookForm
        onCompile={() => undefined}
        onCancel={() => undefined}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Compile playbook' }))
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toContain(
        'Provide a playbook name',
      ),
    )
  })
})

describe('auth and access screens', () => {
  it('switches sign-in method, emits magic link and enters two-factor', async () => {
    const onMagicLink = vi.fn().mockResolvedValue({ ok: true })
    render(<SignInRouteView embedded onMagicLink={onMagicLink} />)
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'alex.morgan@harbourview.example' },
    })
    fireEvent.click(screen.getByRole('tab', { name: 'Email link' }))
    fireEvent.click(screen.getByRole('button', { name: 'Send sign-in link' }))
    await waitFor(() =>
      expect(onMagicLink).toHaveBeenCalledWith({
        email: 'alex.morgan@harbourview.example',
        inviteToken: undefined,
      }),
    )
    expect(screen.getByRole('status').textContent).toContain(
      'Check your email for a sign-in link.',
    )
    cleanup()

    const onPasswordSignIn = vi
      .fn()
      .mockResolvedValue({ ok: true, twoFactor: true })
    render(<SignInRouteView embedded onPasswordSignIn={onPasswordSignIn} />)
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'alex.morgan@harbourview.example' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'synthetic-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Two-factor authentication' }),
      ).toBeTruthy(),
    )
  })

  it('validates the two-factor code length and verifies', async () => {
    const onVerify = vi.fn().mockResolvedValue({ ok: true })
    render(<SignInTwoFactorStep onVerify={onVerify} />)
    const verify = screen.getByRole('button', {
      name: 'Verify and sign in',
    }) as HTMLButtonElement
    expect(verify.disabled).toBe(true)
    fireEvent.change(screen.getByLabelText('Authentication code'), {
      target: { value: '123456' },
    })
    expect(verify.disabled).toBe(false)
    fireEvent.click(verify)
    await waitFor(() =>
      expect(onVerify).toHaveBeenCalledWith({
        code: '123456',
        backupCode: false,
        trustDevice: false,
      }),
    )
    fireEvent.click(screen.getByRole('switch', { name: 'Use a backup code' }))
    expect(
      (screen.getByLabelText('Backup code') as HTMLInputElement).value,
    ).toBe('')
  })

  it('handles forgot and reset password states', async () => {
    const onRequestReset = vi.fn().mockResolvedValue({ ok: true })
    render(<ForgotPasswordRouteView embedded onRequestReset={onRequestReset} />)
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'alex.morgan@harbourview.example' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Check your email' }),
      ).toBeTruthy(),
    )
    cleanup()

    render(<ResetPasswordRouteView embedded tokenValid={false} />)
    expect(
      screen.getByRole('heading', { name: 'This link has expired' }),
    ).toBeTruthy()
    cleanup()

    render(<ResetPasswordRouteView embedded />)
    expect(
      screen.getByRole('heading', { name: 'This link has expired' }),
    ).toBeTruthy()
    expect(screen.queryByLabelText('New password')).toBeNull()
    cleanup()

    const onResetPassword = vi.fn().mockResolvedValue({ ok: true })
    render(
      <ResetPasswordRouteView
        embedded
        token="reset-token"
        onResetPassword={onResetPassword}
      />,
    )
    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'a-strong-password' },
    })
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'different-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }))
    expect(screen.getByText('Passwords do not match.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'a-strong-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset password' }))
    await waitFor(() =>
      expect(onResetPassword).toHaveBeenCalledWith(
        'reset-token',
        'a-strong-password',
      ),
    )
  })

  it('renders account setup and access setup states', async () => {
    const onCreate = vi.fn()
    render(
      <AccessSetupRouteView
        embedded
        status="verified"
        approvedEmail="alex.morgan@harbourview.example"
        onCreate={onCreate}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Set up your account' }),
    ).toBeTruthy()
    expect(
      (screen.getByLabelText('Email you confirmed') as HTMLInputElement)
        .readOnly,
    ).toBe(true)
    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Alex Morgan' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'a-strong-password' },
    })
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'a-strong-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Alex Morgan',
          email: 'alex.morgan@harbourview.example',
        }),
      ),
    )
    cleanup()
    render(<AccessSetupRouteView embedded status="invalid" />)
    expect(screen.getByRole('status').textContent).toContain(
      'This link is invalid, expired or already used.',
    )
  })

  it('validates request access, renders bot check and submits', async () => {
    const onSubmit = vi.fn()
    render(
      <RequestAccessRouteView
        embedded
        botCheckSiteKey="synthetic-key"
        botCheckState={{ status: 'passed', token: 'synthetic-token' }}
        onSubmit={onSubmit}
      />,
    )
    expect(screen.getByText('Browser check passed')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Request access' }))
    expect(screen.getByText('Name is required.')).toBeTruthy()
    expect(screen.getByText('I am a…')).toBeTruthy()
    expect(
      screen.getByText(
        'Accept the terms of service, confirm you have read the privacy policy and confirm your details before sending.',
      ),
    ).toBeTruthy()
    const validate = validateRequestAccess({
      name: 'Alex Morgan',
      email: 'alex.morgan@harbourview.example',
      category: 'legal_professional',
      country: 'england_and_wales',
      organisationName: 'Harbourview Legal LLP',
      setUpOrganisation: true,
      acceptedTerms: true,
      acceptedPrivacyNotice: true,
      detailsAreTrue: true,
    })
    expect(validate.input).not.toBeNull()
    expect(validate.errors).toEqual({})
  })

  it('shows pending bot check and confirmation outcomes', () => {
    render(
      <RequestAccessRouteView
        embedded
        botCheckSiteKey="synthetic-key"
        botCheckState={{ status: 'pending' }}
      />,
    )
    const submit = screen.getByRole('button', {
      name: 'Checking your browser…',
    }) as HTMLButtonElement
    expect(submit.disabled).toBe(true)
    expect(screen.getByText('Checking your browser')).toBeTruthy()
    cleanup()

    render(
      <BotCheck state={{ status: 'unavailable' }} onRetry={() => undefined} />,
    )
    expect(
      screen.getByText("We couldn't confirm you're not a bot"),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
    cleanup()

    render(
      <RequestAccessConfirmRouteView
        embedded
        outcome={{ status: 'pending_review' }}
      />,
    )
    expect(
      screen.getByRole('heading', {
        name: "We're confirming your organisation",
      }),
    ).toBeTruthy()
    cleanup()
    render(
      <RequestAccessConfirmRouteView
        embedded
        outcome={{ status: 'expired' }}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'This link has expired' }),
    ).toBeTruthy()
  })

  it('handles invite accept, failure and signed-out register branches', () => {
    const onAccept = vi.fn()
    render(
      <AcceptInviteRouteView
        embedded
        signedIn
        token="invite-token"
        preview={{
          organisationName: 'Harbourview Legal LLP',
          invitedByName: 'Priya Shah',
          invitedEmail: 'alex.morgan@harbourview.example',
          matchesSessionEmail: true,
        }}
        onAccept={onAccept}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Accept organisation invite' }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Accept invite' }))
    expect(onAccept).toHaveBeenCalled()
    cleanup()

    const failure: AcceptFailure = { kind: 'wrong_email' }
    render(
      <AcceptInviteRouteView
        embedded
        signedIn
        token="invite-token"
        failure={failure}
        preview={{
          organisationName: 'Harbourview Legal LLP',
          invitedByName: 'Priya Shah',
          matchesSessionEmail: false,
        }}
      />,
    )
    expect(
      screen.getAllByText('This invite was sent to a different email address')
        .length,
    ).toBeGreaterThan(0)
    cleanup()

    render(<AcceptInviteRouteView embedded token="" />)
    expect(screen.getByText('This invite link is incomplete')).toBeTruthy()
    cleanup()

    render(
      <AcceptInviteRouteView
        embedded
        token="invite-token"
        preview={{
          organisationName: 'Harbourview Legal LLP',
          invitedByName: 'Priya Shah',
          invitedEmail: 'maya@harbourview.example',
          canRegister: true,
        }}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Join Harbourview Legal LLP' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Create account and join' }),
    ).toBeTruthy()
  })

  it('renders InviteMemberForm attestation and validates empty name', () => {
    render(
      <AccountSetupForm
        approvedEmail="alex.morgan@harbourview.example"
        onCreate={() => undefined}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByRole('alert').textContent).toContain(
      'Password must be at least',
    )
  })

  it('renders auth settings navigation and switches sections', () => {
    const onSelect = vi.fn()
    render(
      <SettingsRouteView
        current="account"
        onSelect={onSelect}
        sections={settings.SETTINGS_SECTIONS}
      >
        <AccountSection user={demoUser} />
      </SettingsRouteView>,
    )
    expect(
      screen.getByRole('navigation', { name: 'Settings sections' }),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Security' }))
    expect(onSelect).toHaveBeenCalledWith('security')
  })
})

describe('settings accessibility smoke checks', () => {
  it('has no axe violations in settings, integrations and auth views', async () => {
    const { container } = render(
      <main>
        <SettingsRouteView current="account" onSelect={() => undefined}>
          <AccountSection
            user={demoUser}
            sessions={demoSessions.slice(0, 1)}
            currentSessionId="ses_current"
          />
          <SecuritySection enabled enabledAt={demoUser.twoFactorEnabledAt} />
        </SettingsRouteView>
      </main>,
    )
    const settingsResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(settingsResults.violations).toEqual([])
    cleanup()

    const integrations = render(
      <main>
        <IntegrationsSection
          integrations={settings.INTEGRATIONS}
          canManage
          organisationName={demoOrganisation.name}
          discordStatus={demoDiscordStatus}
          connected={demoConnectedIntegrations}
          connections={demoIntegrationConnections}
          identities={demoChannelIdentities}
        />
      </main>,
    )
    const integrationResults = await axe.run(integrations.container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(integrationResults.violations).toEqual([])
  })

  it('has no axe violations in auth and home compositions', async () => {
    const auth = render(
      <RequestAccessRouteView
        embedded
        botCheckSiteKey="synthetic-key"
        botCheckState={{ status: 'passed', token: 'token' }}
      />,
    )
    const authResults = await axe.run(auth.container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(authResults.violations).toEqual([])
    cleanup()

    const home = render(
      <main>
        <HomeRouteView
          title="Good morning, Alex"
          description="2 items need your attention."
          attention={{
            items: demoAttentionItems,
            total: demoAttentionItems.length,
          }}
          recentDocuments={demoRecentDocuments}
          matters={demoMatterSummaries}
          totalMatters={4}
        />
      </main>,
    )
    const homeResults = await axe.run(home.container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(homeResults.violations).toEqual([])
  })
})
