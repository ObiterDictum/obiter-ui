import { Fragment, useState } from 'react'
import { Badge, type BadgeTone } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { Select } from '../../primitives/select'
import { Skeleton } from '../../primitives/skeleton'
import { Table, TBody, TD, TH, THead, TR } from '../../primitives/table'
import { initialsOf, roleLabel } from './format'
import { DepartedMembersSection } from './settings-departed-members'
import { ErrorNotice, SectionHeading } from './settings-fields'
import { InviteMemberForm, PendingInvites } from './settings-invites'
import { MODULE_CATALOGUE, MODULE_ORDER } from './settings-modules'
import type {
  DepartedMember,
  LicenceStatus,
  MemberModuleEffect,
  MemberModuleOverride,
  ModuleId,
  OrganisationInvite,
  OrganisationMember,
  UserRole,
} from './types'

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
]

const LICENSE_STATUS_BADGES = {
  verified: { label: 'Verified', tone: 'success' },
  pending: { label: 'Pending', tone: 'info' },
  expired: { label: 'Expired', tone: 'warning' },
  revoked: { label: 'Revoked', tone: 'danger' },
  unverified: { label: 'Unverified', tone: 'neutral' },
} satisfies Record<string, { label: string; tone: BadgeTone }>

const MEMBER_MODULE_EFFECT_OPTIONS = [
  { value: 'inherit', label: 'Inherit' },
  { value: 'allow', label: 'Allow' },
  { value: 'deny', label: 'Deny' },
]

function MemberLicenseBadge({
  status,
}: {
  status: LicenceStatus | null | undefined
}) {
  const badge = LICENSE_STATUS_BADGES[status?.status ?? 'unverified']!
  return <Badge tone={badge.tone}>{badge.label}</Badge>
}

function overrideCountOf(member: OrganisationMember): number {
  return (
    member.moduleOverrides?.filter((entry) => entry.effect !== 'inherit')
      .length ?? 0
  )
}

export interface MembersSectionProps {
  members?: readonly OrganisationMember[]
  pendingInvites?: readonly OrganisationInvite[]
  departedMembers?: readonly DepartedMember[]
  role?: UserRole
  selfId?: string
  active?: boolean
  loading?: boolean
  error?: string | null
  invitesLoading?: boolean
  invitesError?: string | null
  departedLoading?: boolean
  departedError?: string | null
  onUpdateRole?: (userId: string, role: 'admin' | 'member') => void
  onUpdateModuleAccess?: (
    userId: string,
    moduleId: ModuleId,
    effect: MemberModuleEffect,
  ) => void
  onRemoveMember?: (member: OrganisationMember) => void
  onInvite?: (input: {
    email: string
    role: UserRole
    legalRoleAttested: boolean
    modulePermissions: MemberModuleOverride[]
  }) => void | Promise<void>
  onRevokeInvite?: (inviteId: string) => void | Promise<void>
  onRestoreArchive?: (archiveId: string) => void | Promise<void>
}

