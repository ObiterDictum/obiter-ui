export type MarkCategory =
  | 'person'
  | 'email'
  | 'phone'
  | 'address'
  | 'date'
  | 'org'
  | 'reference'
  | 'account'

export type Decision = 'pending' | 'redacted' | 'kept'

export interface DemoItem {
  id: string
  category: MarkCategory
  label: string
  text: string
  initial: Decision
}

export type InlineNode = string | { itemId: string }

export interface DemoBlock {
  heading?: string
  content: InlineNode[]
}

export interface DemoPage {
  id: string
  headerMark: string
  title?: InlineNode[]
  intro?: InlineNode[]
  blocks: DemoBlock[]
  signature?: InlineNode[][]
  pageNumber: number
  pageCount: number
}

const item = (
  id: string,
  category: MarkCategory,
  label: string,
  text: string,
  initial: Decision,
): DemoItem => ({ id, category, label, text, initial })

export const demoItems: DemoItem[] = [
  item(
    'name-1',
    'person',
    'Person name',
    'Alexandrina Montgomery-Fitzgerald',
    'redacted',
  ),
  item(
    'address-1',
    'address',
    'Address',
    'Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ',
    'pending',
  ),
  item('dob-1', 'date', 'Date of birth', '9 May 1988', 'kept'),
  item(
    'email-1',
    'email',
    'Email address',
    'alexandrina.montgomery-fitzgerald@northgatefoods.example',
    'redacted',
  ),
  item('phone-1', 'phone', 'Phone number', '07700 900 482', 'pending'),
  item('org-1', 'org', 'Organisation name', 'Northgate Foods Limited', 'kept'),
  item('date-1', 'date', 'Date', '3 March 2026', 'pending'),
  item(
    'name-2',
    'person',
    'Person name',
    'Bartholomew Okonkwo-Hartley',
    'kept',
  ),
  item(
    'org-2',
    'org',
    'Organisation name',
    'Brightwater Packaging Limited',
    'kept',
  ),
  item(
    'address-2',
    'address',
    'Address',
    'Unit 1, Example Way Business Centre, Exampleton ZZ1 1ZZ',
    'redacted',
  ),
  item(
    'email-2',
    'email',
    'Email address',
    'bartholomew.okonkwo-hartley@brightwaterpackaging.example',
    'pending',
  ),
  item('phone-2', 'phone', 'Phone number', '0116 496 0731', 'redacted'),
  item('account-1', 'account', 'Account number', '41029384', 'redacted'),
  item('reference-1', 'reference', 'Reference', 'BW-4471', 'kept'),
  item(
    'name-3',
    'person',
    'Person name',
    'Dr Priyanka Venkataraman-Smythe',
    'redacted',
  ),
  item('date-2', 'date', 'Date', '11 April 2026', 'redacted'),
  item(
    'org-3',
    'org',
    'Organisation name',
    'Harlow & Vance Solicitors LLP',
    'kept',
  ),
  item(
    'name-4',
    'person',
    'Person name',
    'Daniel Chukwuemeka Okonjo-Adebayo',
    'redacted',
  ),
  item('case-1', 'reference', 'Case reference', 'LS26C00418', 'kept'),
]

export const demoFileName = 'witness-statement-montgomery-fitzgerald.docx'
export const demoMatter = 'FOI request: Cheshire Council 2026/114'
export const demoOriginalVersion = 'Original · version 2 of 4'
export const demoRedactedVersion = 'Redacted copy · final'
export const demoExportedAt = '26 October 2026, 14:42'

export const demoPages: DemoPage[] = [
  {
    id: 'page-1',
    headerMark: 'In the County Court at Exampleton · Claim no. {case-1}',
    title: ['Witness statement of ', { itemId: 'name-1' }],
    intro: [
      'Between ',
      { itemId: 'org-1' },
      ' (Claimant) and ',
      { itemId: 'org-2' },
      ' (Defendant)',
    ],
    blocks: [
      {
        content: [
          'I, ',
          { itemId: 'name-1' },
          ', of ',
          { itemId: 'address-1' },
          ', date of birth ',
          { itemId: 'dob-1' },
          ', will say as follows.',
        ],
      },
      {
        heading: 'My role and contact details',
        content: [
          'I am the Procurement Manager at ',
          { itemId: 'org-1' },
          '. My work email is ',
          { itemId: 'email-1' },
          ' and my mobile number is ',
          { itemId: 'phone-1' },
          '.',
        ],
      },
      {
        content: [
          'On ',
          { itemId: 'date-1' },
          ' I received a call from ',
          { itemId: 'name-2' },
          ' of ',
          { itemId: 'org-2' },
          '. He said that ',
          { itemId: 'org-2' },
          ' would only supply 40,000 units a month from April.',
        ],
      },
    ],
    pageNumber: 1,
    pageCount: 3,
  },
  {
    id: 'page-2',
    headerMark: 'Witness statement of {name-1} · continued',
    blocks: [
      {
        heading: 'Delivery and invoicing',
        content: [
          'The delivery address was ',
          { itemId: 'address-2' },
          '. The depot telephone is ',
          { itemId: 'phone-2' },
          ' and the finance contact is ',
          { itemId: 'email-2' },
          '.',
        ],
      },
      {
        content: [
          'On ',
          { itemId: 'date-2' },
          ' I wrote to ',
          { itemId: 'org-3' },
          ' about invoice ',
          { itemId: 'reference-1' },
          ' and payment from account ',
          { itemId: 'account-1' },
          '. I also spoke with our solicitor, ',
          { itemId: 'name-3' },
          ', the same afternoon.',
        ],
      },
      {
        heading: 'The contract terms',
        content: [
          'I did not agree to any variation. I told ',
          { itemId: 'name-2' },
          ' that any change would have to be in writing and signed, as clause 21 of the Supply Agreement requires. I made a note of the call the same day, which I exhibit as PS1.',
        ],
      },
      {
        content: [
          'The delivery address was ',
          { itemId: 'address-2' },
          ', and the depot telephone is ',
          { itemId: 'phone-2' },
          '. I exhibit at PS2 a copy of the email chain dated ',
          { itemId: 'date-1' },
          ' and ',
          { itemId: 'date-2' },
          '.',
        ],
      },
    ],
    pageNumber: 2,
    pageCount: 3,
  },
  {
    id: 'page-3',
    headerMark: 'Witness statement of {name-1} · continued',
    blocks: [
      {
        heading: 'Statement of truth',
        content: [
          'I believe that the facts stated in this witness statement are true. I understand that proceedings for contempt of court may be brought against anyone who makes, or causes to be made, a false statement in a document verified by a statement of truth without an honest belief in its truth.',
        ],
      },
      {
        content: [
          'I confirm that I have read this statement and that the account given is my own. I understand that a copy may be disclosed to the other party with sensitive personal details removed.',
        ],
      },
    ],
    signature: [
      ['Signed: ', { itemId: 'name-4' }],
      ['Dated: ', { itemId: 'date-2' }],
      ['Position: Procurement Manager, ', { itemId: 'org-1' }],
      ['Reference: ', { itemId: 'case-1' }],
      ['Exhibits: PS1, PS2, PS3'],
    ],
    pageNumber: 3,
    pageCount: 3,
  },
]

