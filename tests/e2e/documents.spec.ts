import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

function docs(page: Page) {
  return page.locator('#documents')
}

function scenarioTabs(page: Page) {
  return page.locator('.catalogue-rd-scenario-bar')
}

async function selectScenario(page: Page, name: string) {
  await scenarioTabs(page).getByRole('tab', { name, exact: true }).click()
}

test('review workspace decides items, finalises, exports and guards printing', async ({
  page,
}) => {
  await page.goto('/')
  const section = docs(page)
  await section.scrollIntoViewIfNeeded()
  await expect(
    section.getByRole('heading', { name: 'Documents and redaction' }),
  ).toBeVisible()
  const workspace = section.locator('.rd-shell')
  await expect(workspace).toBeVisible()
  await expect(workspace.getByText('foxglove-delivery-note.pdf')).toBeVisible()
  await expect(workspace).toHaveAttribute('data-print-guard', 'true')
  await expect(workspace.locator('.rd-print-guard')).toContainText(
    'Printing is unavailable while reviewing original text',
  )

  const contextual = workspace.getByRole('region', {
    name: 'Selected redaction item',
  })
  await expect(contextual.getByText('Harriet Example')).toBeVisible()
  await contextual.getByRole('button', { name: /^Redact/ }).click()
  await expect(workspace.getByText('2 left')).toBeVisible()

  for (let index = 0; index < 2; index += 1) {
    await workspace
      .getByRole('button', { name: /Review next unresolved/ })
      .click()
    await workspace
      .getByRole('region', { name: 'Selected redaction item' })
      .getByRole('button', { name: /^Redact/ })
      .click()
  }
  await expect(
    workspace.getByText('All items decided. Choose Finalise to continue.'),
  ).toBeVisible()

  await workspace.getByRole('button', { name: 'Finalise review' }).click()
  const dialog = page.getByRole('dialog', { name: 'Finalise this redaction?' })
  await expect(dialog).toBeVisible()
  const finalise = dialog.getByRole('button', {
    name: 'Finalise redacted PDF',
  })
  await expect(finalise).toBeDisabled()
  await dialog
    .getByRole('checkbox', { name: /I have reviewed every page/ })
    .check()
  await expect(finalise).toBeEnabled()
  await finalise.click()
  await expect(dialog).toBeHidden()

  await workspace.getByRole('button', { name: 'Export redacted copy' }).click()
  await expect(
    workspace.getByRole('heading', { name: 'Redaction finalised' }),
  ).toBeVisible()
  await expect(
    workspace.getByText('foxglove-delivery-note-redacted.pdf'),
  ).toBeVisible()
  await expect(workspace).toHaveAttribute('data-print-guard', 'false')
  await expect(
    workspace.getByRole('button', { name: 'Print PDF' }),
  ).toBeVisible()

  await workspace.getByRole('button', { name: 'Back to review' }).click()
  await expect(workspace).toHaveAttribute('data-print-guard', 'true')
  await expect(
    workspace.getByText('7 of 7 detected items decided'),
  ).toBeVisible()

  await page.emulateMedia({ media: 'print' })
  await expect(workspace.locator('.rd-print-guard')).toBeVisible()
  await expect(workspace.locator('.rd-topbar')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await expect(workspace.locator('.rd-topbar')).toBeVisible()
})

test('review list, details drawer and keyboard shortcuts work', async ({
  page,
}) => {
  await page.goto('/')
  const section = docs(page)
  await section.scrollIntoViewIfNeeded()
  const workspace = section.locator('.rd-shell')
  await workspace.getByRole('button', { name: 'Details' }).click()
  const details = workspace.getByRole('complementary', {
    name: 'Details and review list',
  })
  await expect(details).toBeVisible()
  await details.getByRole('tab', { name: 'Audit' }).click()
  await expect(
    details.getByText(/create a content-free audit record/),
  ).toBeVisible()
  await details.getByRole('tab', { name: 'Document' }).click()
  await expect(details.getByText('Source SHA-256')).toBeVisible()
  await details.getByRole('button', { name: 'Close details' }).click()
  await expect(details).toBeHidden()

  const reviewToggle = workspace.getByRole('button', { name: 'Review list' })
  if ((await reviewToggle.getAttribute('aria-pressed')) !== 'true') {
    await reviewToggle.click()
  }
  const review = workspace.getByRole('complementary', {
    name: 'Detected items',
  })
  await expect(review).toBeVisible()
  const first = review.getByRole('option', { name: /Harriet Example/ })
  await first.focus()
  await page.keyboard.press('ArrowDown')
  await expect(
    review.getByRole('option', { name: /harriet.example@foxglove.example/ }),
  ).toHaveAttribute('aria-selected', 'true')
  await reviewToggle.click()
  await expect(review).toBeHidden()

  await workspace.getByRole('button', { name: 'Keep visible' }).click()
  await expect(workspace.getByText('3 left')).toBeVisible()
  await workspace
    .locator('.rd-topbar')
    .getByRole('button', { name: 'Undo' })
    .click()
  await expect(
    workspace.getByText('4 of 7 detected items decided'),
  ).toBeVisible()
})

test('runs and model scenario creates a run and switches versions', async ({
  page,
}) => {
  await page.goto('/')
  await docs(page).scrollIntoViewIfNeeded()
  await selectScenario(page, 'Runs and model')
  const section = docs(page)
  await expect(
    section.getByRole('heading', { name: 'Start a redaction' }),
  ).toBeVisible()
  const runsView = section.locator('.rd-runs-view')
  const firstModel = runsView.getByRole('radio', { name: /Litura 17M/ })
  const secondModel = runsView.getByRole('radio', { name: /Litura 32M/ })
  await firstModel.focus()
  await page.keyboard.press('ArrowRight')
  await expect(secondModel).toHaveAttribute('aria-checked', 'true')
  await expect(section.getByText(/4 of 7 decided/).first()).toBeVisible()

  await runsView.getByRole('button', { name: 'Paste text instead' }).click()
  await runsView.getByLabel('Source filename').fill('site-notes.txt')
  await runsView
    .getByLabel('Document text')
    .fill('Harriet Example called 07700 900 482.')
  await runsView.getByRole('button', { name: 'Start run from text' }).click()
  await expect(page.getByText('Run created')).toBeVisible()
  await expect(section.getByText('site-notes.txt').first()).toBeVisible()
})

test('finalised disclosure scenario exposes print, schedule, save and share', async ({
  page,
}) => {
  await page.goto('/')
  await docs(page).scrollIntoViewIfNeeded()
  await selectScenario(page, 'Finalised disclosure')
  const section = docs(page)
  await expect(
    section.getByRole('heading', { name: 'Redaction finalised' }),
  ).toBeVisible()
  await expect(
    section.getByText('foxglove-delivery-note-redacted.pdf'),
  ).toBeVisible()
  await section.getByRole('button', { name: 'Print PDF' }).click()
  await expect(
    page.getByRole('region', { name: 'Notifications' }).getByText('Print PDF'),
  ).toBeVisible()
  await section.getByRole('button', { name: 'Export shareable JSON' }).click()
  await expect(page.getByText('Schedule exported')).toBeVisible()
  await section.getByRole('button', { name: 'Save to matter' }).click()
  const dialog = page.getByRole('dialog', {
    name: 'Save this copy to a matter',
  })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toBeHidden()
})

test('document desk scenario shows Word desk, states, panels and comments', async ({
  page,
}) => {
  await page.goto('/')
  await docs(page).scrollIntoViewIfNeeded()
  await selectScenario(page, 'Document desk')
  const section = docs(page)
  await expect(
    section.getByRole('heading', { name: 'Foxglove delivery note' }),
  ).toBeVisible()
  await expect(
    section.getByRole('article', {
      name: 'Foxglove delivery note — Page 1 of 2 · Delivery note',
    }),
  ).toBeVisible()
  await section.getByRole('button', { name: 'Show loading state' }).click()
  await expect(
    section.getByText('Loading Word pages and highlights…'),
  ).toBeVisible()
  await section.getByRole('button', { name: 'Back to desk' }).click()
  await expect(section.locator('.ob-doc-differences__counts')).toHaveText(
    '1 added · 1 removed · 1 changed',
  )
  await expect(section.getByRole('img', { name: 'Alex Morgan' })).toBeVisible()
  await section.getByRole('button', { name: 'Resolve' }).click()
  await expect(page.getByText('Comment updated')).toBeVisible()
  await expect(section.getByRole('button', { name: 'Reopen' })).toBeVisible()
})

test('landing and states scenario shows embed, admin and detection states', async ({
  page,
}) => {
  await page.goto('/')
  await docs(page).scrollIntoViewIfNeeded()
  await selectScenario(page, 'Landing and states')
  const section = docs(page)
  await expect(
    section.getByRole('heading', { name: 'Redact landing · web' }),
  ).toBeVisible()
  await expect(
    section.getByRole('heading', { name: 'Redact landing · desktop error' }),
  ).toBeVisible()
  await expect(section.getByText('Documents you can open')).toBeVisible()
  await expect(
    section.getByRole('region', {
      name: 'Redacted copies shared with you',
    }),
  ).toBeVisible()
  const toggle = section.getByRole('switch', {
    name: 'Redact module for Foxglove Logistics Ltd',
  })
  await expect(toggle).toBeChecked()
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await expect(
    section.getByRole('img', { name: 'Redacted example' }),
  ).toBeVisible()
})

test('documents compositions have no axe violations in scenarios and themes', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/')
  await docs(page).scrollIntoViewIfNeeded()
  for (const scenario of [
    'Review',
    'Runs and model',
    'Finalised disclosure',
    'Document desk',
    'Landing and states',
  ]) {
    await selectScenario(page, scenario)
    await page.waitForTimeout(120)
    const results = await new AxeBuilder({ page })
      .include('#documents')
      .analyze()
    expect(results.violations, `${scenario} light`).toEqual([])
  }
  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  await page.waitForTimeout(200)
  for (const scenario of [
    'Review',
    'Finalised disclosure',
    'Document desk',
    'Landing and states',
  ]) {
    await selectScenario(page, scenario)
    await page.waitForTimeout(120)
    const results = await new AxeBuilder({ page })
      .include('#documents')
      .analyze()
    expect(results.violations, `${scenario} dark`).toEqual([])
  }
})
