import type {
  ConflictCheckResult,
  EthicalWallEntry,
  MatterPerson,
  MatterShare,
  OrganisationMember,
  OwnedMatter,
  ParkedDraftReviewItem,
  ReviewItem,
} from '@obiter/ui/overlays'

export const syntheticMembers: OrganisationMember[] = [
  {
    id: 'u-1',
    name: 'Alex Morgan',
    email: 'alex.morgan@northgate.example',
    role: 'owner',
  },
  {
    id: 'u-2',
    name: 'Priya Shah',
    email: 'priya.shah@northgate.example',
    role: 'admin',
  },
  {
    id: 'u-3',
    name: 'Daniel Okonjo',
    email: 'daniel.okonjo@northgate.example',
    role: 'member',
  },
  {
    id: 'u-4',
    name: 'Mei Chen',
    email: 'mei.chen@northgate.example',
    role: 'member',
  },
]

export const syntheticMatters: OwnedMatter[] = [
  { matterId: 'm-1042', title: 'Foxglove Logistics Ltd' },
  { matterId: 'm-1038', title: 'Harrowgate Housing Association' },
  { matterId: 'm-1029', title: 'Meadowbank Foods Ltd' },
]

export const syntheticOwner: MatterPerson = {
  id: 'u-1',
  name: 'Alex Morgan',
  email: 'alex.morgan@northgate.example',
  isOwner: true,
}

export const syntheticShares: MatterShare[] = [
  {
    id: 's-1',
    granteeUserId: 'u-2',
    name: 'Priya Shah',
    email: 'priya.shah@northgate.example',
    accessLevel: 'view',
  },
]

export const syntheticWalls: EthicalWallEntry[] = [
  {
    id: 'w-1',
    blockedUserId: 'u-3',
    blockedUserName: 'Daniel Okonjo',
    blockedUserEmail: 'daniel.okonjo@northgate.example',
    reason: 'Conflict screen: adverse party in Halden Freight matter.',
    createdAt: '2026-12-17T10:15:00Z',
    liftedAt: null,
    liftReason: null,
  },
  {
    id: 'w-2',
    blockedUserId: 'u-4',
    blockedUserName: 'Mei Chen',
    blockedUserEmail: 'mei.chen@northgate.example',
    reason: 'Temporary screen while a secondment was reviewed.',
    createdAt: '2026-12-10T09:00:00Z',
    liftedAt: '2026-12-15T16:30:00Z',
    liftReason: 'Secondment ended and no conflict remained.',
  },
]

export const syntheticConflictResult: ConflictCheckResult = {
  query: 'Foxglove',
  totalMatches: 2,
  checkedAt: '2026-12-20T11:20:00Z',
  matches: [
    {
      matterId: 'm-1042',
      matterName: 'Foxglove Logistics Ltd',
      clientReference: 'FG-1042',
      status: 'active',
      matchedFields: ['matter_name', 'client_reference'],
      matchedSnippet: 'Matter title and client reference matched the search.',
      createdAt: '2026-12-18T10:15:00Z',
    },
    {
      matterId: 'm-0990',
      matterName: 'Halden Freight Services Ltd',
      clientReference: 'HF-090',
      status: 'archived',
      walledOff: true,
      matchedFields: ['known_party', 'description'],
      matchedSnippet:
        'A known party is the same director named in the Foxglove instruction.',
      createdAt: '2026-11-02T14:40:00Z',
    },
  ],
}

export const syntheticParkedItems: ParkedDraftReviewItem[] = [
  {
    draftId: 'draft-1',
    updatedAt: '2026-12-19T16:05:00Z',
    appliableCount: 2,
    edits: [
      {
        key: 'e-1',
        kind: 'text',
        paragraphLabel: 'Clause 4.2 — Indemnity',
        oldText: 'the Supplier shall indemnify the Client',
        newText: 'the Supplier shall indemnify the Client and its officers',
        status: 'unchanged',
      },
      {
        key: 'e-2',
        kind: 'insert',
        paragraphLabel: 'Clause 9 — Notices',
        newText: 'Notices must also be sent to the registered office.',
        status: 'changed',
      },
    ],
  },
  {
    draftId: 'draft-2',
    updatedAt: '2026-12-18T09:30:00Z',
    appliableCount: 1,
    edits: [
      {
        key: 'e-3',
        kind: 'delete',
        paragraphLabel: 'Schedule 2 — Charges',
        oldText: 'Optional hourly rate for additional attendances.',
        status: 'unchanged',
      },
    ],
    otherCount: 1,
  },
]

export const syntheticReviewItem: ReviewItem = {
  id: 'review-1',
  kindLabel: 'Replacement',
  lead: {
    author: 'Priya Shah',
    text: '“1 Example Avenue, Exampleton ZZ0 0ZZ” changed to “2 Example Court, Exampleton ZZ0 0ZZ”',
    reviewerSlot: 2,
  },
}
