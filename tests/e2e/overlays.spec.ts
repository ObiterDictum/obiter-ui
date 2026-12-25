import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

async function openOverlays(page: import('@playwright/test').Page) {
  await page.goto('/')
  const section = page.locator('#overlays')
  await section.scrollIntoViewIfNeeded()
  return section
}

test('renders overlays and toolbars with open states and axe checks', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const section = await openOverlays(page)
  await expect(
    section.getByRole('heading', { name: 'Overlays and toolbars' }),
  ).toBeVisible()

  let results = await new AxeBuilder({ page }).include('#overlays').analyze()
  expect(results.violations).toEqual([])

  const renameTrigger = section.getByRole('button', {
    name: 'Rename document…',
  })
  await renameTrigger.click()
  const renameDialog = page.getByRole('dialog', { name: 'Rename document' })
  await expect(renameDialog).toBeVisible()
  results = await new AxeBuilder({ page }).include('[role="dialog"]').analyze()
  expect(results.violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(renameDialog).toBeHidden()
  await expect(renameTrigger).toBeFocused()

  await section.getByRole('button', { name: 'Welcome guide' }).click()
  const guide = page.locator('.ob-welcome-dialog')
  await expect(guide).toBeVisible()
  await guide.getByRole('button', { name: 'Next' }).click()
  await expect(
    guide.getByRole('heading', { name: 'Matters hold the work' }),
  ).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(
    guide.getByRole('heading', { name: 'Review and export redactions' }),
  ).toBeVisible()
  await guide.getByRole('button', { name: 'Back' }).click()
  await expect(
    guide.getByRole('heading', { name: 'Matters hold the work' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(guide).toBeHidden()

  await section.getByRole('button', { name: 'Open filters' }).click()
  const popover = page.getByText('Document filters')
  await expect(popover).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popover).toBeHidden()

  const rowMenuTrigger = section.getByRole('button', {
    name: 'Actions for witness-statement.docx',
  })
  await rowMenuTrigger.click()
  const menu = page.getByRole('menu', {
    name: 'Actions for witness-statement.docx',
  })
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()

  await section.getByRole('button', { name: 'Focus for tooltip' }).focus()
  await expect(page.getByRole('tooltip')).toContainText('Tooltips appear')
  await page.keyboard.press('Escape')

  await section.getByRole('button', { name: 'Success toast' }).click()
  const toast = page.locator('.ob-toast-region')
  await expect(toast).toContainText('Draft saved')
  await toast.getByRole('button', { name: 'Dismiss notification' }).click()
  await expect(toast).toBeHidden()

  await section.getByRole('button', { name: 'Open details sheet' }).click()
  const sheet = page.getByRole('dialog', { name: 'Review details' })
  await expect(sheet).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()

  await section.getByRole('button', { name: 'Open command palette' }).click()
  const palette = page.getByRole('dialog', { name: 'Search Obiter' })
  await expect(palette).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(palette).toBeHidden()

  expect(errors).toEqual([])
})

test('drives toolbars, review bars and redaction decisions', async ({
  page,
}) => {
  const section = await openOverlays(page)
  const pdf = section.locator('.ob-pdf-toolbar')
  await expect(pdf.locator('.ob-pdf-toolbar__zoom')).toHaveText('100%')
  await pdf.getByRole('button', { name: 'Zoom in' }).click()
  await expect(pdf.locator('.ob-pdf-toolbar__zoom')).toHaveText('110%')
  await pdf.getByLabel('Find in document').fill('notice')
  await expect(pdf.locator('.ob-pdf-toolbar__matches')).toHaveText('2 of 7')
  await pdf.getByRole('button', { name: 'Match case' }).click()
  await expect(pdf.getByRole('button', { name: 'Match case' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  const pending = section.locator('.ob-pending-citation').first()
  await pending.getByRole('button', { name: 'Insert' }).click()
  await expect(section.getByText('Citation inserted')).toBeVisible()
  const disabledPending = section.locator('.ob-pending-citation').nth(1)
  await expect(
    disabledPending.getByRole('button', { name: 'Insert' }),
  ).toBeDisabled()

  const contextual = section.locator('.ob-contextual-bar').first()
  await contextual.getByRole('button', { name: /Keep visible/ }).click()
  await expect(contextual.locator('.ob-contextual-bar__title')).toHaveText(
    'Kept visible',
  )

  const decision = section.locator('.ob-decision-bar')
  await decision.getByRole('button', { name: /^Keep visible/ }).click()
  await expect(decision.getByText('Kept visible').first()).toBeVisible()
  await decision.getByRole('button', { name: /^Redact/ }).click()
  await expect(decision.getByText('Redacted').first()).toBeVisible()

  const pictureStage = section.locator('.catalogue-overlays-picture-stage')
  await pictureStage.scrollIntoViewIfNeeded()
  const pictureToolbar = section.getByRole('group', { name: 'Picture size' })
  await expect(pictureToolbar).toBeVisible()
  const width = pictureToolbar.getByLabel('Picture width in centimetres')
  await width.fill('14')
  await width.blur()
  await expect(
    pictureStage.locator('.catalogue-overlays-picture'),
  ).toContainText(/529/)
})

test('switches dark theme and keeps mobile touch targets for overlays', async ({
  page,
}, testInfo) => {
  const section = await openOverlays(page)
  if (testInfo.project.name === 'mobile') {
    for (const locator of [
      section.getByRole('button', { name: 'Rename document…' }),
      section.getByRole('button', {
        name: 'Actions for witness-statement.docx',
      }),
      section.getByRole('button', { name: 'Success toast' }),
    ]) {
      const box = await locator.boundingBox()
      if (!box) throw new Error('Touch target missing')
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.width).toBeGreaterThanOrEqual(44)
    }
    await section.getByRole('button', { name: 'Success toast' }).click()
    const toast = page.locator('.ob-toast-region')
    const dismiss = toast.getByRole('button', { name: 'Dismiss notification' })
    const box = await dismiss.boundingBox()
    if (!box) throw new Error('Toast dismiss missing')
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(box.width).toBeGreaterThanOrEqual(44)
  }

  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const results = await new AxeBuilder({ page }).include('#overlays').analyze()
  expect(results.violations).toEqual([])
})
