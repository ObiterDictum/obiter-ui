import { useState, type FormEvent } from 'react'
import { Plus } from '../../icons'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { Select } from '../../primitives/select'
import { Skeleton } from '../../primitives/skeleton'
import { Table, TBody, TD, TH, THead, TR } from '../../primitives/table'
import { formatDate, roleLabel } from './format'
import { ErrorNotice } from './settings-fields'
import { MODULE_CATALOGUE, MODULE_ORDER } from './settings-modules'
import type {
  MemberModuleEffect,
  MemberModuleOverride,
  ModuleId,
  OrganisationInvite,
  UserRole,
} from './types'

const INVITE_MODULE_EFFECT_OPTIONS = [
  { value: 'inherit', label: 'Inherit' },
  { value: 'allow', label: 'Allow' },
  { value: 'deny', label: 'Deny' },
]

export interface InviteMemberFormProps {
  role?: UserRole
  pending?: boolean
  error?: string | null
  onInvite?: (input: {
    email: string
    role: UserRole
    legalRoleAttested: boolean
    modulePermissions: MemberModuleOverride[]
  }) => void | Promise<void>
}

export function InviteMemberForm({
  role = 'owner',
  pending = false,
  error = null,
  onInvite,
}: InviteMemberFormProps) {
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<UserRole>('member')
  const [legalRoleAttested, setLegalRoleAttested] = useState(false)
  const [moduleEffects, setModuleEffects] = useState<
    Partial<Record<ModuleId, MemberModuleEffect>>
  >({})
  const [showModulePermissions, setShowModulePermissions] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const modulePermissions: MemberModuleOverride[] = MODULE_ORDER.flatMap(
    (moduleId) => {
      const effect = moduleEffects[moduleId]
      return effect === 'allow' || effect === 'deny'
        ? [{ moduleId, effect }]
        : []
    },
  )

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActionError(null)
    setSubmitting(true)
    try {
      await onInvite?.({
        email: email.trim(),
        role: inviteRole,
        legalRoleAttested,
        modulePermissions,
      })
      setEmail('')
      setLegalRoleAttested(false)
      setModuleEffects({})
      setShowModulePermissions(false)
    } catch {
      setActionError('Could not send the invite.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      <form className="ob-settings-form" onSubmit={handleInvite} noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setActionError(null)
          }}
        />
        <Select
          label="Role"
          options={[
            { value: 'member', label: 'Member' },
            { value: 'admin', label: 'Admin' },
            ...(role === 'owner' ? [{ value: 'owner', label: 'Owner' }] : []),
          ]}
          value={inviteRole}
          onValueChange={(next) => {
            if (next === 'owner' || next === 'admin' || next === 'member') {
              setInviteRole(next)
            }
          }}
        />
        <p className="ob-settings-caption">
          Use their address on your organisation's verified email domain. Anyone
          else can request access themselves.
        </p>
        <label className="ob-settings-checkbox">
          <input
            type="checkbox"
            className="ob-settings-check"
            checked={legalRoleAttested}
            onChange={(event) => {
              setLegalRoleAttested(event.target.checked)
              setActionError(null)
            }}
          />
          <span>
            <span className="ob-settings-item">
              Confirm this person works in a legal role here (optional): a legal
              professional, trainee, pupil, paralegal or other legal staff.
            </span>
            <span className="ob-settings-caption">
              Leave unchecked to invite non-legal staff. They can join your
              organisation without Find Case Law access.
            </span>
          </span>
        </label>
        <div className="ob-settings-stack">
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={showModulePermissions}
              aria-controls="invite-module-permissions"
              onClick={() => setShowModulePermissions((open) => !open)}
            >
              {modulePermissions.length > 0
                ? `Module permissions (${modulePermissions.length} customised)`
                : 'Module permissions (optional)'}
            </Button>
          </div>
          {showModulePermissions ? (
            <div
              id="invite-module-permissions"
              className="ob-settings-panel ob-settings-stack"
            >
              <p className="ob-settings-caption">
                Optionally pre-allow or pre-deny specific modules for this
                invite. Untouched modules inherit your organisation's defaults.
              </p>
              <div className="ob-settings-module-list">
                {MODULE_ORDER.map((moduleId) => {
                  const [label] = MODULE_CATALOGUE[moduleId]
                  const currentEffect = moduleEffects[moduleId] ?? 'inherit'
                  return (
                    <div key={moduleId} className="ob-settings-module-row">
                      <span className="ob-settings-item">{label}</span>
                      <Select
                        ariaLabel={`Initial module access for ${label}`}
                        size="compact"
                        className="ob-settings-select"
                        options={INVITE_MODULE_EFFECT_OPTIONS}
                        value={currentEffect}
                        onValueChange={(next) => {
                          if (
                            next !== 'inherit' &&
                            next !== 'allow' &&
                            next !== 'deny'
                          ) {
                            return
                          }
                          setActionError(null)
                          setModuleEffects((previous) => {
                            if (next === 'inherit') {
                              const nextEffects = { ...previous }
                              delete nextEffects[moduleId]
                              return nextEffects
                            }
                            return { ...previous, [moduleId]: next }
                          })
                        }}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          ) : null}
        </div>
        <div>
          <Button
            type="submit"
            loading={pending || submitting}
            disabled={email.trim().length === 0 || pending || submitting}
            iconStart={<Plus size={16} aria-hidden />}
          >
            Send invite
          </Button>
        </div>
      </form>
    </>
  )
}

export interface PendingInvitesProps {
  invites?: readonly OrganisationInvite[]
  active?: boolean
  loading?: boolean
  error?: string | null
  onRevoke?: (inviteId: string) => void | Promise<void>
}

export function PendingInvites({
  invites = [],
  loading = false,
  error = null,
  onRevoke,
}: PendingInvitesProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  async function handleRevoke(inviteId: string) {
    setActionError(null)
    setPendingId(inviteId)
    try {
      await onRevoke?.(inviteId)
    } catch {
      setActionError('Could not revoke the invite.')
    } finally {
      setPendingId(null)
    }
  }

  return (
    <>
      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      {loading ? (
        <Skeleton className="ob-settings-skeleton" />
      ) : invites.length > 0 ? (
        <div className="ob-settings-table-scroll">
          <Table>
            <THead>
              <TR>
                <TH>Email</TH>
                <TH>Role</TH>
                <TH>Sent</TH>
                <TH align="end">
                  <span className="ob-sr">Actions</span>
                </TH>
              </TR>
            </THead>
            <TBody>
              {invites.map((pending) => (
                <TR key={pending.id}>
                  <TD>{pending.email}</TD>
                  <TD>{roleLabel(pending.role)}</TD>
                  <TD className="ob-settings-muted">
                    {formatDate(pending.createdAt)}
                  </TD>
                  <TD className="ob-settings-cell-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      loading={pendingId === pending.id}
                      onClick={() => void handleRevoke(pending.id)}
                    >
                      Revoke
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      ) : (
        <p className="ob-settings-muted">No pending invites.</p>
      )}
    </>
  )
}
