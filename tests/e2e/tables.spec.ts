import { expect, test } from '@playwright/test'

function subsection(page: import('@playwright/test').Page, name: string) {
  return page.locator('.catalogue-tables-subsection').filter({
    has: page.getByRole('heading', { name, exact: true }),
  })
}

test('sorts and selects matters, switches fixture states and opens documents', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const section = page.locator('#tables')
  await section.scrollIntoViewIfNeeded()
  await expect(
    section.getByRole('heading', { level: 2, name: 'Tables and review grids' }),
  ).toBeVisible()

  const matters = subsection(page, 'Matters table')
  const mattersTable = matters.getByRole('table', { name: 'Matters' })
  await expect(mattersTable).toBeVisible()
  await expect(mattersTable.locator('th[scope="col"]').first()).toBeVisible()
  await matters.getByRole('button', { name: /Sort matters by name/ }).click()
  await expect(
    mattersTable.getByRole('columnheader', { name: /Sort matters by name/ }),
  ).toHaveAttribute('aria-sort', 'ascending')
  await expect(mattersTable.locator('tbody tr').first()).toContainText(
    'Foxglove Logistics Ltd',
  )
  await matters.getByRole('button', { name: /Sort matters by name/ }).click()
  await expect(
    mattersTable.getByRole('columnheader', { name: /Sort matters by name/ }),
  ).toHaveAttribute('aria-sort', 'descending')
  await mattersTable
    .getByRole('button', { name: 'Foxglove Logistics Ltd', exact: true })
    .click()
  await expect(matters.getByRole('status')).toContainText(
    'Selected Foxglove Logistics Ltd',
  )
  await expect(
    mattersTable
      .getByRole('button', { name: /Foxglove Logistics Ltd/ })
      .first(),
  ).toHaveAttribute('aria-current', 'true')
  await mattersTable
    .getByRole('button', { name: 'Open Foxglove Logistics Ltd' })
    .click()
  await expect(section.getByRole('status').first()).toContainText(
    'Opened synthetic matter “Foxglove Logistics Ltd”.',
  )

  await section
    .getByRole('tablist', { name: 'Table fixture state' })
    .getByRole('tab', { name: 'Loading', exact: true })
    .click()
  await expect(matters.locator('table[aria-busy="true"]')).toBeVisible()
  await expect(
    subsection(page, 'Matter documents').locator('[aria-busy="true"]'),
  ).toBeVisible()

  await section
    .getByRole('tablist', { name: 'Table fixture state' })
    .getByRole('tab', { name: 'Empty', exact: true })
    .click()
  await expect(matters.getByText('No matters yet')).toBeVisible()
  const documents = subsection(page, 'Matter documents')
  await expect(
    documents.getByText('Upload documents, or start a blank document'),
  ).toBeVisible()
  await documents.getByRole('button', { name: 'Upload documents' }).click()
  await expect(section.getByRole('status').first()).toContainText(
    'Synthetic upload dialog would open.',
  )

  await section
    .getByRole('tablist', { name: 'Table fixture state' })
    .getByRole('tab', { name: 'Ready', exact: true })
    .click()
  await expect(mattersTable).toBeVisible()
  await expect(
    documents
      .getByRole('button', { name: /Synthetic Supply Agreement/ })
      .first(),
  ).toBeVisible()
  await documents
    .getByRole('button', {
      name: /Open Verify for Synthetic Supply Agreement.docx/,
    })
    .click()
  await expect(section.getByRole('status').first()).toContainText(
    'Opened synthetic Verify run',
  )
  expect(errors).toEqual([])
})

