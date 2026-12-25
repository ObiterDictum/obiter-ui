import { expect, test } from '@playwright/test'

test('renders the controls and forms catalogue states', async ({ page }) => {
  await page.goto('/#controls')
  const controls = page.locator('#controls')
  await expect(
    controls.getByRole('heading', { level: 2, name: 'Controls and forms' }),
  ).toBeVisible()
  await expect(controls.getByText('Inputs and textareas')).toBeVisible()
  await expect(
    controls.getByText('Switches, policy switches and badges'),
  ).toBeVisible()
  await expect(controls.getByText('Redaction model picker')).toHaveCount(0)
  await expect(controls.getByText('Litura 17M').first()).toBeVisible()
  await expect(controls.getByText('Litura 32M').first()).toBeVisible()
  await expect(controls.getByText('Obiter', { exact: true })).toBeVisible()
  await expect(controls.getByText('Word add-in workspace header')).toBeVisible()
})

test('supports password, policy, tabs, model and upload interactions', async ({
  page,
}) => {
  await page.goto('/#controls')
  const controls = page.locator('#controls')

  const currentPassword = controls.getByLabel('Current password', {
    exact: true,
  })
  await expect(currentPassword).toHaveAttribute('type', 'password')
  await controls.getByRole('button', { name: 'Show current password' }).click()
  await expect(currentPassword).toHaveAttribute('type', 'text')
  await controls.getByRole('button', { name: 'Hide current password' }).click()
  await expect(currentPassword).toHaveAttribute('type', 'password')

  const readOnlyMode = controls.getByRole('switch', { name: 'Read-only mode' })
  await expect(readOnlyMode).toHaveAttribute('aria-checked', 'true')
  await readOnlyMode.click()
  await expect(readOnlyMode).toHaveAttribute('aria-checked', 'false')
  await expect(controls.getByText('Writes gated').first()).toBeVisible()

  await controls.getByRole('tab', { name: 'New matter' }).click()
  await expect(
    controls.getByText('Start a new matter from the document.'),
  ).toBeVisible()

  const modelGroup = controls
    .getByRole('radiogroup', { name: 'Detection model' })
    .first()
  const smallModel = modelGroup.getByRole('radio', { name: /Litura 17M/ })
  const largeModel = modelGroup.getByRole('radio', { name: /Litura 32M/ })
  await expect(smallModel).toHaveAttribute('aria-checked', 'true')
  await smallModel.focus()
  await page.keyboard.press('ArrowRight')
  await expect(largeModel).toHaveAttribute('aria-checked', 'true')
  await expect(largeModel).toBeFocused()
  await page.keyboard.press('Home')
  await expect(smallModel).toHaveAttribute('aria-checked', 'true')
  await expect(smallModel).toBeFocused()

  const uploadInput = controls.getByLabel('Upload document').first()
  await uploadInput.setInputFiles({
    name: 'synthetic-statement.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('synthetic'),
  })
  await expect(
    controls.getByText(/1 synthetic file selected: synthetic-statement\.pdf/),
  ).toBeVisible()
})
