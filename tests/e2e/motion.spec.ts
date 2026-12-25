import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('reduces motion for animated controls and spinners', async ({ page }) => {
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Try loading' })
  await button.scrollIntoViewIfNeeded()
  const reduced = await button.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      transitionDuration: style.transitionDuration,
      animationDuration: style.animationDuration,
    }
  })
  expect(parseFloat(reduced.transitionDuration)).toBeLessThan(0.05)
  await button.click()
  const spinner = page.locator('.catalogue-panel .ob-spin').first()
  await expect(spinner).toBeVisible()
  const animation = await spinner.evaluate(
    (element) => getComputedStyle(element).animationName,
  )
  expect(animation).toBe('none')
})

test('reduces motion for the agent streaming dots', async ({ page }) => {
  await page.goto('/')
  const agent = page.locator('#agent')
  await agent.scrollIntoViewIfNeeded()
  await agent
    .locator('.catalogue-agent-bar')
    .getByRole('tab', { name: 'Streaming', exact: true })
    .click()
  const dots = agent.locator('.ob-agent-turn__dots').first()
  await expect(dots).toBeVisible()
  const animation = await dots.evaluate(
    (element) => getComputedStyle(element).animationName,
  )
  expect(animation).toBe('none')
})
