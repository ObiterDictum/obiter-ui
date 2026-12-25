import { Button } from '../../primitives/button'
import { Dialog, DialogContent, DialogTitle } from '../../primitives/dialog'
import { KeyboardHint } from '../../primitives/keyboard-hint'

export interface SearchKeyboardShortcutsProps {
  onClose: () => void
}

const shortcuts = [
  { keys: 'ArrowDown / j', action: 'Select next result' },
  { keys: 'ArrowUp / k', action: 'Select previous result' },
  { keys: 'Enter', action: 'Open selected result or run search' },
  { keys: '?', action: 'Show shortcuts' },
  { keys: 'Escape', action: 'Close shortcuts' },
]

export function SearchKeyboardShortcuts({
  onClose,
}: SearchKeyboardShortcutsProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent size="sm" className="ob-research-shortcuts">
        <div className="ob-research-shortcuts__head">
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Close keyboard shortcuts"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
        <dl className="ob-research-shortcuts__list">
          {shortcuts.map((shortcut) => (
            <div className="ob-research-shortcuts__row" key={shortcut.keys}>
              <dt>
                <KeyboardHint>{shortcut.keys}</KeyboardHint>
              </dt>
              <dd>{shortcut.action}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  )
}
