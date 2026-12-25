import { expect, test } from '@playwright/test'

test('renders search results, filters, preview and feedback states', async ({
  page,
}, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const search = page.locator('#search-results')
  await search.scrollIntoViewIfNeeded()
  await expect(
    search.getByRole('heading', { name: 'Legal search' }),
  ).toBeVisible()
  const input = search.getByRole('searchbox', {
    name: /search case law and legislation/i,
  })
  await expect(input).toHaveValue('synthetic duty of care')
  const results = search.getByRole('list', { name: 'Search results' })
  await expect(results.getByRole('article')).toHaveCount(6)
  await expect(results.getByText('duty of care').first()).toBeVisible()
  await expect(
    results.getByText('Judgment extract · judgment [7]'),
  ).toBeVisible()
  await expect(results.getByLabel('Find Case Law licence notices')).toHaveCount(
    0,
  )

  if (testInfo.project.name !== 'mobile') {
    await expect(
      search.locator('.ob-research-searchview__preview'),
    ).toContainText('Extracted from the judgment, not an Obiter summary.')
  }

  const filtersToggle = search.getByRole('button', { name: /^Filters/ })
  if (await filtersToggle.isVisible()) await filtersToggle.click()
  await search.getByRole('radio', { name: /Case law/ }).click()
  await expect(results.getByRole('article')).toHaveCount(3)
  await expect(search.getByText(/3 judgments shown/)).toBeVisible()
  await search.getByRole('radio', { name: "King's Bench Division" }).click()
  await expect(results.getByRole('article')).toHaveCount(1)
  await expect(search.getByText(/1 judgment shown/)).toBeVisible()
  await expect(search.getByText('1 filter active:')).toBeVisible()

  await search.getByRole('button', { name: 'Clear all' }).click()
  await expect(results.getByRole('article')).toHaveCount(6)

  await search.getByRole('tab', { name: 'Landing' }).click()
  await expect(
    search.getByRole('heading', { name: 'Recent searches' }),
  ).toBeVisible()
  await search.getByRole('button', { name: 'synthetic duty of care' }).click()
  await expect(results.getByRole('article')).toHaveCount(6)

  await search.getByRole('tab', { name: 'Empty' }).click()
  await expect(search.getByText('No indexed match')).toBeVisible()
  await expect(
    search.getByRole('link', { name: 'Search legislation.gov.uk' }),
  ).toBeVisible()
  await search.getByRole('button', { name: 'Try an example search' }).click()
  await expect(results.getByRole('article')).toHaveCount(6)

  await search.getByRole('tab', { name: 'Error' }).click()
  const alert = search.getByRole('alert')
  await expect(alert).toContainText('Search could not complete')
  await alert.getByRole('button', { name: 'Retry search' }).click()
  await expect(results.getByRole('article')).toHaveCount(6)

  await search.getByRole('button', { name: 'Keyboard shortcuts' }).click()
  const shortcuts = page.getByRole('dialog', { name: 'Keyboard Shortcuts' })
  await expect(shortcuts).toBeVisible()
  await shortcuts
    .getByRole('button', { name: 'Close keyboard shortcuts' })
    .click()
  await expect(shortcuts).toBeHidden()

  if (testInfo.project.name === 'mobile') {
    await search
      .locator('.ob-research-result')
      .first()
      .getByRole('button', { name: 'Preview' })
      .click()
    const preview = page.getByRole('dialog', { name: 'Result preview' })
    await expect(preview).toContainText('Judgment extract')
    await preview.getByRole('button', { name: 'Close result preview' }).click()
    await expect(preview).toBeHidden()
  }
  expect(errors).toEqual([])
})

