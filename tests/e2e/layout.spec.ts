import { expect, test } from '@playwright/test'

test('fits laptop, large and 200% zoom viewports without page overflow', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Desktop viewport checks')
  await page.goto('/')
  const bar = page.locator('.catalogue-workbench')
  const actionBar = bar.locator('.ob-action-bar')

  await page.setViewportSize({ width: 1366, height: 768 })
  const laptopBox = await bar.boundingBox()
  const laptopAction = await actionBar.boundingBox()
  if (!laptopBox || !laptopAction) throw new Error('Workbench missing')
  expect(laptopAction.y + laptopAction.height).toBeLessThanOrEqual(768)
  expect(laptopBox.height).toBeGreaterThanOrEqual(480)
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)

  await page.setViewportSize({ width: 1920, height: 1080 })
  const largeBox = await bar.boundingBox()
  if (!largeBox) throw new Error('Workbench missing')
  expect(largeBox.height).toBeGreaterThan(650)
  const sheet = await bar.locator('.ob-document-sheet').first().boundingBox()
  if (!sheet) throw new Error('Document sheet missing')
  expect(sheet.width).toBeGreaterThanOrEqual(700)

  await page.setViewportSize({ width: 683, height: 384 })
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)
  await expect(
    bar.getByRole('region', { name: 'Original document' }),
  ).toBeVisible()
})

test('zooms to 200% and keeps the document navigable', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Desktop zoom check')
  await page.goto('/')
  const bar = page.locator('.catalogue-workbench')
  const zoom = bar.locator('.ob-zoom-controls')
  for (let index = 0; index < 10; index += 1) {
    await zoom.getByRole('button', { name: 'Zoom in' }).click()
  }
  await expect(zoom.getByLabel('Zoom level')).toHaveText('200%')
  const canvas = bar.getByRole('region', { name: 'Original document' })
  const metrics = await canvas.evaluate((element) => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
  }))
  expect(metrics.scrollWidth).toBeGreaterThanOrEqual(metrics.clientWidth)
  expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight)
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)
})

test('uses a compact single-document toggle and touch targets on mobile', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Mobile context check')
  await page.goto('/')
  const bar = page.locator('.catalogue-workbench')
  await expect(
    bar.locator('.ob-compare__bar').getByRole('tab', { name: 'Original' }),
  ).toBeVisible()
  await expect(
    bar.locator('.ob-compare__bar').getByRole('tab', { name: 'Redacted copy' }),
  ).toBeVisible()
  await expect(bar.locator('.ob-compare__pane')).toHaveCount(1)
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)

  const targets = [
    page.locator('.catalogue-scenario-bar .ob-seg-item').first(),
    bar.locator('.ob-action-bar .ob-btn').last(),
    page.locator('.catalogue-topbar .ob-btn--icon').first(),
  ]
  for (const target of targets) {
    const box = await target.boundingBox()
    if (!box) throw new Error('Touch target missing')
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(box.width).toBeGreaterThanOrEqual(44)
  }

  await page
    .locator('.catalogue-scenario-bar')
    .getByRole('tab', { name: 'Finished copy', exact: true })
    .click()
  await expect(
    bar.locator('.ob-compare__bar').getByRole('tab', { name: 'Redacted copy' }),
  ).toHaveAttribute('aria-selected', 'true')
  await expect(bar.locator('[data-document="original"]')).toHaveCount(0)
  await bar
    .locator('.ob-compare__bar')
    .getByRole('tab', { name: 'Original', exact: true })
    .click()
  await expect(bar.locator('[data-document="original"]')).toBeVisible()
  await expect(bar.locator('[data-document="redacted"]')).toHaveCount(0)
})

test('supports keyboard resizing, scenario tabs and focus restoration', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  const bar = page.locator('.catalogue-workbench')
  const reviewTab = page
    .locator('.catalogue-scenario-bar')
    .getByRole('tab', { name: 'Review', exact: true })
  await reviewTab.focus()
  await page.keyboard.press('ArrowRight')
  await expect(
    page
      .locator('.catalogue-scenario-bar')
      .getByRole('tab', { name: 'Finished copy', exact: true }),
  ).toHaveAttribute('aria-selected', 'true')
  await expect(bar.getByText('Redacted copy exported').first()).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(reviewTab).toHaveAttribute('aria-selected', 'true')

  const detailsButton = bar.getByRole('button', { name: 'Review details' })
  await detailsButton.focus()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog', { name: 'Review details' })
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()

  const divider = page.locator('.catalogue-split-frame .ob-split__divider')
  const compact = testInfo.project.name === 'mobile'
  const axis = compact ? 'Down' : 'Right'
  await divider.focus()
  await page.keyboard.press(`Arrow${axis}`)
  await expect(divider).toHaveAttribute('aria-valuenow', '52')
  expect(
    await divider.evaluate((element) => element === document.activeElement),
  ).toBe(true)
  await page.keyboard.press(`Shift+Arrow${axis}`)
  await expect(divider).toHaveAttribute('aria-valuenow', '62')
  await page.keyboard.press('Home')
  await expect(divider).toHaveAttribute('aria-valuenow', '30')
  await page.keyboard.press('End')
  await expect(divider).toHaveAttribute('aria-valuenow', '70')
  await divider.dblclick()
  await expect(divider).toHaveAttribute('aria-valuenow', '50')
  const outline = await divider.evaluate((element) => {
    element.focus()
    return getComputedStyle(element).outlineStyle
  })
  expect(outline).not.toBe('none')

  const status = bar.locator('.ob-action-bar')
  await status.getByRole('button', { name: 'Keep visible' }).focus()
  await page.keyboard.press('Enter')
  await expect(
    bar
      .getByRole('region', { name: 'Decision for selected item' })
      .getByText('07700 900 482', { exact: true }),
  ).toBeVisible()
})

test('shows tooltips on hover and focus in the component gallery', async ({
  page,
}) => {
  await page.goto('/')
  const closeButton = page.getByRole('button', { name: 'Close panel' })
  await closeButton.scrollIntoViewIfNeeded()
  await closeButton.focus()
  await expect(page.getByRole('tooltip')).toContainText('Close panel')
  await closeButton.hover()
  await expect(page.getByRole('tooltip')).toContainText('Close panel')
})
