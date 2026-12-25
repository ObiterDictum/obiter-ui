import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

async function workbench(page: Page) {
  return page.locator('.catalogue-workbench')
}

async function selectScenario(page: Page, name: string) {
  await page
    .locator('.catalogue-scenario-bar')
    .getByRole('tab', { name, exact: true })
    .click()
}

async function selectMark(page: Page, name: RegExp) {
  await page
    .locator('.catalogue-workbench')
    .getByRole('button', { name })
    .first()
    .click()
}

test('renders a realistic document review with the document in focus', async ({
  page,
}, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page).toHaveTitle(/Obiter UI/)
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /document-first interface/i,
    }),
  ).toBeVisible()
  const bar = await workbench(page)
  await expect(bar).toBeVisible()
  await expect(
    bar.getByText('Version 2 of 4 · Authorised reviewers only'),
  ).toBeVisible()
  await expect(
    bar.getByText('FOI request: Cheshire Council 2026/114'),
  ).toBeVisible()
  await expect(
    bar.getByRole('region', { name: 'Original document' }),
  ).toBeVisible()
  await expect(
    bar.getByRole('button', { name: /Apartment 1A.*Needs review/ }).first(),
  ).toBeVisible()
  const actionBar = bar.getByRole('region', {
    name: 'Decision for selected item',
  })
  await expect(
    actionBar.getByText('Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ'),
  ).toBeVisible()
  await expect(actionBar.getByRole('button', { name: 'Redact' })).toBeVisible()
  await expect(
    actionBar.getByRole('button', { name: 'Keep visible' }),
  ).toBeVisible()
  await expect(actionBar.getByText('1 of 4')).toBeVisible()
  await expect(
    page.getByText('Synthetic three-page example. No real documents.'),
  ).toBeVisible()
  if (testInfo.project.name !== 'mobile') {
    const box = await bar.boundingBox()
    const actionBox = await actionBar.boundingBox()
    if (!box || !actionBox) throw new Error('Workbench is not laid out')
    expect(actionBox.y + actionBox.height).toBeLessThanOrEqual(768)
  }
  expect(errors).toEqual([])
})

test('selects marks on the page and shows their existing decision', async ({
  page,
}) => {
  await page.goto('/')
  const bar = await workbench(page)
  await selectMark(page, /Northgate Foods Limited.*Kept visible/)
  const actionBar = bar.getByRole('region', {
    name: 'Decision for selected item',
  })
  await expect(
    actionBar.getByText('Northgate Foods Limited').first(),
  ).toBeVisible()
  await expect(actionBar.getByText('Kept visible').first()).toBeVisible()
  await expect(
    actionBar.getByRole('button', { name: 'Change to redacted' }),
  ).toBeVisible()
  await actionBar.getByRole('button', { name: 'Change to redacted' }).click()
  await expect(actionBar.getByText('Redacted').first()).toBeVisible()
  await expect(
    actionBar.getByRole('button', { name: 'Change to kept visible' }),
  ).toBeVisible()
})

