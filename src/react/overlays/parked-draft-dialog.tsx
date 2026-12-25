import { useState } from 'react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '../primitives/dialog'
import { errorMessage, formatStamp as defaultFormatStamp } from './utils'

export interface ParkedDraftEdit {
  key: string
  kind: 'insert' | 'delete' | 'text'
  paragraphLabel?: string | null
  oldText?: string | null
  newText?: string | null
  status?: 'unchanged' | 'changed'
}

export interface ParkedDraftReviewItem {
  draftId: string
  updatedAt: string
  edits?: readonly ParkedDraftEdit[]
  otherCount?: number
  appliableCount?: number
  loading?: boolean
  error?: boolean
}

export interface ParkedDraftsDialogProps {
  items: readonly ParkedDraftReviewItem[]
  triggerLabel?: string
  onCopyAll?: (draftId: string) => Promise<void> | void
  onApply?: (
    draftId: string,
  ) => Promise<{ applied: number } | void> | { applied: number } | void
  formatStamp?: (value: string) => string
}

export function ParkedDraftsDialog({
  items,
  triggerLabel = 'Review unsaved changes',
  onCopyAll,
  onApply,
  formatStamp = defaultFormatStamp,
}: ParkedDraftsDialogProps) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="secondary" size="sm">
            {triggerLabel}
          </Button>
        }
      />
      <DialogContent size="md">
        <DialogCloseButton />
        <DialogTitle>Unsaved changes from an earlier version</DialogTitle>
        <DialogDescription>
          These edits were recorded against an earlier version of this document.
          Nothing is applied until you choose it. Edits whose paragraph changed
          since are marked “Changed by someone else”.
        </DialogDescription>
        <div className="ob-parked-drafts">
          {items.map((item) => (
            <ParkedDraftReview
              key={item.draftId}
              item={item}
              onCopyAll={onCopyAll}
              onApply={onApply}
              formatStamp={formatStamp}
            />
          ))}
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary">Close</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ParkedDraftReview({
  item,
  onCopyAll,
  onApply,
  formatStamp,
}: {
  item: ParkedDraftReviewItem
  onCopyAll?: (draftId: string) => Promise<void> | void
  onApply?: ParkedDraftsDialogProps['onApply']
  formatStamp: (value: string) => string
}) {
  const [notice, setNotice] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [applying, setApplying] = useState(false)
  const edits = item.edits ?? []
  const appliable = item.appliableCount ?? edits.length

  async function copyAll() {
    if (!onCopyAll) return
    try {
      await onCopyAll(item.draftId)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  async function apply() {
    if (!onApply || applying) return
    setApplying(true)
    try {
      const result = await onApply(item.draftId)
      setNotice(
        result && typeof result === 'object'
          ? result.applied > 0
            ? `${result.applied} change(s) restored as drafts. Save the document to keep them.`
            : 'No parked edits could be applied safely.'
          : 'Parked edits applied to the current version.',
      )
    } catch (cause) {
      setNotice(errorMessage(cause, 'The parked edits could not be applied.'))
    } finally {
      setApplying(false)
    }
  }

  return (
    <section className="ob-parked-draft">
      <header className="ob-parked-draft__head">
        <h3 className="ob-parked-draft__title">
          Draft from {formatStamp(item.updatedAt)}
        </h3>
        <div className="ob-parked-draft__actions">
          <Button
            variant="secondary"
            size="sm"
            disabled={!onCopyAll}
            onClick={() => void copyAll()}
          >
            {copied ? 'Copied' : 'Copy all to clipboard'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!onApply || appliable === 0}
            loading={applying}
            onClick={() => void apply()}
          >
            Apply to current version
          </Button>
        </div>
      </header>
      {item.loading ? (
        <p className="ob-overlay-hint">Loading parked changes…</p>
      ) : item.error ? (
        <p className="ob-overlay-hint">
          The earlier version could not be loaded, so these edits cannot be
          reviewed safely. They can still be discarded from the banner.
        </p>
      ) : edits.length === 0 && (item.otherCount ?? 0) === 0 ? (
        <p className="ob-overlay-hint">This draft holds no editable text.</p>
      ) : (
        <ul className="ob-parked-draft__list">
          {edits.map((edit) => (
            <li key={edit.key} className="ob-parked-draft__edit">
              <p className="ob-parked-draft__edit-title">
                {edit.kind === 'insert'
                  ? `New paragraph after “${edit.paragraphLabel || 'untitled'}”`
                  : edit.kind === 'delete'
                    ? `Delete “${edit.paragraphLabel || 'untitled'}”`
                    : `Edit in “${edit.paragraphLabel || 'untitled'}”`}
                {edit.status === 'changed' ? (
                  <span className="ob-parked-draft__changed">
                    Changed by someone else
                  </span>
                ) : null}
              </p>
              {edit.kind === 'text' ? (
                <p className="ob-parked-draft__diff">
                  <span className="ob-parked-draft__old">{edit.oldText}</span>
                  {' → '}
                  {edit.newText}
                </p>
              ) : edit.kind === 'delete' ? (
                <p className="ob-parked-draft__diff">{edit.oldText}</p>
              ) : (
                <p className="ob-parked-draft__diff is-pre">{edit.newText}</p>
              )}
            </li>
          ))}
          {(item.otherCount ?? 0) > 0 ? (
            <li className="ob-overlay-hint">
              {item.otherCount} other parked change(s) (formatting or structure)
              are not shown here but are included in Copy all.
            </li>
          ) : null}
        </ul>
      )}
      {notice ? (
        <p className="ob-overlay-status" role="status">
          {notice}
        </p>
      ) : null}
    </section>
  )
}
