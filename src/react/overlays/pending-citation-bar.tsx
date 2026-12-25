import { Button } from '../primitives/button'

export interface PendingCitationBarProps {
  citation: string
  canInsert: boolean
  label?: string
  onInsert: () => void
  onCancel: () => void
}

export function PendingCitationBar({
  citation,
  canInsert,
  label = 'Pending citation',
  onInsert,
  onCancel,
}: PendingCitationBarProps) {
  return (
    <form
      aria-label={label}
      className="ob-pending-citation"
      onSubmit={(event) => {
        event.preventDefault()
        if (canInsert) onInsert()
      }}
    >
      <span>Place the cursor where the citation goes</span>
      <span className="ob-pending-citation__citation">{citation}</span>
      <span className="ob-pending-citation__actions">
        <Button
          type="submit"
          size="sm"
          disabled={!canInsert}
          title={
            canInsert ? undefined : 'Click in the document to place the cursor.'
          }
        >
          Insert
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </span>
    </form>
  )
}
