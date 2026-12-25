import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function openScenario(page: Page, name: string) {
  const section = page.locator('#settings')
  await section.scrollIntoViewIfNeeded()
  await section
    .locator('.catalogue-settings-tabs')
    .getByRole('tab', { name, exact: true })
    .click()
  return section
}

async function openSettingsSection(page: Page, name: string) {
  const section = await openScenario(page, 'Settings')
  await section
    .locator('.ob-settings-nav')
    .getByRole('button', { name, exact: true })
    .click()
  return section
}

test('settings sections navigate, save profile changes and flow through security and 2FA', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const section = await openScenario(page, 'Settings')

  await expect(
    section.getByRole('heading', { level: 1, name: 'Account', exact: true }),
  ).toBeVisible()
  const name = section.getByLabel('Name')
  await name.fill('Alexandra Morgan')
  await section.getByRole('button', { name: 'Save changes' }).click()
  await expect(name).toHaveValue('Alexandra Morgan')
  await expect(section.getByText('Saved')).toBeVisible()
  await expect(section.getByText('Chrome on macOS')).toBeVisible()
  await expect(section.getByText('Obiter desktop app')).toBeVisible()

  await section
    .locator('.ob-settings-nav')
    .getByRole('button', { name: 'Security', exact: true })
    .click()
  await expect(
    section.getByRole('heading', { level: 1, name: 'Security', exact: true }),
  ).toBeVisible()
  await section
    .getByLabel('Current password', { exact: true })
    .fill('old-password')
  await section
    .getByLabel('New password', { exact: true })
    .fill('a-strong-password')
  await section
    .getByLabel('Confirm new password', { exact: true })
    .fill('different-password')
  await section.getByRole('button', { name: 'Change password' }).click()
  await expect(
    section.getByText('The new passwords do not match.'),
  ).toBeVisible()
  await section
    .getByLabel('Confirm new password', { exact: true })
    .fill('a-strong-password')
  await section.getByRole('button', { name: 'Change password' }).click()
  await expect(section.getByText('Saved')).toBeVisible()

  await section.getByRole('button', { name: 'Regenerate backup codes' }).click()
  await section
    .getByLabel('Confirm your password', { exact: true })
    .fill('synthetic-password')
  await section.getByRole('button', { name: 'Regenerate codes' }).click()
  await expect(section.getByText('4F2A-91BC-7D0E')).toBeVisible()
  await section.getByRole('button', { name: 'Done' }).click()

  await section
    .locator('.ob-settings-nav')
    .getByRole('button', { name: 'Preferences', exact: true })
    .click()
  await section.getByRole('tab', { name: 'Dark', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await section.getByRole('tab', { name: 'Light (default)' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const trail = section.getByRole('tablist', { name: 'Passive time trail' })
  await trail.getByRole('tab', { name: 'On', exact: true }).click()
  await expect(
    trail.getByRole('tab', { name: 'On', exact: true }),
  ).toHaveAttribute('aria-selected', 'true')

  const organisationSection = await openSettingsSection(page, 'Organisation')
  await expect(
    organisationSection.getByRole('heading', {
      level: 1,
      name: 'Organisation',
    }),
  ).toBeVisible()
  const orgName = organisationSection.getByLabel('Organisation name')
  await orgName.fill('Harbourview Legal LLP')
  await expect(
    organisationSection.getByRole('button', { name: 'Save name' }),
  ).toBeDisabled()
  await orgName.fill('Harbourview Legal (Synthetic)')
  await organisationSection.getByRole('button', { name: 'Save name' }).click()
  await expect(
    organisationSection.getByText('Saved', { exact: true }),
  ).toBeVisible()
  await organisationSection
    .getByLabel('Reason for deletion (optional)')
    .fill('Synthetic merger')
  await organisationSection
    .getByRole('button', { name: 'Schedule 30-day soft delete' })
    .click()
  await expect(organisationSection.getByText('Pending purge')).toBeVisible()
  await organisationSection
    .getByRole('button', { name: 'Restore organisation' })
    .click()
  await expect(
    organisationSection.getByText('Organisation restored to active status.'),
  ).toBeVisible()

  const members = await openSettingsSection(page, 'Members')
  await members
    .getByRole('button', { name: /module access for Priya Shah/i })
    .click()
  await expect(
    members
      .locator('#member-modules-usr_priya')
      .getByText('Module access for Priya Shah'),
  ).toBeVisible()
  await members.getByLabel('Email').fill('new.member@harbourview.example')
  await members.getByRole('button', { name: 'Send invite' }).click()
  await expect(
    members.getByText('new.member@harbourview.example'),
  ).toBeVisible()

  const modules = await openSettingsSection(page, 'Modules')
  await expect(modules.getByText('Organisation modules')).toBeVisible()
  await modules.getByRole('switch', { name: 'Enable Tabular review' }).click()
  await expect(
    modules.getByRole('switch', { name: 'Enable Tabular review' }),
  ).toBeChecked()

  const audit = await openSettingsSection(page, 'Audit log')
  await audit.getByLabel('Action or search').fill('invite.sent')
  await expect(audit.getByText('Invite · sent')).toBeVisible()
  await expect(audit.getByText('Document · version · created')).toHaveCount(0)

  const traces = await openSettingsSection(page, 'Model traces')
  await traces.getByLabel('Provider or model').fill('qwen')
  await expect(traces.getByText('ollama/qwen2.5:7b-instruct')).toBeVisible()
  await expect(traces.getByText('anthropic/claude-sonnet-4-5')).toHaveCount(0)

  const agent = await openSettingsSection(page, 'Agent')
  await expect(agent.getByText('Access mode & EU sovereignty')).toBeVisible()
  await agent
    .getByRole('switch', {
      name: 'Send matter documents to the model provider',
    })
    .click()
  await expect(
    agent.getByRole('switch', {
      name: 'Send matter documents to the model provider',
    }),
  ).toBeChecked()
  const modelBlock = agent.locator(
    '.ob-settings-block:has(#settings-agent-heading)',
  )
  await modelBlock.getByRole('button', { name: 'Edit' }).click()
  await modelBlock
    .getByRole('tab', { name: 'Ollama (local)', exact: true })
    .click()
  await expect(
    modelBlock.getByTestId('ollama-zero-egress-notice'),
  ).toBeVisible()

  expect(errors).toEqual([])
})

test('integrations directory filters, opens details and governs connections', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const section = await openScenario(page, 'Integrations')

  await expect(section.getByText('Active connections')).toBeVisible()
  await expect(section.getByText('Verified channel identities')).toBeVisible()
  await expect(
    section.getByRole('link', { name: 'Open Discord' }),
  ).toBeVisible()

  await section.getByLabel('Search integrations').fill('Slack')
  await expect(section.getByRole('link', { name: 'Open Slack' })).toBeVisible()
  await expect(
    section.getByRole('link', { name: 'Open Microsoft Teams' }),
  ).toHaveCount(0)
  await section.getByRole('link', { name: 'Open Slack' }).click()
  await expect(
    section.getByRole('heading', { name: 'Slack', exact: true }),
  ).toBeVisible()
  await expect(section.getByText('Planned. Not available yet.')).toBeVisible()
  await expect(section.getByText('Access and safety')).toBeVisible()
  await expect(section.getByText('What the agent can do')).toBeVisible()
  await section.getByText('All integrations').click()

  await section.getByLabel('Search integrations').fill('')
  await section.getByRole('link', { name: 'Open Discord' }).click()
  await expect(
    section.getByRole('heading', { name: 'Add Heilbron to Discord' }),
  ).toBeVisible()
  await expect(
    section.getByText('Ontology maps', { exact: true }),
  ).toBeVisible()
  await section.getByText('All integrations').click()

  const outlook = section.getByText('Microsoft 365 Outlook')
  await expect(outlook).toBeVisible()
  await section
    .getByRole('switch', { name: 'Read-only mode for Microsoft 365 Outlook' })
    .click()
  await expect(
    section.getByRole('switch', {
      name: 'Read-only mode for Microsoft 365 Outlook',
    }),
  ).not.toBeChecked()

  await section.getByRole('button', { name: 'Connect', exact: true }).click()
  await section.getByLabel('Display label').fill('Synthetic MCP endpoint')
  await section.getByLabel('API token or secret').fill('synthetic-secret')
  await section.getByRole('button', { name: 'Save connection' }).click()
  await expect(section.getByText('Synthetic MCP endpoint')).toBeVisible()

  await section.getByRole('button', { name: 'Link identity' }).click()
  await section.getByLabel('External handle').fill('@new.identity')
  await section.getByLabel('External tenant ID').fill('T-100')
  await section.getByLabel('External user ID').fill('U-100')
  await section.getByRole('button', { name: 'Link identity' }).click()
  await expect(section.getByText('@new.identity')).toBeVisible()

  expect(errors).toEqual([])
})

test('home, matters, onboarding and playbooks scenarios work end to end', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')

  const home = await openScenario(page, 'Home')
  await expect(
    home.getByRole('heading', { name: 'Good morning, Alex' }),
  ).toBeVisible()
  await expect(home.getByText('Needs your attention')).toBeVisible()
  await expect(home.getByText('2 flagged findings')).toBeVisible()
  await expect(home.getByText('Recent documents')).toBeVisible()
  await expect(home.getByText('Your matters')).toBeVisible()

  const matters = await openScenario(page, 'Matters')
  await expect(
    matters.getByRole('heading', { name: 'Matters', exact: true }),
  ).toBeVisible()
  await matters.getByLabel('Search matters').fill('Harrowgate')
  await expect(
    matters.getByRole('button', {
      name: 'Harrowgate Housing Association — preview',
    }),
  ).toBeVisible()
  await expect(
    matters.getByRole('button', { name: 'Foxglove Logistics Ltd — preview' }),
  ).toHaveCount(0)
  const matterTabs = matters.locator('.catalogue-settings-subbar')
  await matterTabs.getByRole('tab', { name: 'Matter detail' }).click()
  await expect(
    matters.getByRole('heading', { name: 'Foxglove Logistics Ltd' }),
  ).toBeVisible()
  await matters.getByRole('button', { name: 'Export pack' }).click()
  await expect(matters.getByText('Signed (obiter-export-2026)')).toBeVisible()
  await matters
    .getByRole('button', { name: /Remove Foxglove Logistics Ltd/ })
    .click()
  await expect(
    matters.getByRole('button', { name: /Remove Foxglove Logistics Ltd/ }),
  ).toHaveCount(0)

  const onboarding = await openScenario(page, 'Onboarding')
  await expect(
    onboarding.getByRole('heading', { name: 'Getting started' }),
  ).toBeVisible()
  await expect(onboarding.getByText('3 of 4 done')).toBeVisible()
  await onboarding.getByRole('button', { name: 'Hide checklist' }).click()
  await expect(
    onboarding.getByRole('heading', { name: 'Getting started' }),
  ).toHaveCount(0)
  await expect(onboarding.getByText('Welcome to Obiter')).toBeVisible()
  await expect(
    onboarding.getByRole('heading', { name: 'Your data' }),
  ).toBeVisible()

  const playbooks = await openScenario(page, 'Playbooks')
  await expect(
    playbooks.getByRole('heading', { name: 'Playbooks', exact: true }),
  ).toBeVisible()
  await playbooks.getByRole('button', { name: 'Unacceptable (1)' }).click()
  await expect(
    playbooks.getByText('Uncapped IP infringement indemnity.'),
  ).toBeVisible()
  await playbooks.getByRole('button', { name: 'Compile from guide' }).click()
  await playbooks.getByLabel('Playbook name').fill('Synthetic supply playbook')
  await playbooks.getByLabel('Source filename').fill('supply-guide.txt')
  await playbooks
    .getByLabel(/Guide text/)
    .fill(
      '§ 4.2 Liability | Standard: cap aggregate liability at twelve months fees.',
    )
  await playbooks.getByRole('button', { name: 'Compile playbook' }).click()
  await expect(
    playbooks.getByRole('button', { name: /^Synthetic supply playbook/ }),
  ).toBeVisible()

  expect(errors).toEqual([])
})

test('auth screens cover sign in, confirmation, invite and account setup', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const section = await openScenario(page, 'Auth and access')

  await expect(
    section.getByRole('heading', { name: 'Sign in', exact: true }),
  ).toBeVisible()
  await section.getByRole('tab', { name: 'Email link' }).click()
  await expect(
    section.getByRole('button', { name: 'Send sign-in link' }),
  ).toBeVisible()
  await section.getByRole('tab', { name: 'Password', exact: true }).click()
  await section
    .getByLabel('Password', { exact: true })
    .fill('synthetic-password')
  await section.getByRole('button', { name: 'Sign in' }).click()

  const authTabs = section.locator('.catalogue-settings-subbar')
  await authTabs.getByRole('tab', { name: 'Two-factor' }).click()
  await expect(
    section.getByRole('heading', { name: 'Two-factor authentication' }),
  ).toBeVisible()
  await section.getByLabel('Authentication code').fill('123456')
  await authTabs.getByRole('tab', { name: 'Forgot password' }).click()
  await expect(
    section.getByRole('heading', { name: 'Reset your password' }),
  ).toBeVisible()
  await section.getByLabel('Email').fill('alex.morgan@harbourview.example')
  await section.getByRole('button', { name: 'Send reset link' }).click()
  await expect(
    section.getByRole('heading', { name: 'Check your email' }),
  ).toBeVisible()

  await authTabs.getByRole('tab', { name: 'Reset password' }).click()
  await expect(
    section.getByRole('heading', { name: 'Set a new password' }),
  ).toBeVisible()
  await section
    .getByLabel('New password', { exact: true })
    .fill('a-strong-password')
  await section
    .getByLabel('Confirm new password', { exact: true })
    .fill('a-strong-password')
  await section.getByRole('button', { name: 'Reset password' }).click()

  await authTabs.getByRole('tab', { name: 'Request access' }).click()
  await expect(
    section.getByRole('heading', { name: 'Request access' }),
  ).toBeVisible()
  await expect(section.getByText('Browser check passed')).toBeVisible()
  await section.getByRole('button', { name: 'Request access' }).click()
  await expect(
    section.getByText('Name is required.', { exact: true }),
  ).toBeVisible()

  await authTabs.getByRole('tab', { name: 'Confirmation' }).click()
  await expect(
    section.getByRole('heading', { name: "You're verified" }),
  ).toBeVisible()
  await authTabs.getByRole('tab', { name: 'Accept invite' }).click()
  await expect(
    section.getByRole('heading', { name: 'Accept organisation invite' }),
  ).toBeVisible()
  await expect(
    section.getByRole('button', { name: 'Accept invite' }),
  ).toBeVisible()

  await authTabs.getByRole('tab', { name: 'Account setup' }).click()
  await expect(
    section.getByRole('heading', { name: 'Set up your account' }),
  ).toBeVisible()
  await expect(section.getByLabel('Email you confirmed')).toHaveValue(
    'alex.morgan@harbourview.example',
  )

  expect(errors).toEqual([])
})

