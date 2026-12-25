import {
  Button,
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  Notice,
} from '@obiter/ui'
import { Warning } from '@obiter/ui/icons'
import { counts, demoFileName, type Decision } from './demo-data'

export function ExportDialog({
  open,
  onOpenChange,
  decisions,
  unchanged,
  checked,
  onCheckedChange,
  onConfirm,
  exporting,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  decisions: Record<string, Decision>
  unchanged: boolean
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onConfirm: () => void
  exporting: boolean
}) {
  const totals = counts(decisions)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogTitle>Export redacted copy</DialogTitle>
        <DialogDescription>
          {unchanged
            ? 'No sensitive details were detected. A copy will be exported with the document unchanged.'
            : `This creates a copy of ${demoFileName} with redacted items removed. The original stays unchanged.`}
        </DialogDescription>
        <div className="catalogue-stack">
          {!unchanged ? (
            <dl className="catalogue-export-summary">
              <div>
                <dt>Redacted</dt>
                <dd>{totals.redacted}</dd>
              </div>
              <div>
                <dt>Kept visible</dt>
                <dd>{totals.kept}</dd>
              </div>
              <div>
                <dt>Still to review</dt>
                <dd>{totals.pending}</dd>
              </div>
            </dl>
          ) : null}
          <Notice
            tone="warning"
            title="Check every page before exporting"
            icon={<Warning size={16} aria-hidden="true" />}
          >
            <p>
              Detection finds candidates, not every sensitive item. Read the
              whole document and confirm what will leave this machine.
            </p>
          </Notice>
          <label className="catalogue-check">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => onCheckedChange(event.target.checked)}
            />
            <span>I have checked every page for sensitive material</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!checked || totals.pending > 0}
            loading={exporting}
            onClick={onConfirm}
          >
            {unchanged ? 'Export copy' : 'Export redacted copy'}
          </Button>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