test('decides, undoes, redoes, gates export and previews the sanitised copy', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  const bar = await workbench(page)
  const actionBar = bar.getByRole('region', {
    name: 'Decision for selected item',
  })

  await actionBar.getByRole('button', { name: 'Redact', exact: true }).click()
  await expect(
    actionBar.getByText('07700 900 482', { exact: true }),
  ).toBeVisible()

  await bar.getByRole('button', { name: 'Undo' }).click()
  await expect(
    actionBar.getByText('Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ'),
  ).toBeVisible()
  await expect(bar.getByRole('button', { name: 'Undo' })).toBeDisabled()

  await bar.getByRole('button', { name: 'Redo' }).click()
  await expect(
    actionBar.getByText('07700 900 482', { exact: true }),
  ).toBeVisible()

  for (let index = 0; index < 3; index += 1) {
    await actionBar.getByRole('button', { name: 'Redact', exact: true }).click()
  }
  await expect(bar.getByText('All 19 detected items reviewed')).toBeVisible()
  await expect(
    bar.getByRole('button', { name: 'Review details' }).first(),
  ).toBeVisible()

  await bar.getByRole('button', { name: 'Export redacted copy' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export redacted copy' })
  await expect(dialog).toBeVisible()
  const confirm = dialog.getByRole('button', {
    name: 'Export redacted copy',
  })
  await expect(confirm).toBeDisabled()
  await dialog
    .getByLabel('I have checked every page for sensitive material')
    .check()
  await expect(confirm).toBeEnabled()
  await confirm.click()

  await expect(dialog).toBeHidden()
  await expect(bar.getByText('Redacted copy exported').first()).toBeVisible()
  await expect(
    bar.getByRole('button', { name: 'Download redacted copy' }),
  ).toBeVisible()

  const text = await bar.innerText()
  for (const sensitive of [
    'Alexandrina Montgomery-Fitzgerald',
    'alexandrina.montgomery-fitzgerald@northgatefoods.example',
    'Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ',
    '07700 900 482',
    'Unit 1, Example Way Business Centre, Exampleton ZZ1 1ZZ',
    '0116 496 0731',
    '41029384',
    'Priyanka Venkataraman-Smythe',
    'Daniel Chukwuemeka Okonjo-Adebayo',
  ]) {
    expect(text).not.toContain(sensitive)
  }
  expect(text).toContain('Northgate Foods Limited')
  await expect(bar.locator('[data-document="original"]')).toHaveCount(0)
  expect(await bar.locator('.ob-redaction-bar').count()).toBeGreaterThan(0)

  await bar
    .locator('.ob-compare__bar')
    .getByRole('tab', { name: 'Original', exact: true })
    .click()
  await expect(bar.locator('[data-document="original"]')).toBeVisible()
  await expect(
    bar.getByText('Alexandrina Montgomery-Fitzgerald').first(),
  ).toBeVisible()
  if (testInfo.project.name !== 'mobile') {
    await bar
      .locator('.ob-compare__bar')
      .getByRole('tab', { name: 'Compare', exact: true })
      .click()
    const original = bar.getByRole('region', { name: 'Original document' })
    const redacted = bar.getByRole('region', { name: 'Redacted copy document' })
    await expect(original).toBeVisible()
    await expect(redacted).toBeVisible()
    await original.evaluate((element) => {
      element.scrollTop = 220
      element.dispatchEvent(new Event('scroll'))
    })
    await expect
      .poll(async () => redacted.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0)
    const zoom = bar.locator('.ob-zoom-controls')
    for (let index = 0; index < 10; index += 1) {
      await zoom.getByRole('button', { name: 'Zoom in' }).click()
    }
    await expect(zoom.getByLabel('Zoom level')).toHaveText('200%')
    await expect(bar.locator('.ob-compare__content').first()).toHaveCSS(
      'zoom',
      '2',
    )
    await zoom.getByRole('button', { name: 'Reset zoom to 100%' }).click()
    await expect(zoom.getByLabel('Zoom level')).toHaveText('100%')
  }
})

test('downloads a sanitised copy with no redacted original text', async ({
  page,
}) => {
  await page.goto('/')
  await selectScenario(page, 'Finished copy')
  const bar = await workbench(page)
  await expect(bar.getByText('Redacted copy exported').first()).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await bar.getByRole('button', { name: 'Download redacted copy' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('synthetic-redacted-copy.txt')
  const path = await download.path()
  if (!path) throw new Error('Download path is missing')
  const content = await readFile(path, 'utf8')
  expect(content).toContain('[REDACTED]')
  expect(content).toContain('Northgate Foods Limited')
  for (const sensitive of [
    'Alexandrina Montgomery-Fitzgerald',
    'alexandrina.montgomery-fitzgerald@northgatefoods.example',
    'Apartment 1A, 1 Example Court',
    '07700 900 482',
    '41029384',
    'Priyanka Venkataraman-Smythe',
  ]) {
    expect(content).not.toContain(sensitive)
  }
})

test('supports the open-to-redact path, side panel and all workflow states', async ({
  page,
}) => {
  await page.goto('/')
  const bar = await workbench(page)

  await selectScenario(page, 'Open')
  await expect(
    bar.getByText('Ready to check for sensitive details'),
  ).toBeVisible()
  await expect(bar.locator('.ob-document-mark')).toHaveCount(0)
  await bar.getByRole('button', { name: 'Redact this document' }).click()
  await expect(bar.locator('.ob-document-mark').first()).toBeVisible()
  await expect(
    bar.getByRole('region', { name: 'Decision for selected item' }),
  ).toBeVisible()

  await bar.getByRole('button', { name: 'Review details' }).click()
  const panel = page.getByRole('dialog', { name: 'Review details' })
  await expect(panel).toBeVisible()
  await expect(
    panel.getByText(/Original text is visible to reviewers only/),
  ).toBeVisible()
  await panel.getByRole('tab', { name: /Needs review/ }).click()
  await expect(panel.getByRole('option')).toHaveCount(4)
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()

  await selectScenario(page, 'Loading')
  await expect(bar.getByText('Reading the document…')).toBeVisible()
  await expect(
    bar.getByRole('progressbar', { name: 'Reading document' }),
  ).toBeVisible()

  await selectScenario(page, 'Detection failed')
  await expect(bar.getByRole('alert')).toContainText('Detection didn’t finish')
  await bar.getByRole('button', { name: 'Try detection again' }).click()
  await expect(bar.getByText('Reading the document…')).toBeVisible()

  await selectScenario(page, 'Unsupported')
  await expect(bar.getByRole('status')).toContainText(
    'This file can’t be checked here',
  )
  await bar.getByRole('button', { name: 'Start with another document' }).click()
  await expect(
    bar.getByText('Ready to check for sensitive details'),
  ).toBeVisible()

  await selectScenario(page, 'No items')
  await expect(
    bar.getByText('No sensitive details were detected'),
  ).toBeVisible()
  await expect(bar.locator('.ob-document-mark')).toHaveCount(0)
  await expect(bar.locator('.ob-action-bar').getByRole('status')).toContainText(
    'detection can miss sensitive material',
  )
  await bar.getByRole('button', { name: 'Export copy' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export redacted copy' })
  await expect(dialog).toBeVisible()
  await expect(
    dialog.getByLabel('I have checked every page for sensitive material'),
  ).toBeVisible()
  await expect(
    dialog.getByRole('button', { name: 'Export copy' }),
  ).toBeDisabled()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toBeHidden()

  await selectScenario(page, 'Finished copy')
  await expect(bar.getByText('Redacted copy exported').first()).toBeVisible()
  await expect(bar.locator('[data-document="original"]')).toHaveCount(0)
  const finishedText = await bar.innerText()
  expect(finishedText).not.toContain('Alexandrina Montgomery-Fitzgerald')
  await expect(bar.getByText('Audit details')).toBeVisible()
})

test('toggles themes and persists the choice', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')
  const lightBg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  )
  const topbar = page.locator('.catalogue-topbar')
  await topbar.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  const darkBg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  )
  expect(darkBg).not.toBe(lightBg)
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await topbar.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(html).toHaveAttribute('data-theme', 'light')
})

test('preserves reading position across view changes', async ({ page }) => {
  await page.goto('/')
  await selectScenario(page, 'Finished copy')
  const bar = await workbench(page)
  const redacted = bar.getByRole('region', { name: 'Redacted copy document' })
  await redacted.evaluate((element) => {
    element.scrollTop = 220
    element.dispatchEvent(new Event('scroll'))
  })
  await bar
    .locator('.ob-compare__bar')
    .getByRole('tab', { name: 'Original', exact: true })
    .click()
  await expect(bar.locator('[data-document="original"]')).toBeVisible()
  await bar
    .locator('.ob-compare__bar')
    .getByRole('tab', { name: 'Redacted copy', exact: true })
    .click()
  const restored = await bar
    .getByRole('region', { name: 'Redacted copy document' })
    .evaluate((element) => element.scrollTop)
  expect(restored).toBe(220)
})