export const decisionLabel = {
  pending: 'Needs review',
  redacted: 'Redacted',
  kept: 'Kept visible',
} satisfies Record<Decision, string>

export const decisionTone = {
  pending: 'warning',
  redacted: 'success',
  kept: 'neutral',
} as const satisfies Record<Decision, 'warning' | 'success' | 'neutral'>

export const categoryTone = {
  person: 'person-name',
  email: 'email',
  phone: 'phone',
  address: 'address',
  date: 'date',
  org: 'organisation-name',
  reference: 'case-reference',
  account: 'account-number',
} satisfies Record<MarkCategory, string>

export function itemById(id: string): DemoItem {
  const found = demoItems.find((entry) => entry.id === id)
  if (!found) throw new Error(`Unknown demo item: ${id}`)
  return found
}

export function initialDecisions(): Record<string, Decision> {
  return Object.fromEntries(demoItems.map((entry) => [entry.id, entry.initial]))
}

export function finishedDecisions(): Record<string, Decision> {
  const decisions = initialDecisions()
  for (const entry of demoItems) {
    if (decisions[entry.id] === 'pending') decisions[entry.id] = 'redacted'
  }
  return decisions
}

export function counts(decisions: Record<string, Decision>) {
  return demoItems.reduce(
    (total, entry) => {
      const decision = decisions[entry.id] ?? 'pending'
      total[decision] += 1
      return total
    },
    { pending: 0, redacted: 0, kept: 0 },
  )
}

function inlineText(nodes: InlineNode[]): string {
  return nodes
    .map((node) =>
      typeof node === 'string' ? node : itemById(node.itemId).text,
    )
    .join('')
}

export function originalPlainText(): string {
  return demoPages
    .map((page) => {
      const lines = [
        page.headerMark.replace(
          /\{([^}]+)\}/g,
          (_, id: string) => itemById(id).text,
        ),
      ]
      if (page.title) lines.push(inlineText(page.title))
      if (page.intro) lines.push(inlineText(page.intro))
      for (const block of page.blocks) {
        if (block.heading) lines.push(block.heading)
        lines.push(inlineText(block.content))
      }
      for (const line of page.signature ?? []) lines.push(inlineText(line))
      lines.push(`Page ${page.pageNumber} of ${page.pageCount}`)
      return lines.join('\n')
    })
    .join('\n\n')
}

export function sanitizedPlainText(
  decisions: Record<string, Decision>,
): string {
  const renderNodes = (nodes: InlineNode[]) =>
    nodes
      .map((node) => {
        if (typeof node === 'string') return node
        const decision = decisions[node.itemId] ?? 'pending'
        if (decision === 'kept') return itemById(node.itemId).text
        return '[REDACTED]'
      })
      .join('')
  const renderHeader = (mark: string) =>
    mark.replace(/\{([^}]+)\}/g, (_, id: string) => {
      const decision = decisions[id] ?? 'pending'
      return decision === 'kept' ? itemById(id).text : '[REDACTED]'
    })
  return demoPages
    .map((page) => {
      const lines = [renderHeader(page.headerMark)]
      if (page.title) lines.push(renderNodes(page.title))
      if (page.intro) lines.push(renderNodes(page.intro))
      for (const block of page.blocks) {
        if (block.heading) lines.push(block.heading)
        lines.push(renderNodes(block.content))
      }
      for (const line of page.signature ?? []) lines.push(renderNodes(line))
      lines.push(`Page ${page.pageNumber} of ${page.pageCount}`)
      return lines.join('\n')
    })
    .join('\n\n')
}
