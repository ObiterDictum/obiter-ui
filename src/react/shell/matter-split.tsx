import type { ReactNode } from 'react'
import { SplitPane } from '../primitives/split-pane'
import { cn } from '../lib/cn'

export interface MatterTabsPaneProps {
  strip?: ReactNode
  children: ReactNode
  side?: ReactNode
  sideLabel?: string
  primaryLabel?: string
  split?: number
  defaultSplit?: number
  onSplitChange?: (percent: number) => void
  resetSplit?: number
  dropActive?: boolean
  dropLabel?: string
  onDrop?: () => void
  className?: string
}

export function MatterTabsPane({
  strip,
  children,
  side,
  sideLabel = 'Split view',
  primaryLabel,
  split,
  defaultSplit = 50,
  onSplitChange,
  resetSplit = 50,
  dropActive = false,
  dropLabel = 'Open to the side',
  onDrop,
  className,
}: MatterTabsPaneProps) {
  const hasSide = side != null
  return (
    <div className={cn('ob-shell-matter-pane', className)}>
      {strip}
      <div className="ob-shell-matter-pane__body">
        {hasSide ? (
          <SplitPane
            className="ob-shell-matter-pane__split"
            primary={
              <div className="ob-shell-matter-pane__content">{children}</div>
            }
            secondary={
              <div className="ob-shell-matter-pane__content">{side}</div>
            }
            primaryLabel={primaryLabel}
            secondaryLabel={sideLabel}
            dividerLabel="Resize split view"
            defaultSize={defaultSplit}
            size={split}
            onSizeChange={onSplitChange}
            minSize={30}
            maxSize={72}
            resetSize={resetSplit}
            compact={false}
          />
        ) : (
          <div className="ob-shell-matter-pane__content">{children}</div>
        )}
        {dropActive ? (
          <button
            type="button"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              onDrop?.()
            }}
            className="ob-shell-matter-pane__drop"
          >
            <span className="ob-shell-matter-pane__drop-label">
              {dropLabel}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
