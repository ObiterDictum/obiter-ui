export interface OrganisationMember {
  id: string
  name: string
  email: string
  role?: 'owner' | 'admin' | 'member'
}

export interface OwnedMatter {
  matterId: string
  title: string
}

export interface MatterTransferRecord {
  id: string
  name: string
  organisationId?: string
  createdBy?: string
}

export type MatterAccessLevel = 'view' | 'edit'

export interface MatterPerson {
  id: string
  name: string | null
  email?: string | null
  isOwner?: boolean
}

export interface MatterShare {
  id: string
  granteeUserId: string
  name: string | null
  email?: string | null
  accessLevel: MatterAccessLevel
}

export interface EthicalWallEntry {
  id: string
  blockedUserId: string
  blockedUserName?: string | null
  blockedUserEmail?: string | null
  reason: string
  createdAt: string
  liftedAt?: string | null
  liftReason?: string | null
}
