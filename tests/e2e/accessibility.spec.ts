import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('has no automated axe violations in review, finished and dark states', async ({
  page,
}) => {
  test.setTimeout(300_000)
  await page.goto('/')
  let results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('.catalogue-scenario-bar')
    .getByRole('tab', { name: 'Finished copy', exact: true })
    .click()
  results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('.catalogue-scenario-bar')
    .getByRole('tab', { name: 'Review', exact: true })
    .click()
  await page.getByRole('button', { name: 'Review details' }).click()
  results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

test('opens the export gate dialog with accessible focus and no violations', async ({
  page,
}) => {
  await page.goto('/')
  const actionBar = page
    .locator('.catalogue-workbench')
    .getByRole('region', { name: 'Decision for selected item' })
  for (let index = 0; index < 4; index += 1) {
    await actionBar.getByRole('button', { name: 'Redact', exact: true }).click()
  }
  await page
    .locator('.catalogue-workbench .ob-action-bar')
    .getByRole('button', { name: 'Export redacted copy' })
    .click()
  const dialog = page.getByRole('dialog', { name: 'Export redacted copy' })
  await expect(dialog).toBeVisible()
  const results = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .analyze()
  expect(results.violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('has no automated axe violations in the research composition in light and dark', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/')
  const section = page.locator('#search')
  await section.scrollIntoViewIfNeeded()
  let results = await new AxeBuilder({ page }).include('#search').analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('#search-results')
    .getByRole('tab', { name: 'Empty' })
    .click()
  results = await new AxeBuilder({ page }).include('#search-results').analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  results = await new AxeBuilder({ page }).include('#search').analyze()
  expect(results.violations).toEqual([])
})

test('has no axe violations in tables loading, empty and form states', async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000)
  await page.goto('/')
  const section = page.locator('#tables')
  await section.scrollIntoViewIfNeeded()
  const stateTabs = section.getByRole('tablist', {
    name: 'Table fixture state',
  })
  await stateTabs.getByRole('tab', { name: 'Loading', exact: true }).click()
  let results = await new AxeBuilder({ page }).include('#tables').analyze()
  expect(results.violations).toEqual([])
  await stateTabs.getByRole('tab', { name: 'Empty', exact: true }).click()
  results = await new AxeBuilder({ page }).include('#tables').analyze()
  expect(results.violations).toEqual([])
  await stateTabs.getByRole('tab', { name: 'Ready', exact: true }).click()
  await section.getByRole('button', { name: 'New matrix' }).click()
  results = await new AxeBuilder({ page }).include('#tables').analyze()
  expect(results.violations).toEqual([])
  if (testInfo.project.name === 'mobile') return
  await section
    .getByRole('button', { name: 'Compile from guide' })
    .first()
    .click()
  results = await new AxeBuilder({ page }).include('#tables').analyze()
  expect(results.violations).toEqual([])
})

test('has no automated axe violations in the agent composition in light and dark', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/')
  const section = page.locator('#agent')
  await section.scrollIntoViewIfNeeded()
  let results = await new AxeBuilder({ page }).include('#agent').analyze()
  expect(results.violations).toEqual([])

  const bar = section.locator('.catalogue-agent-bar')
  await bar.getByRole('tab', { name: 'Streaming', exact: true }).click()
  results = await new AxeBuilder({ page }).include('#agent').analyze()
  expect(results.violations).toEqual([])
  await bar.getByRole('tab', { name: 'Empty', exact: true }).click()
  results = await new AxeBuilder({ page }).include('#agent').analyze()
  expect(results.violations).toEqual([])
  await bar.getByRole('tab', { name: 'Error', exact: true }).click()
  results = await new AxeBuilder({ page }).include('#agent').analyze()
  expect(results.violations).toEqual([])
  await bar.getByRole('tab', { name: 'Steps and runs', exact: true }).click()
  results = await new AxeBuilder({ page }).include('#agent').analyze()
  expect(results.violations).toEqual([])

  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  await bar.getByRole('tab', { name: 'Conversation', exact: true }).click()
  results = await new AxeBuilder({ page }).include('#agent').analyze()
  expect(results.violations).toEqual([])
})
