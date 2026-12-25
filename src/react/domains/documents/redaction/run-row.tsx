import { useState } from 'react'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../../../primitives/dialog'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from '../../../primitives/menu'
import { Button } from '../../../primitives/button'
import { StatusDot } from '../../../primitives/status-dot'
import { cn } from '../../../lib/cn'
import { DotsThree, Trash, Warning } from '../../../icons'
import { detectionFailureMessage, formatDate } from './span-copy'
import type { RunSummary } from './types'

export const runStatusCopy = {
  pending: { label: 'Waiting to start', tone: 'neutral' },
  detecting: { label: 'Detecting', tone: 'info' },
  ready_for_review: { label: 'Ready for review', tone: 'warning' },
  reviewing: { label: 'In review', tone: 'info' },
  finalized: { label: 'Finalised', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
} as const satisfies Record<
  RunSummary['status'],
  {
    label: string
    tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger'
  }
>

export interface RunRowProps {
  run: RunSummary
  canManage?: boolean
  onOpenRun: (runId: string) => void
  onDeleteRun?: (runId: string) => Promise<void> | void
  className?: string
}

export function RunRow({
  run,
  canManage = false,
  onOpenRun,
  onDeleteRun,
  className,
}: RunRowProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const status = runStatusCopy[run.status]
  const action =
    run.status === 'finalized'
      ? 'View'
      : run.status === 'failed'
        ? 'Details'
        : 'Continue'

  const confirmDelete = async () => {
    if (!onDeleteRun || deleting) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await onDeleteRun(run.id)
      setConfirmingDelete(false)
    } catch {
      setDeleteError('The redaction run could not be deleted. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <li className={cn('rd-run-row', className)}>
      <div className="rd-run-row__main">
        <p className="rd-run-row__filename" title={run.sourceFilename}>
          {run.sourceFilename}
        </p>
        <p className="rd-run-row__meta">
          {run.matterName ?? 'Not filed in a matter'} ·{' '}
          {formatDate(run.createdAt)}
          {run.documentVersion
            ? ` · version ${String(run.documentVersion)}`
            : ''}
        </p>
        <p className="rd-run-row__status">
          <StatusDot tone={status.tone}>{status.label}</StatusDot>
          <span className="rd-run-row__count">
            {run.reviewedCount} of {run.totalSpans} decided
          </span>
        </p>
        {run.status === 'failed' ? (
          <p className="rd-run-row__error">
            {detectionFailureMessage({
              filename: run.sourceFilename,
              mimeType: run.sourceMimeType,
              reason: run.failureReason,
            })}
          </p>
        ) : null}
      </div>
      <div className="rd-run-row__actions">
        <Button
          size="sm"
          variant={run.status === 'finalized' ? 'ghost' : 'secondary'}
          onClick={() => onOpenRun(run.id)}
        >
          {action}
        </Button>
        {canManage && onDeleteRun ? (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  size="sm"
                  variant="ghost"
                  className="rd-icon-button"
                  aria-label={`More actions for ${run.sourceFilename}`}
                >
                  <DotsThree size={16} aria-hidden="true" />
                </Button>
              }
            />
            <MenuContent>
              <MenuItem onClick={() => setConfirmingDelete(true)}>
                <Trash size={14} aria-hidden="true" />
                Delete run…
              </MenuItem>
            </MenuContent>
          </Menu>
        ) : null}
      </div>
      {canManage && onDeleteRun ? (
        <Dialog
          open={confirmingDelete}
          onOpenChange={(next) => {
            setDeleteError(null)
            setConfirmingDelete(next)
          }}
        >
          <DialogContent size="md">
            <DialogTitle>Delete redaction run</DialogTitle>
            <DialogDescription>
              {run.sourceFilename} and its review state will be removed.
              Removals are soft — the rows persist for the audit.
            </DialogDescription>
            <p className="rd-warning-note">
              <Warning size={16} aria-hidden="true" />
              <span>
                The redacted copy and the schedule already produced from this
                run stay in the audit record.
              </span>
            </p>
            {deleteError ? (
              <p className="rd-dialog-error" role="alert">
                {deleteError}
              </p>
            ) : null}
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setConfirmingDelete(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={deleting}
                onClick={() => void confirmDelete()}
              >
                Delete run
              </Button>
            </DialogFooter>
            <DialogCloseButton />
          </DialogContent>
        </Dialog>
      ) : null}
    </li>
  )
}
