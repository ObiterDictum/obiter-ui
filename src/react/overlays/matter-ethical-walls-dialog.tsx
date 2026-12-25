import { useState, type FormEvent, type ReactNode } from 'react'
import { ShieldCheck } from '../icons'
import { Badge } from '../primitives/badge'
import { Button, type ButtonSize } from '../primitives/button'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { Select } from '../primitives/select'
import type { EthicalWallEntry, OrganisationMember } from './types'
import { errorMessage, formatDateTime as defaultFormatDateTime } from './utils'

export interface MatterEthicalWallsDialogProps {
  matterName: string
  currentUserId: string
  canLift: boolean
  walls: readonly EthicalWallEntry[]
  members: readonly OrganisationMember[]
  loading?: boolean
  loadError?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateWall: (input: {
    blockedUserId: string
    reason: string
  }) => Promise<void> | void
  onLiftWall: (input: {
    wallId: string
    reason: string
  }) => Promise<void> | void
  formatDateTime?: (value: string) => string
}

export interface MatterEthicalWallsControlsProps extends Omit<
  MatterEthicalWallsDialogProps,
  'open' | 'onOpenChange'
> {
  size?: ButtonSize
  triggerLabel?: ReactNode
}

export function MatterEthicalWallsControls({
  size = 'md',
  triggerLabel = 'Ethical walls',
  ...dialogProps
}: MatterEthicalWallsControlsProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="ghost"
        size={size}
        iconStart={<ShieldCheck size={16} aria-hidden="true" />}
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
      </Button>
      <MatterEthicalWallsDialog
        {...dialogProps}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}

