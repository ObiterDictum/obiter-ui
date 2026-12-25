import { ArrowClockwise, ArrowCounterClockwise } from '../icons'
import { IconButton } from './icon-button'
import { cn } from '../lib/cn'
import type { ButtonSize, ButtonVariant } from './button'

export interface UndoRedoControlsProps {
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  undoLabel?: string
  redoLabel?: string
  undoShortcut?: string
  redoShortcut?: string
  variant?: ButtonVariant
  size?: ButtonSize
  busy?: boolean
  className?: string
}

export function UndoRedoControls({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  undoLabel = 'Undo',
  redoLabel = 'Redo',
  undoShortcut,
  redoShortcut,
  variant = 'ghost',
  size = 'sm',
  busy = false,
  className,
}: UndoRedoControlsProps) {
  return (
    <div
      role="group"
      aria-label="History"
      className={cn('ob-undo-redo', className)}
    >
      <IconButton
        label={undoLabel}
        tooltipSide="bottom"
        shortcut={undoShortcut}
        icon={<ArrowCounterClockwise size={16} aria-hidden="true" />}
        variant={variant}
        size={size}
        disabled={!canUndo || busy}
        loading={busy}
        onClick={onUndo}
      />
      <IconButton
        label={redoLabel}
        tooltipSide="bottom"
        shortcut={redoShortcut}
        icon={<ArrowClockwise size={16} aria-hidden="true" />}
        variant={variant}
        size={size}
        disabled={!canRedo || busy}
        onClick={onRedo}
      />
    </div>
  )
}