test('renders judgment, legislation and authority map readers', async ({
  page,
}) => {
  await page.goto('/')
  const caseLaw = page.locator('#search-case-law')
  await caseLaw.scrollIntoViewIfNeeded()
  await expect(
    caseLaw.getByRole('heading', {
      name: 'Foxglove Logistics Ltd v Harrowgate HA',
      level: 1,
    }),
  ).toBeVisible()
  await expect(
    caseLaw.getByRole('document', {
      name: 'Foxglove Logistics Ltd v Harrowgate HA',
    }),
  ).toBeVisible()
  await expect(caseLaw.getByText('Page 1 of 2').first()).toBeVisible()
  await caseLaw.getByRole('button', { name: 'Next page' }).first().click()
  await expect(caseLaw.getByText('Page 2 of 2').first()).toBeVisible()
  await caseLaw.getByRole('button', { name: 'Previous page' }).first().click()
  await expect(caseLaw.getByText('Page 1 of 2').first()).toBeVisible()

  await caseLaw
    .getByRole('searchbox', { name: 'Search within case' })
    .fill('costs')
  await expect(caseLaw.getByText('1 match')).toBeVisible()
  await caseLaw.getByRole('searchbox', { name: 'Search within case' }).fill('')
  await expect(caseLaw.getByText('Page 1 of 2').first()).toBeVisible()

  await caseLaw.getByRole('button', { name: 'Preview paragraph' }).click()
  const preview = page.getByRole('dialog', {
    name: 'Foxglove Logistics Ltd v Harrowgate HA',
  })
  await expect(preview).toContainText('Paragraph [2]')
  await expect(preview).toContainText(
    'The Claimant relies on the reasoning in Meadowbank Foods Ltd v Calder & Sons',
  )
  await page.keyboard.press('Escape')
  await expect(preview).toBeHidden()

  const act = page.locator('#search-legislation')
  await act.scrollIntoViewIfNeeded()
  await expect(
    act.getByRole('heading', { name: 'Synthetic Public Services Act 2026' }),
  ).toBeVisible()
  const contentsToggle = act.getByRole('button', { name: 'Contents' })
  if (await contentsToggle.isVisible()) await contentsToggle.click()
  const contents = act.getByRole('navigation', { name: 'Act contents' })
  await expect(
    contents.getByRole('link', { name: 's. 4 · Duty to give reasons' }),
  ).toBeVisible()
  await expect(
    act.getByText(/A public authority must give written reasons/),
  ).toBeVisible()
  await expect(
    act.getByText(/1 of 4 provisions may not be up to date/),
  ).toBeVisible()

  const provision = page.locator('#legislation-provision')
  await provision.scrollIntoViewIfNeeded()
  await expect(
    provision.getByRole('heading', {
      name: 's. 7 · Synthetic Public Services Act 2026',
    }),
  ).toBeVisible()
  await expect(
    provision
      .getByText('May not be up to date: changes not yet applied')
      .first(),
  ).toBeVisible()
  await expect(provision.getByText('Amended · s. 7(2)')).toBeVisible()
  await expect(provision.getByText('2 changes recorded')).toBeVisible()

  const map = page.locator('#search-authority-map')
  await map.scrollIntoViewIfNeeded()
  await expect(
    map.getByRole('heading', { name: 'Authority map' }).last(),
  ).toBeVisible()
  await map.getByRole('button', { name: /Reasonable foreseeability/ }).click()
  await expect(map.getByText('Focus: Reasonable foreseeability')).toBeVisible()
  await expect(
    map.getByRole('img', {
      name: 'Synthetic authority map centred on Reasonable foreseeability',
    }),
  ).toBeVisible()
  await map
    .getByRole('textbox', { name: 'Search concepts, tests, or authorities' })
    .fill('not a real concept')
  await expect(
    map.getByText('No matching concepts, tests, or authorities found.'),
  ).toBeVisible()
})

test('demonstrates verification states, evidence and dismissal', async ({
  page,
}) => {
  await page.goto('/')
  const verify = page.locator('#verification')
  await verify.scrollIntoViewIfNeeded()
  await expect(verify.getByText('1 flagged', { exact: true })).toBeVisible()
  await expect(
    verify.getByText('Checked · version 3', { exact: true }),
  ).toBeVisible()
  const flagged = verify
    .locator('.ob-research-finding')
    .filter({ hasText: /The Authority must keep/ })
    .first()
  await expect(flagged).toContainText('Flagged')

  const panel = verify.locator('.ob-research-evidence-panel--drawer')
  await expect(panel).toContainText('[2026] EWHC 114 (Synthetic) [7]')
  await panel.getByRole('button', { name: 'View evidence' }).click()
  await expect(panel).toContainText('Draft quotation')
  await expect(
    panel.locator('mark.ob-research-evidence__diff-mark').first(),
  ).toBeVisible()
  await panel.getByRole('button', { name: 'Next finding' }).click()
  await expect(panel).toContainText('[2026] EWHC 999 (Synthetic)')

  await flagged.getByRole('button', { name: 'Dismiss finding' }).click()
  const dismiss = page.getByRole('dialog', { name: 'Dismiss this finding?' })
  await expect(dismiss).toBeVisible()
  await dismiss
    .getByRole('textbox', { name: /Reason/ })
    .fill('Synthetic dismissal reason')
  await dismiss.getByRole('button', { name: 'Dismiss finding' }).click()
  await expect(dismiss).toBeHidden()
  await expect(
    verify.getByText('2 dismissed', { exact: true }).first(),
  ).toBeVisible()
  await expect(
    verify.getByText(/Finding dismissed\. The document was not changed\./),
  ).toBeVisible()
  await flagged.getByRole('button', { name: 'Reopen finding' }).click()
  await expect(
    verify.getByText('1 dismissed', { exact: true }).first(),
  ).toBeVisible()

  await verify.getByRole('tab', { name: 'Run failed' }).click()
  await expect(verify.getByText('Run stopped', { exact: true })).toBeVisible()
  await expect(
    verify.getByText('The run stopped before it finished').first(),
  ).toBeVisible()
  await verify.getByRole('tab', { name: 'No runs' }).click()
  await expect(verify.getByText('No verification runs yet')).toBeVisible()

  const addin = page.locator('#word-addin-tabs')
  await addin.scrollIntoViewIfNeeded()
  await addin.getByRole('button', { name: 'Verify document citations' }).click()
  await expect(addin.getByText('Uncertain — review source')).toBeVisible()
  await addin.getByRole('button', { name: 'Detect sensitive spans' }).click()
  await expect(
    addin.getByRole('button', { name: 'Redact as tracked change' }),
  ).toBeVisible()
})

test('supports dark theme and mobile touch targets without overflow', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  const search = page.locator('#search-results')
  await search.scrollIntoViewIfNeeded()
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page
    .locator('.catalogue-topbar')
    .getByRole('button', { name: 'Switch to dark theme' })
    .click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(
    search.getByRole('list', { name: 'Search results' }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true)
  if (testInfo.project.name === 'mobile') {
    const targets = [
      search.locator('.ob-research-searchbar__clear'),
      search.getByRole('button', { name: 'Search', exact: true }),
      page.locator('#verification .ob-btn--sm').first(),
    ]
    for (const target of targets) {
      const box = await target.boundingBox()
      if (!box) throw new Error('Touch target missing')
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.width).toBeGreaterThanOrEqual(44)
    }
  }
})