test('word add-in shell tabs and synthetic embed host sample work', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')

  const word = await openScenario(page, 'Word add-in')
  await expect(
    word.getByRole('navigation', { name: 'Obiter Word sections' }),
  ).toBeVisible()
  await expect(
    word.getByRole('button', { name: 'Agent', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await word.getByRole('button', { name: 'Verify', exact: true }).click()
  await expect(
    word.getByRole('heading', { name: 'Verify', exact: true }),
  ).toBeVisible()
  await expect(word.getByText(/Check citations and quotations/)).toBeVisible()

  const auth = await openScenario(page, 'Auth and access')
  await auth
    .locator('.catalogue-settings-subbar')
    .getByRole('tab', { name: 'Host sample' })
    .click()
  await expect(
    auth.getByRole('heading', { name: 'Sign in to the synthetic host' }),
  ).toBeVisible()
  await auth.getByRole('button', { name: 'Sign in' }).click()
  await expect(
    auth.getByText('Enter the synthetic email and password to continue.'),
  ).toBeVisible()
  await auth.getByLabel('Password', { exact: true }).fill('synthetic-password')
  await auth.getByRole('button', { name: 'Sign in' }).click()
  await expect(
    auth.getByText('Redact embedded in a host workspace'),
  ).toBeVisible()
  await auth
    .getByRole('button', { name: 'Return to synthetic host sign-in' })
    .click()
  await expect(
    auth.getByRole('heading', { name: 'Sign in to the synthetic host' }),
  ).toBeVisible()

  expect(errors).toEqual([])
})

test('has no automated axe violations in settings and auth in light and dark', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/')
  const section = await openScenario(page, 'Settings')
  let results = await new AxeBuilder({ page }).include('#settings').analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  results = await new AxeBuilder({ page }).include('#settings').analyze()
  expect(results.violations).toEqual([])

  const members = section
    .locator('.ob-settings-nav')
    .getByRole('button', { name: 'Members', exact: true })
  await members.click()
  results = await new AxeBuilder({ page }).include('#settings').analyze()
  expect(results.violations).toEqual([])

  const integrations = await openScenario(page, 'Integrations')
  results = await new AxeBuilder({ page }).include('#settings').analyze()
  expect(results.violations).toEqual([])
  await expect(integrations.getByText('Active connections')).toBeVisible()

  await openScenario(page, 'Auth and access')
  results = await new AxeBuilder({ page }).include('#settings').analyze()
  expect(results.violations).toEqual([])
})

test('reduced motion disables integration card movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const section = await openScenario(page, 'Integrations')
  const card = section.locator('.ob-integration-card').first()
  await card.scrollIntoViewIfNeeded()
  const transition = await card.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      duration: style.transitionDuration,
      translate: style.translate,
    }
  })
  expect(parseFloat(transition.duration)).toBeLessThan(0.05)
  expect(transition.translate === 'none' || transition.translate === '').toBe(
    true,
  )
})
