import { useState, type ReactNode } from 'react'
import { Users } from '../icons'
import { Button, type ButtonSize } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { PersonName } from '../primitives/person-name'
import { Select } from '../primitives/select'
import type {
  MatterAccessLevel,
  MatterPerson,
  MatterShare,
  OrganisationMember,
} from './types'
import { errorMessage, initialsOf } from './utils'

const ACCESS_OPTIONS = [
  { value: 'view', label: 'Can view' },
  { value: 'edit', label: 'Can edit' },
]

export interface MatterShareDialogProps {
  matterName: string
  owner: MatterPerson
  ownerIsYou?: boolean
  shares: readonly MatterShare[]
  addable: readonly OrganisationMember[]
  loading?: boolean
  loadError?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onGrant: (input: {
    granteeUserId: string
    accessLevel: MatterAccessLevel
  }) => Promise<void> | void
  onUpdateShare: (input: {
    shareId: string
    accessLevel: MatterAccessLevel
  }) => Promise<void> | void
  onRevokeShare: (shareId: string) => Promise<void> | void
}

export interface MatterShareControlsProps extends Omit<
  MatterShareDialogProps,
  'open' | 'onOpenChange'
> {
  size?: ButtonSize
  triggerLabel?: ReactNode
}

export function MatterShareControls({
  size = 'md',
  triggerLabel = 'Share',
  owner,
  shares,
  ...dialogProps
}: MatterShareControlsProps) {
  const [open, setOpen] = useState(false)
  const people: MatterPerson[] = [
    owner,
    ...shares.map((share) => ({
      id: share.granteeUserId,
      name: share.name,
      email: share.email,
      isOwner: false,
    })),
  ]
  const visibleText =
    people
      .slice(0, STACK_LIMIT)
      .map((person) => (person.name ? initialsOf(person.name) : '?'))
      .join('') +
    (people.length > STACK_LIMIT ? `+${people.length - STACK_LIMIT}` : '')
  return (
    <div className="ob-share-controls">
      <Button
        variant="ghost"
        size={size}
        iconStart={<Users size={16} aria-hidden="true" />}
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
      </Button>
      {people.length > 0 ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Show who is on ${dialogProps.matterName}: ${visibleText}`}
          className="ob-share-controls__stack"
        >
          <MatterPeopleStack people={people} />
        </button>
      ) : null}
      <MatterShareDialog
        {...dialogProps}
        owner={owner}
        shares={shares}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}

const STACK_LIMIT = 3

function MatterPeopleStack({ people }: { people: readonly MatterPerson[] }) {
  const shown = people.slice(0, STACK_LIMIT)
  const extra = people.length - shown.length
  return (
    <span className="ob-share-stack" aria-hidden="true">
      {shown.map((person, index) => (
        <span
          key={person.id}
          title={person.name ?? 'Someone outside your member list'}
          className={`ob-share-stack__avatar ${index > 0 ? 'is-overlap' : ''} ${person.isOwner ? 'is-owner' : ''}`}
        >
          {person.name ? initialsOf(person.name) : '?'}
        </span>
      ))}
      {extra > 0 ? (
        <span className="ob-share-stack__avatar is-overlap">+{extra}</span>
      ) : null}
    </span>
  )
}

export function MatterShareDialog({
  matterName,
  owner,
  ownerIsYou = false,
  shares,
  addable,
  loading = false,
  loadError,
  open,
  onOpenChange,
  onGrant,
  onUpdateShare,
  onRevokeShare,
}: MatterShareDialogProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const [pendingShareId, setPendingShareId] = useState<string | null>(null)
  const access = shares.length + 1

  async function runAction(
    action: () => Promise<void> | void,
    fallback: string,
  ) {
    setActionError(null)
    try {
      await action()
    } catch (cause) {
      setActionError(errorMessage(cause, fallback))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setActionError(null)
        onOpenChange(next)
      }}
    >
      <DialogContent size="md">
        <div className="ob-dialog-head">
          <div className="ob-overlay-stack">
            <DialogTitle>Share this matter</DialogTitle>
            <DialogDescription>
              Only the people listed here can open {matterName}. Members of your
              organisation only; they see every document and version.
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </div>

        <div className="ob-overlay-stack">
          <p className="ob-overlay-hint">
            {loading
              ? 'Reading access…'
              : `Access: ${access} named ${access === 1 ? 'person' : 'people'}`}
          </p>
          {loadError ? (
            <p role="alert" className="ob-overlay-error">
              {loadError}
            </p>
          ) : null}
          {actionError ? (
            <p role="alert" className="ob-overlay-error">
              {actionError}
            </p>
          ) : null}
          {loading ? null : (
            <ul className="ob-overlay-list ob-share-list">
              <li className="ob-share-row">
                <span
                  className="ob-share-row__avatar is-owner"
                  aria-hidden="true"
                >
                  {initialsOf(owner.name ?? 'You')}
                </span>
                <span className="ob-share-row__identity">
                  <span className="ob-share-row__name">
                    <PersonName
                      person={{ name: owner.name ?? 'The matter owner' }}
                    />
                    {ownerIsYou ? (
                      <span className="ob-overlay-hint"> (you)</span>
                    ) : null}
                  </span>
                  {owner.email ? (
                    <span className="ob-share-row__email">{owner.email}</span>
                  ) : null}
                </span>
                <span className="ob-overlay-hint">Owner</span>
              </li>
              {shares.map((share) => (
                <ShareRow
                  key={share.id}
                  share={share}
                  pending={pendingShareId === share.id}
                  onUpdate={async (accessLevel) => {
                    setPendingShareId(share.id)
                    await runAction(
                      () => onUpdateShare({ shareId: share.id, accessLevel }),
                      'Could not change access.',
                    )
                    setPendingShareId(null)
                  }}
                  onRevoke={async () => {
                    setPendingShareId(share.id)
                    await runAction(
                      () => onRevokeShare(share.id),
                      'Could not remove access.',
                    )
                    setPendingShareId(null)
                  }}
                />
              ))}
            </ul>
          )}

          {loading || loadError ? null : addable.length > 0 ? (
            <AddPersonForm
              members={addable}
              onAdd={async (granteeUserId, accessLevel) => {
                await runAction(
                  () => onGrant({ granteeUserId, accessLevel }),
                  'Could not grant access.',
                )
              }}
            />
          ) : (
            <p className="ob-overlay-hint">Everyone already has access.</p>
          )}
        </div>

        <div className="ob-overlay-actions">
          <DialogClose render={<Button variant="primary">Done</Button>} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ShareRow({
  share,
  pending,
  onUpdate,
  onRevoke,
}: {
  share: MatterShare
  pending: boolean
  onUpdate: (accessLevel: MatterAccessLevel) => Promise<void> | void
  onRevoke: () => Promise<void> | void
}) {
  return (
    <li className="ob-share-row">
      <span className="ob-share-row__avatar" aria-hidden="true">
        {share.name ? initialsOf(share.name) : '?'}
      </span>
      <span className="ob-share-row__identity">
        <span className="ob-share-row__name">
          {share.name ?? 'A person outside your member list'}
        </span>
        {share.email ? (
          <span className="ob-share-row__email">{share.email}</span>
        ) : null}
      </span>
      <Select
        className="ob-share-row__access"
        ariaLabel={`Access for ${share.name ?? 'this person'}`}
        options={ACCESS_OPTIONS}
        value={share.accessLevel}
        disabled={pending}
        onValueChange={(next) => {
          if (next !== 'view' && next !== 'edit') return
          if (next === share.accessLevel) return
          void onUpdate(next)
        }}
      />
      <Button
        variant="ghost"
        size="sm"
        loading={pending}
        onClick={() => void onRevoke()}
      >
        Remove
      </Button>
    </li>
  )
}

function AddPersonForm({
  members,
  onAdd,
}: {
  members: readonly OrganisationMember[]
  onAdd: (
    granteeUserId: string,
    accessLevel: MatterAccessLevel,
  ) => Promise<void> | void
}) {
  const [grantee, setGrantee] = useState<string | null>(null)
  const [level, setLevel] = useState<MatterAccessLevel>('view')
  const [pending, setPending] = useState(false)

  return (
    <div className="ob-share-add">
      <div className="ob-share-add__person">
        <Select
          label="Add a colleague"
          placeholder="Choose a person"
          options={members.map((member) => ({
            value: member.id,
            label: `${member.name} · ${member.email}`,
          }))}
          value={grantee ?? undefined}
          onValueChange={setGrantee}
        />
      </div>
      <Select
        className="ob-share-add__access"
        label="Access"
        options={ACCESS_OPTIONS}
        value={level}
        onValueChange={(next) => {
          if (next === 'view' || next === 'edit') setLevel(next)
        }}
      />
      <Button
        variant="secondary"
        disabled={grantee === null || pending}
        loading={pending}
        onClick={async () => {
          if (!grantee) return
          setPending(true)
          await onAdd(grantee, level)
          setPending(false)
          setGrantee(null)
        }}
      >
        Add
      </Button>
    </div>
  )
}