test('interacts with matrix review, chronology, traces, provenance and time trail', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('#tables').scrollIntoViewIfNeeded()

  const matrix = subsection(page, 'Matrix review')
  const grid = matrix.getByRole('region', {
    name: 'Commercial Contracts Review results',
  })
  await expect(grid).toBeVisible()
  await expect(
    grid.getByRole('columnheader', { name: /Governing law/ }),
  ).toBeVisible()
  await expect(
    grid.getByRole('rowheader', { name: /Synthetic Supply Agreement/ }),
  ).toBeVisible()
  await grid.getByRole('button', { name: 'Expand excerpt' }).first().click()
  await expect(
    grid.getByRole('button', { name: 'Show less' }).first(),
  ).toBeVisible()
  await matrix.getByRole('button', { name: 'Export CSV' }).click()
  await expect(page.locator('#tables')).toContainText(
    'Exported synthetic CSV for Commercial Contracts Review.',
  )
  await matrix
    .getByRole('button', { name: /Commercial Lease Schedule/ })
    .click()
  await expect(
    matrix.getByRole('region', { name: 'Commercial Lease Schedule results' }),
  ).toContainText('£48,000 yearly, RPI review')
  await matrix.getByRole('button', { name: 'New matrix' }).click()
  const createForm = matrix.getByRole('form', { name: 'Create review matrix' })
  await expect(createForm).toBeVisible()
  await createForm.getByLabel('Matrix name').fill('Synthetic Export Review')
  await createForm.getByLabel('Column 1 label').fill('Governing law')
  await createForm
    .getByLabel('Column 1 prompt')
    .fill('Which jurisdiction applies?')
  await createForm.getByRole('button', { name: 'Remove column 4' }).click()
  await createForm.getByRole('button', { name: 'Remove column 3' }).click()
  await createForm.getByRole('button', { name: 'Remove column 2' }).click()
  await createForm.getByRole('button', { name: 'Create matrix' }).click()
  await expect(createForm).toBeHidden()
  await expect(
    matrix.getByRole('button', { name: /^Synthetic Export Review \(/ }),
  ).toBeVisible()
  await matrix.getByRole('button', { name: 'Run extraction' }).click()
  await expect(page.locator('#tables')).toContainText(
    'Scanned 1 synthetic document across 1 columns.',
  )
  await matrix
    .getByRole('button', { name: 'Delete Synthetic Export Review' })
    .click()
  await expect(
    matrix.getByRole('button', { name: /^Synthetic Export Review \(/ }),
  ).toHaveCount(0)

  const chronology = subsection(page, 'Chronology and parties')
  await chronology
    .getByRole('button', { name: 'Extract from documents' })
    .click()
  await expect(page.locator('#tables')).toContainText(
    'Extracted 2 synthetic dates and 1 synthetic party from documents.',
  )
  await chronology.getByRole('button', { name: 'Add date' }).click()
  await chronology.getByLabel('Date', { exact: true }).fill('2026-07-04')
  await chronology
    .getByLabel('Title', { exact: true })
    .fill('Synthetic added filing')
  await chronology.getByRole('button', { name: 'Save event' }).click()
  await expect(chronology.getByText('Synthetic added filing')).toBeVisible()
  await chronology.getByRole('tab', { name: /Dramatis personae/ }).click()
  const harrietTitle = chronology
    .locator('.ob-tables-list__title')
    .filter({ hasText: 'Harriet Example' })
  await expect(harrietTitle).toBeVisible()
  await chronology
    .getByRole('button', { name: 'Remove Harriet Example' })
    .click()
  await expect(harrietTitle).toHaveCount(0)

  const traces = subsection(page, 'AI model traces')
  await traces.getByRole('button', { name: 'Export certificate' }).click()
  await expect(
    traces.getByText(
      /Exported Ed25519-signed certificate covering 3 model calls/,
    ),
  ).toBeVisible()
  await expect(traces.getByText('check citations')).toBeVisible()
  await expect(
    traces.getByText('synthetic-local/synthetic-local-8b'),
  ).toBeVisible()

  const provenance = subsection(page, 'Provenance')
  await expect(
    provenance.getByRole('list', { name: 'Audit timeline' }),
  ).toBeVisible()
  await provenance
    .getByRole('button', { name: 'Export tamper-evident manifest' })
    .click()
  await expect(
    provenance.getByText('Ed25519 signed · synthetic-key-2026'),
  ).toBeVisible()

  const timeTrail = subsection(page, 'Passive time trail')
  const narrative = timeTrail.getByLabel('Draft narrative for 2026-12-18')
  await narrative.fill('Edited synthetic trail narrative.')
  await timeTrail.getByRole('button', { name: 'Copy' }).first().click()
  await expect(
    timeTrail.getByRole('button', { name: 'Copied' }).first(),
  ).toBeVisible()
  await timeTrail.getByRole('button', { name: 'Export CSV' }).click()
  await expect(page.locator('#tables')).toContainText(
    'Exported 2 synthetic time-trail entries.',
  )
})

test('reviews spans with filtering, keyboard navigation and decision updates', async ({
  page,
}) => {
  await page.goto('/')
  const review = subsection(page, 'Detected spans review grid')
  await review.scrollIntoViewIfNeeded()
  await expect(review.getByText('3 of 5 detected spans decided')).toBeVisible()
  const list = review.getByRole('listbox', { name: 'Detected spans' })
  const first = list.getByRole('option', { name: /Harriet Example/ })
  await first.focus()
  await page.keyboard.press('ArrowDown')
  await expect(
    list.getByRole('option', { name: /Apartment 1A/ }),
  ).toHaveAttribute('aria-selected', 'true')
  await review.getByRole('button', { name: 'Keep visible' }).click()
  await expect(review.getByText('3 of 5 detected spans decided')).toBeVisible()
  await review.getByRole('option', { name: /Harriet Example/ }).click()
  await review.getByRole('button', { name: 'Redact selected' }).click()
  await expect(review.getByText('4 of 5 detected spans decided')).toBeVisible()
  await expect(review.getByText('1 left')).toBeVisible()
  await review.getByRole('tab', { name: 'Unreviewed 1' }).click()
  await expect(list.getByRole('option')).toHaveCount(1)
})

test('compiles playbooks, filters rules and deletes playbooks', async ({
  page,
}) => {
  await page.goto('/')
  const playbooks = subsection(page, 'Playbooks')
  await playbooks.scrollIntoViewIfNeeded()
  await expect(
    playbooks.getByRole('heading', { name: 'Firm playbooks (2)' }),
  ).toBeVisible()
  await playbooks.getByRole('button', { name: 'Unacceptable (1)' }).click()
  await expect(
    playbooks.getByText('No termination right for the customer.'),
  ).toBeVisible()
  await playbooks.getByRole('button', { name: 'Fallback (1)' }).click()
  await expect(
    playbooks.getByText('Accept a 24-month cap for enterprise tiers.'),
  ).toBeVisible()
  await playbooks
    .getByRole('button', { name: 'Compile from guide' })
    .first()
    .click()
  const form = playbooks.getByRole('form', {
    name: 'Compile playbook from guide',
  })
  await form.getByLabel('Playbook name').fill('Synthetic Guide Review')
  await form.getByLabel('Source filename').fill('synthetic-guide.example.txt')
  await form
    .getByLabel(/Guide text/)
    .fill(
      '§ 4.1 Indemnity | Standard: mutual indemnity for synthetic claims. § 4.2 Liability | Fallback: cap at 12 months fees.',
    )
  await form.getByRole('button', { name: 'Compile playbook' }).click()
  await expect(form).toBeHidden()
  await expect(playbooks).toContainText('Compiled Synthetic Guide Review with')
  await expect(
    playbooks.getByRole('button', { name: /Synthetic Guide Review/ }).first(),
  ).toBeVisible()
  await playbooks
    .getByRole('button', { name: 'Delete Synthetic Guide Review' })
    .click()
  await expect(playbooks).toContainText('Deleted Synthetic Guide Review.')
})

test('has no page-level horizontal overflow in the tables section at narrow and desktop widths', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('#tables').scrollIntoViewIfNeeded()
  for (const width of [320, 390, 683, 1366]) {
    await page.setViewportSize({ width, height: 900 })
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      )
      .toBe(true)
  }
})

test('uses 44px coarse-pointer targets in the tables section', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Mobile coarse pointer check')
  await page.goto('/')
  const section = page.locator('#tables')
  await section.scrollIntoViewIfNeeded()
  const targets = [
    section.locator('.ob-tables-icon-button').first(),
    section.locator('.ob-tables-chip').first(),
    section.locator('.ob-table__sort').first(),
  ]
  for (const target of targets) {
    await target.scrollIntoViewIfNeeded()
    const box = await target.boundingBox()
    if (!box) throw new Error('Touch target missing')
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(box.width).toBeGreaterThanOrEqual(44)
  }
})