export function MatterEthicalWallsDialog({
  matterName,
  currentUserId,
  canLift,
  walls,
  members,
  loading = false,
  loadError,
  open,
  onOpenChange,
  onCreateWall,
  onLiftWall,
  formatDateTime = defaultFormatDateTime,
}: MatterEthicalWallsDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState('')
  const [reason, setReason] = useState('')
  const [liftingId, setLiftingId] = useState<string | null>(null)
  const [liftReason, setLiftReason] = useState('')
  const [errorMessageState, setErrorMessageState] = useState<string | null>(
    null,
  )
  const [submitting, setSubmitting] = useState(false)
  const [liftingPending, setLiftingPending] = useState(false)
  const activeWalls = walls.filter((wall) => !wall.liftedAt)
  const liftedWalls = walls.filter((wall) => wall.liftedAt)
  const activeBlockedIds = new Set(
    activeWalls.map((wall) => wall.blockedUserId),
  )
  const eligibleMembers = members.filter(
    (member) => member.id !== currentUserId && !activeBlockedIds.has(member.id),
  )
  const memberOptions = eligibleMembers.map((member) => ({
    value: member.id,
    label: member.name ? `${member.name} (${member.email})` : member.email,
  }))

  async function handleAddWall(event: FormEvent) {
    event.preventDefault()
    if (!selectedUserId || reason.trim().length === 0 || submitting) return
    setErrorMessageState(null)
    setSubmitting(true)
    try {
      await onCreateWall({
        blockedUserId: selectedUserId,
        reason: reason.trim(),
      })
      setSelectedUserId('')
      setReason('')
    } catch (cause) {
      setErrorMessageState(
        errorMessage(
          cause,
          'Could not erect the ethical wall. Please try again.',
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLiftWall(wallId: string) {
    if (liftReason.trim().length === 0 || liftingPending) return
    setErrorMessageState(null)
    setLiftingPending(true)
    try {
      await onLiftWall({ wallId, reason: liftReason.trim() })
      setLiftingId(null)
      setLiftReason('')
    } catch (cause) {
      setErrorMessageState(
        errorMessage(
          cause,
          'Could not lift the ethical wall. Please try again.',
        ),
      )
    } finally {
      setLiftingPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <div className="ob-dialog-head">
          <div>
            <DialogTitle>Ethical walls</DialogTitle>
            <DialogDescription>
              Information barriers on {matterName}. Blocked members are denied
              access across matters, documents, search, and agent runs,
              superseding organisation roles and prior shares.
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </div>

        <div className="ob-overlay-stack">
          {errorMessageState ? (
            <p role="alert" className="ob-overlay-error">
              {errorMessageState}
            </p>
          ) : null}

          <form
            onSubmit={(event) => void handleAddWall(event)}
            className="ob-overlay-card"
          >
            <p className="ob-overlay-card__title">Add information barrier</p>
            <Select
              ariaLabel="Member to wall off"
              placeholder={
                memberOptions.length === 0
                  ? 'No eligible members available'
                  : 'Select an organisation member'
              }
              options={memberOptions}
              value={selectedUserId}
              onValueChange={(value) => setSelectedUserId(value ?? '')}
              disabled={memberOptions.length === 0 || submitting}
            />
            <textarea
              aria-label="Reason for ethical wall"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Record the conflict or regulatory reason (required for audit trail)"
              rows={2}
              maxLength={500}
              className="ob-overlay-textarea"
            />
            <div className="ob-overlay-actions">
              <Button
                type="submit"
                size="sm"
                loading={submitting}
                disabled={!selectedUserId || reason.trim().length === 0}
              >
                Erect ethical wall
              </Button>
            </div>
          </form>

          <div className="ob-overlay-section">
            <div className="ob-overlay-section__head">
              <h3 className="ob-overlay-section__title">Active barriers</h3>
              <span className="ob-overlay-hint">
                {activeWalls.length} active
              </span>
            </div>
            {loading ? (
              <p className="ob-overlay-hint">Loading ethical walls…</p>
            ) : loadError ? (
              <p role="alert" className="ob-overlay-error">
                {loadError}
              </p>
            ) : activeWalls.length === 0 ? (
              <p className="ob-overlay-hint">
                No active ethical walls on this matter.
              </p>
            ) : (
              <ul className="ob-overlay-list">
                {activeWalls.map((wall) => (
                  <ActiveWallRow
                    key={wall.id}
                    wall={wall}
                    canLift={canLift}
                    isLifting={liftingId === wall.id}
                    liftReason={liftReason}
                    pending={liftingPending}
                    formatDateTime={formatDateTime}
                    onStartLift={() => {
                      setLiftingId(wall.id)
                      setLiftReason('')
                    }}
                    onCancelLift={() => {
                      setLiftingId(null)
                      setLiftReason('')
                    }}
                    onLiftReasonChange={setLiftReason}
                    onConfirmLift={() => void handleLiftWall(wall.id)}
                  />
                ))}
              </ul>
            )}
          </div>

          {liftedWalls.length > 0 ? (
            <div className="ob-overlay-section ob-overlay-section--bordered">
              <h3 className="ob-overlay-section__title">
                Previously lifted ({liftedWalls.length})
              </h3>
              <ul className="ob-overlay-list">
                {liftedWalls.map((wall) => (
                  <li key={wall.id} className="ob-overlay-row">
                    <span className="ob-overlay-row__strong">
                      {wall.blockedUserName ??
                        wall.blockedUserEmail ??
                        wall.blockedUserId}
                    </span>{' '}
                    — lifted{' '}
                    {wall.liftedAt ? formatDateTime(wall.liftedAt) : ''}
                    {wall.liftReason ? ` (${wall.liftReason})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ActiveWallRow({
  wall,
  canLift,
  isLifting,
  liftReason,
  pending,
  formatDateTime,
  onStartLift,
  onCancelLift,
  onLiftReasonChange,
  onConfirmLift,
}: {
  wall: EthicalWallEntry
  canLift: boolean
  isLifting: boolean
  liftReason: string
  pending: boolean
  formatDateTime: (value: string) => string
  onStartLift: () => void
  onCancelLift: () => void
  onLiftReasonChange: (value: string) => void
  onConfirmLift: () => void
}) {
  return (
    <li className="ob-overlay-card">
      <div className="ob-overlay-card__head">
        <div className="ob-overlay-card__body">
          <div className="ob-overlay-row__title">
            <span className="ob-overlay-row__strong">
              {wall.blockedUserName ??
                wall.blockedUserEmail ??
                wall.blockedUserId}
            </span>
            <Badge tone="danger">Blocked</Badge>
          </div>
          {wall.blockedUserEmail && wall.blockedUserName ? (
            <p className="ob-overlay-hint">{wall.blockedUserEmail}</p>
          ) : null}
          <p className="ob-overlay-row__text">{wall.reason}</p>
          <p className="ob-overlay-hint">
            Erected {formatDateTime(wall.createdAt)}
          </p>
        </div>
        {canLift && !isLifting ? (
          <Button variant="secondary" size="sm" onClick={onStartLift}>
            Lift wall
          </Button>
        ) : null}
      </div>
      {isLifting ? (
        <div className="ob-overlay-lift">
          <input
            type="text"
            aria-label="Reason for lifting ethical wall"
            value={liftReason}
            onChange={(event) => onLiftReasonChange(event.target.value)}
            placeholder="Reason for lifting this barrier (required)"
            maxLength={500}
            className="ob-overlay-input"
          />
          <div className="ob-overlay-actions">
            <Button variant="ghost" size="sm" onClick={onCancelLift}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={pending}
              disabled={liftReason.trim().length === 0}
              onClick={onConfirmLift}
            >
              Confirm lift
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  )
}