export function MembersSection({
  members = [],
  pendingInvites = [],
  departedMembers = [],
  role = 'member',
  selfId,
  active = true,
  loading = false,
  error = null,
  invitesLoading = false,
  invitesError = null,
  departedLoading = false,
  departedError = null,
  onUpdateRole,
  onUpdateModuleAccess,
  onRemoveMember,
  onInvite,
  onRevokeInvite,
  onRestoreArchive,
}: MembersSectionProps) {
  const isOwner = role === 'owner'
  const canManage = role === 'owner' || role === 'admin'
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null)
  const columnCount = 3 + (canManage ? 1 : 0) + (isOwner ? 1 : 0)

  return (
    <section
      hidden={!active}
      aria-label="Members"
      className="ob-settings-section"
    >
      <div className="ob-settings-block">
        <SectionHeading
          id="settings-members-heading"
          level="h2"
          title="People"
          description={
            canManage
              ? 'Everyone who can sign in to your organisation.'
              : 'Everyone who can sign in to your organisation. Only owners and admins can manage members.'
          }
        />
        {loading ? (
          <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
        ) : error ? (
          <ErrorNotice message={error} />
        ) : members.length > 0 ? (
          <div className="ob-settings-table-scroll">
            <Table className="ob-settings-table--wide">
              <THead>
                <TR>
                  <TH>Member</TH>
                  <TH>Licence</TH>
                  <TH>Role</TH>
                  {canManage ? <TH>Module access</TH> : null}
                  {isOwner ? <TH align="end">Remove</TH> : null}
                </TR>
              </THead>
              <TBody>
                {members.map((member) => {
                  const isExpanded = expandedMemberId === member.id
                  const panelId = `member-modules-${member.id}`
                  const overridesCount = overrideCountOf(member)
                  const overrides = new Map<ModuleId, MemberModuleEffect>(
                    (member.moduleOverrides ?? []).map((entry) => [
                      entry.moduleId,
                      entry.effect,
                    ]),
                  )
                  return (
                    <Fragment key={member.id}>
                      <TR>
                        <TD>
                          <span className="ob-settings-person">
                            <span aria-hidden className="ob-settings-avatar">
                              {initialsOf(member.name)}
                            </span>
                            <span className="ob-settings-person__copy">
                              <span className="ob-settings-cell-main">
                                {member.name}
                              </span>
                              <span className="ob-settings-caption">
                                {member.email}
                              </span>
                            </span>
                          </span>
                        </TD>
                        <TD>
                          <MemberLicenseBadge status={member.licenceStatus} />
                        </TD>
                        <TD>
                          {isOwner &&
                          (member.role === 'admin' ||
                            member.role === 'member') ? (
                            <Select
                              ariaLabel={`Role for ${member.name}`}
                              size="compact"
                              className="ob-settings-select"
                              options={ROLE_OPTIONS}
                              value={member.role}
                              onValueChange={(value) => {
                                if (value === 'admin' || value === 'member') {
                                  onUpdateRole?.(member.id, value)
                                }
                              }}
                            />
                          ) : (
                            roleLabel(member.role)
                          )}
                        </TD>
                        {canManage ? (
                          <TD>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-expanded={isExpanded}
                              aria-controls={panelId}
                              onClick={() =>
                                setExpandedMemberId((current) =>
                                  current === member.id ? null : member.id,
                                )
                              }
                            >
                              {isExpanded
                                ? 'Hide'
                                : overridesCount > 0
                                  ? `Manage (${overridesCount})`
                                  : 'Manage'}
                              <span className="ob-sr">
                                {' '}
                                module access for {member.name}
                              </span>
                            </Button>
                          </TD>
                        ) : null}
                        {isOwner ? (
                          <TD className="ob-settings-cell-end">
                            {member.id === selfId || member.role === 'owner' ? (
                              <span className="ob-settings-subtle">—</span>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onRemoveMember?.(member)}
                              >
                                Remove
                              </Button>
                            )}
                          </TD>
                        ) : null}
                      </TR>
                      {canManage && isExpanded ? (
                        <TR className="ob-settings-expanded-row">
                          <TD colSpan={columnCount}>
                            <div id={panelId} className="ob-settings-stack">
                              <div className="ob-settings-stack ob-settings-stack--tight">
                                <p className="ob-settings-item">
                                  Module access for {member.name}
                                </p>
                                <p className="ob-settings-caption">
                                  Override organisation defaults for individual
                                  modules. Inherit follows your organisation's
                                  module settings.
                                </p>
                              </div>
                              <div className="ob-settings-grid">
                                {MODULE_ORDER.map((moduleId) => {
                                  const [label] = MODULE_CATALOGUE[moduleId]
                                  const currentEffect =
                                    overrides.get(moduleId) ?? 'inherit'
                                  return (
                                    <div
                                      key={moduleId}
                                      className="ob-settings-module-row ob-settings-module-row--card"
                                    >
                                      <span className="ob-settings-item">
                                        {label}
                                      </span>
                                      <Select
                                        ariaLabel={`Module access for ${member.name}: ${label}`}
                                        size="compact"
                                        className="ob-settings-select"
                                        options={MEMBER_MODULE_EFFECT_OPTIONS}
                                        value={currentEffect}
                                        onValueChange={(next) => {
                                          if (
                                            next === 'inherit' ||
                                            next === 'allow' ||
                                            next === 'deny'
                                          ) {
                                            onUpdateModuleAccess?.(
                                              member.id,
                                              moduleId,
                                              next,
                                            )
                                          }
                                        }}
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </TD>
                        </TR>
                      ) : null}
                    </Fragment>
                  )
                })}
              </TBody>
            </Table>
          </div>
        ) : (
          <p className="ob-settings-muted">No members to show.</p>
        )}
      </div>

      {canManage ? (
        <>
          <div className="ob-settings-block ob-settings-divider">
            <SectionHeading
              id="settings-invite-heading"
              level="h2"
              title="Invite a member"
              description="Send an email invitation to join your organisation."
            />
            <InviteMemberForm role={role} onInvite={onInvite} />
          </div>

          <div className="ob-settings-block ob-settings-divider">
            <SectionHeading
              id="settings-invites-heading"
              level="h2"
              title="Pending invites"
              description="Invitations sent but not yet accepted."
            />
            <PendingInvites
              invites={pendingInvites}
              loading={invitesLoading}
              error={invitesError}
              onRevoke={onRevokeInvite}
            />
          </div>

          {role === 'owner' ? (
            <DepartedMembersSection
              members={departedMembers}
              loading={departedLoading}
              error={departedError}
              onRestore={onRestoreArchive}
            />
          ) : null}
        </>
      ) : null}
    </section>
  )
}
