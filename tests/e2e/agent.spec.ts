import { expect, test } from '@playwright/test'

async function agentSection(page: import('@playwright/test').Page) {
  const section = page.locator('#agent')
  await section.scrollIntoViewIfNeeded()
  return section
}

test('renders conversation turns, citations, verification states and scope controls', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const agent = await agentSection(page)
  await expect(
    agent.getByRole('heading', { level: 2, name: 'Agent and Heilbron' }),
  ).toBeVisible()
  const sidebar = agent.getByRole('navigation', { name: 'Conversations' })
  await expect(
    sidebar.getByRole('link', {
      name: /Can a haulier exclude liability for negligence\?/,
    }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(
    sidebar.getByRole('heading', { name: 'Previous 7 days' }),
  ).toBeVisible()
  await expect(sidebar.getByRole('heading', { name: 'Older' })).toBeVisible()

  const conversation = agent.locator('.catalogue-agent-main')
  await expect(
    conversation.getByRole('heading', {
      level: 2,
      name: 'Can a haulier exclude liability for negligence?',
    }),
  ).toBeVisible()
  await expect(conversation.getByText('Verified sources')).toBeVisible()
  await expect(conversation.getByText('Searched the law').first()).toBeVisible()
  await expect(
    conversation
      .getByRole('button', {
        name: /Show evidence 1: Foxglove Logistics Ltd v Harrowgate HA/,
      })
      .first(),
  ).toBeVisible()

  const citation = conversation
    .getByRole('button', { name: /Show evidence 1:/ })
    .first()
  await citation.click()
  const evidence = conversation
    .getByRole('group', { name: /Evidence: Foxglove Logistics/ })
    .first()
  await expect(evidence).toBeVisible()
  await expect(evidence.getByText("King's Bench Division")).toBeVisible()
  await expect(evidence.getByText('18 Mar 2026')).toBeVisible()

  const failedCheck = conversation.getByText(
    "Couldn't confirm the source supports this",
  )
  await failedCheck.scrollIntoViewIfNeeded()
  await expect(failedCheck).toBeVisible()
  await expect(
    conversation
      .locator('[role="note"]')
      .filter({ hasText: "Couldn't confirm the source supports this" })
      .first(),
  ).toBeVisible()
  await expect(conversation.getByText('Search failed')).toBeVisible()
  await expect(conversation.getByText('Contradicted by a source')).toBeVisible()
  await expect(
    conversation.getByText('Removed during checking (3)'),
  ).toBeVisible()
  await expect(
    conversation.getByRole('button', { name: /Accept|Reject/ }),
  ).toHaveCount(0)

  const diagram = conversation.locator('.ob-agent-diagram')
  await diagram.scrollIntoViewIfNeeded()
  await expect(
    diagram.getByText('Exclusion clause authority map'),
  ).toBeVisible()
  await diagram
    .getByRole('button', { name: 'Construction', exact: true })
    .click()
  await expect(
    diagram.getByRole('button', { name: /Clear-words rule/ }),
  ).toHaveCount(0)
  await diagram.getByRole('button', { name: 'All', exact: true }).click()
  await diagram.getByRole('button', { name: /Clear-words rule/ }).click()
  await expect(diagram.getByText('01 Clear wording')).toBeVisible()

  const composer = conversation.getByRole('textbox', { name: 'Message' }).last()
  await composer.scrollIntoViewIfNeeded()
  await composer.fill('Does the clear-words rule apply to limitation clauses?')
  await expect(
    conversation.getByRole('button', { name: 'Send' }).last(),
  ).toBeEnabled()
  const safe = conversation.getByRole('button', { name: 'Safe' }).last()
  await safe.click()
  await expect(safe).toHaveAttribute('aria-pressed', 'false')
  await expect(safe).toHaveText('Safe off')
  await conversation
    .getByRole('button', { name: /Sonnet 5\.5 · Medium/ })
    .last()
    .click()
  const modelMenu = page.getByRole('dialog', { name: 'Model and thinking' })
  await expect(modelMenu).toBeVisible()
  await modelMenu.getByRole('radio', { name: 'High' }).click()
  await expect(
    conversation.getByRole('button', { name: /Sonnet 5\.5 · High/ }).last(),
  ).toBeVisible()

  await expect(agent.getByText('Verified sources').last()).toBeVisible()
  await expect(agent.getByText('Partly verified')).toBeVisible()
  await expect(agent.getByText('Source check failed').first()).toBeVisible()
  await expect(agent.getByText('Unverified').last()).toBeVisible()
  await expect(agent.getByText('Contradicted by a source').last()).toBeVisible()

  await expect(
    agent.getByRole('heading', { name: 'Matter agent panel' }),
  ).toBeVisible()
  await expect(
    agent.getByText('Foxglove Logistics Ltd', { exact: true }),
  ).toBeVisible()
  await expect(
    agent.getByRole('button', {
      name: 'Remove Witness statement — Fenwick (synthetic).docx',
    }),
  ).toBeVisible()
  await expect(
    agent.getByText(
      'Matter documents are not sent to the model provider. Ask about the law, or an owner can allow it in Settings.',
    ),
  ).toBeVisible()
  await agent
    .getByRole('button', {
      name: 'Remove Witness statement — Fenwick (synthetic).docx',
    })
    .click()
  await expect(
    agent.getByText('Witness statement — Fenwick (synthetic).docx'),
  ).toHaveCount(0)
  await expect(
    agent.getByText(
      'Your question goes to Anthropic. Matter documents are not sent.',
    ),
  ).toBeVisible()

  const word = agent.locator('.ob-agent-word')
  await word.scrollIntoViewIfNeeded()
  await word
    .getByRole('button', { name: 'Apply all (2) as tracked changes' })
    .click()
  await expect(word.getByText('Applied').first()).toBeVisible()
  await expect(
    word.getByText('Applied as a native Word tracked change.').first(),
  ).toBeVisible()
  const prompt = word.getByRole('textbox', {
    name: 'Ask Obiter Agent about the selected clause',
  })
  await prompt.fill('Extend the notice period')
  await word.getByRole('button', { name: 'Ask Agent' }).click()
  await expect(
    word.getByText(
      'Drafted a synthetic tracked change for the selected clause.',
    ),
  ).toBeVisible()
  expect(errors).toEqual([])
})

test('switches streaming, empty, error and run-step states', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const agent = await agentSection(page)
  const bar = agent.locator('.catalogue-agent-bar')
  const main = agent.locator('.catalogue-agent-main')

  await bar.getByRole('tab', { name: 'Streaming', exact: true }).click()
  await expect(main.getByText('Unverified draft')).toBeVisible()
  await expect(main.getByText('Reading judgment passages…')).toBeVisible()
  await expect(main.getByText('Heilbron')).toBeVisible()
  const liveMessage = main.getByRole('textbox', { name: 'Message' })
  await expect(liveMessage).toBeDisabled()
  await expect(
    main.getByText(
      'Wait for the current answer before sending another message.',
    ),
  ).toBeVisible()
  await expect(main.getByRole('button', { name: 'Send' })).toBeDisabled()

  await bar.getByRole('tab', { name: 'Empty', exact: true }).click()
  await expect(
    main.getByRole('heading', {
      level: 2,
      name: 'Ask Heilbron about the law of England and Wales',
    }),
  ).toBeVisible()
  await expect(
    main.getByText(/Only you can see this conversation/),
  ).toBeVisible()
  await main
    .getByRole('button', { name: 'What are the elements of negligence?' })
    .click()
  await expect(main.getByRole('textbox', { name: 'Message' })).toHaveValue(
    'What are the elements of negligence?',
  )
  await expect(main.getByRole('button', { name: 'Send' })).toBeEnabled()

  await bar.getByRole('tab', { name: 'Error', exact: true }).click()
  await expect(
    main.getByText(
      "The model provider's quota is exhausted. Check the provider account or key in Settings, then try again.",
    ),
  ).toBeVisible()
  await expect(
    main.getByText(
      'Your organisation does not send matter documents to the model provider.',
    ),
  ).toBeVisible()
  await expect(main.getByText('This turn was cancelled.')).toBeVisible()
  await expect(
    main
      .getByRole('alert')
      .filter({ hasText: 'An answer is already in progress' }),
  ).toBeVisible()

  await bar.getByRole('tab', { name: 'Steps and runs', exact: true }).click()
  const steps = agent.locator('.catalogue-agent-steps')
  await expect(
    steps.getByRole('heading', { name: 'Earlier runs' }),
  ).toBeVisible()
  await expect(steps.getByText('Searched the law')).toBeVisible()
  await expect(
    steps.getByText(
      'A clause excluding liability for negligent loading must use clear words that cover negligence.',
    ),
  ).toBeVisible()
  await steps
    .getByRole('button', { name: /Check whether the limitation notice/ })
    .click()
  await expect(steps.getByText('Working · read 1 source')).toBeVisible()
  await expect(steps.getByText('Read a paragraph')).toBeVisible()
  await steps.getByRole('button', { name: 'Cancel run' }).click()
  await expect(steps.getByText('You cancelled this run.')).toBeVisible()
  await steps
    .getByRole('button', { name: /Compare the synthetic authorities/ })
    .click()
  await expect(
    steps
      .getByRole('article', { name: 'Agent run' })
      .getByText('Stopped: the answer was not supported by its sources'),
  ).toBeVisible()
  await expect(steps.getByText('Read a paragraph')).toBeVisible()
  expect(errors).toEqual([])
})
