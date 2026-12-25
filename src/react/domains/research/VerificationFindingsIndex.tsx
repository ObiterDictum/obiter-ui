import { useState } from 'react'
import { Button } from '../../primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../primitives/dialog'
import { formatRunTime } from './format'
import {
  dedupeFindings,
  verificationStoredVersionNote,
} from './verification-copy'
import { VerifyDismissDialog } from './VerifyDismissDialog'
import { VerifyFinding } from './VerifyFinding'
import type { VerificationFindingView, VerificationRun } from './types'

export interface VerificationFindingsIndexProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  run: VerificationRun | null
  findings: readonly VerificationFindingView[]
  checkedVersionNumber?: number
  dirty?: boolean
  stale?: boolean
  mappable?: boolean
  currentUserId?: string
  findingsError?: string | null
  findingsPending?: boolean
  hasNextPage?: boolean
  loadingMore?: boolean
  totalFindings?: number
  onOpenFinding?: (findingId: string) => void
  onDismissFinding?: (
    finding: VerificationFindingView,
    reason: string | null,
  ) => void | Promise<void>
  onUndismissFinding?: (findingId: string) => void
  onLoadMore?: () => void
  onRetryFindings?: () => void
}

export function VerificationFindingsIndex({
  open,
  onOpenChange,
  run,
  findings,
  checkedVersionNumber,
  dirty = false,
  stale = false,
  mappable = true,
  currentUserId,
  findingsError = null,
  findingsPending = false,
  hasNextPage = false,
  loadingMore = false,
  totalFindings,
  onOpenFinding,
  onDismissFinding,
  onUndismissFinding,
  onLoadMore,
  onRetryFindings,
}: VerificationFindingsIndexProps) {
  const [dismissing, setDismissing] = useState<VerificationFindingView | null>(
    null,
  )
  if (!run) return null
  const uniqueFindings = dedupeFindings(findings)
  const checkedTime = formatRunTime(run.completedAt ?? run.createdAt)
  const total = totalFindings ?? run.summary.findingCount
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent size="lg" className="ob-research-findings-index">
          <div className="ob-research-findings-index__head">
            <DialogTitle>All findings</DialogTitle>
            <DialogDescription>
              {verificationStoredVersionNote(checkedVersionNumber, {
                unsaved: dirty,
                stale,
              })}{' '}
              {mappable
                ? 'Checks cover the main document, footnotes and endnotes. Headers, footers and comments are not checked.'
                : 'Checks cover the readable text extracted from the stored file.'}
            </DialogDescription>
          </div>

          {findingsError ? (
            <div role="alert" className="ob-research-findings-index__error">
              <span>Could not load every finding: {findingsError}</span>
              <Button
                size="sm"
                variant="secondary"
                loading={loadingMore}
                onClick={onRetryFindings}
              >
                Retry
              </Button>
            </div>
          ) : null}

          {findingsPending && uniqueFindings.length === 0 ? (
            <p className="ob-research-findings-index__note">
              Loading findings…
            </p>
          ) : uniqueFindings.length === 0 ? (
            <p className="ob-research-findings-index__note">
              This run finished and found nothing to list. That is not a
              statement of legal correctness.
            </p>
          ) : (
            <div className="ob-research-findings-index__list">
              {uniqueFindings.map((finding) => (
                <VerifyFinding
                  key={finding.id}
                  finding={finding}
                  currentUserId={currentUserId}
                  checkedLabel={`Checked ${checkedTime}`}
                  onDismiss={() => setDismissing(finding)}
                  onUndismiss={
                    onUndismissFinding
                      ? () => onUndismissFinding(finding.id)
                      : undefined
                  }
                  onOpen={
                    onOpenFinding
                      ? () => {
                          onOpenFinding(finding.id)
                          onOpenChange(false)
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          )}

          {hasNextPage && !findingsError ? (
            <div className="ob-research-findings-index__more">
              <Button
                size="sm"
                variant="ghost"
                loading={loadingMore}
                onClick={onLoadMore}
              >
                Load more findings
              </Button>
              <span>
                Showing the first {findings.length} of {total} findings.
              </span>
            </div>
          ) : null}

          <div className="ob-research-findings-index__footer">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {dismissing ? (
        <VerifyDismissDialog
          finding={dismissing}
          documentLabel={
            checkedVersionNumber !== undefined
              ? `Checked version ${String(checkedVersionNumber)}`
              : 'Checked stored version'
          }
          open
          onOpenChange={(next) => {
            if (!next) setDismissing(null)
          }}
          onDismiss={async (reason) => {
            await onDismissFinding?.(dismissing, reason)
            setDismissing(null)
          }}
        />
      ) : null}
    </>
  )
}
