import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { cn } from '../lib/cn'
import { useMediaQuery } from '../lib/use-media-query'

export interface SplitPaneProps {
  primary: ReactNode
  secondary: ReactNode
  primaryLabel?: string
  secondaryLabel?: string
  dividerLabel?: string
  orientation?: 'horizontal' | 'vertical'
  defaultSize?: number
  size?: number
  onSizeChange?: (size: number) => void
  minSize?: number
  maxSize?: number
  resetSize?: number
  compact?: boolean
  compactBreakpoint?: number | null
  className?: string
  primaryClassName?: string
  secondaryClassName?: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function rounded(value: number) {
  return Math.round(value * 10) / 10
}

export function SplitPane({
  primary,
  secondary,
  primaryLabel,
  secondaryLabel,
  dividerLabel = 'Resize split view',
  orientation = 'horizontal',
  defaultSize = 50,
  size,
  onSizeChange,
  minSize = 25,
  maxSize = 75,
  resetSize = 50,
  compact,
  compactBreakpoint = 860,
  className,
  primaryClassName,
  secondaryClassName,
}: SplitPaneProps) {
  const id = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef<number | null>(null)
  const [draggingState, setDraggingState] = useState(false)
  const matchesCompact = useMediaQuery(
    compactBreakpoint === null ? '' : `(max-width: ${compactBreakpoint}px)`,
  )
  const stacked = compact ?? (compact === undefined && matchesCompact)
  const min = Math.min(minSize, maxSize - 1)
  const max = Math.max(maxSize, min + 1)
  const [internalSize, setInternalSize] = useState(() =>
    clamp(defaultSize, min, max),
  )
  const value = clamp(size ?? internalSize, min, max)
  const sideBySide = !stacked && orientation === 'horizontal'
  const reset = clamp(resetSize, min, max)

  const update = (next: number) => {
    const clamped = clamp(rounded(next), min, max)
    if (size === undefined) setInternalSize(clamped)
    onSizeChange?.(clamped)
  }

  const resizeFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current
    if (!container) return
    if (dragging.current !== event.pointerId) return
    const rect = container.getBoundingClientRect()
    if (sideBySide) {
      if (rect.width === 0) return
      update(((event.clientX - rect.left) / rect.width) * 100)
    } else {
      if (rect.height === 0) return
      update(((event.clientY - rect.top) / rect.height) * 100)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2
    const lowerKey = sideBySide ? 'ArrowLeft' : 'ArrowUp'
    const upperKey = sideBySide ? 'ArrowRight' : 'ArrowDown'
    let next: number | null = null
    if (event.key === lowerKey) next = value - step
    else if (event.key === upperKey) next = value + step
    else if (event.key === 'Home') next = min
    else if (event.key === 'End') next = max
    else if (event.key === 'PageUp') next = value + 10
    else if (event.key === 'PageDown') next = value - 10
    if (next === null) return
    event.preventDefault()
    update(next)
  }

  const gridStyle: CSSProperties = sideBySide
    ? { gridTemplateColumns: `${value}fr 6px ${100 - value}fr` }
    : { gridTemplateRows: `${value}fr 6px ${100 - value}fr` }

  return (
    <div
      ref={containerRef}
      className={cn(
        'ob-split',
        sideBySide ? 'ob-split--horizontal' : 'ob-split--vertical',
        draggingState && 'is-dragging',
        className,
      )}
      style={gridStyle}
      data-layout={sideBySide ? 'horizontal' : 'vertical'}
    >
      <div
        id={`${id}-primary`}
        className={cn('ob-split__pane', primaryClassName)}
        role={primaryLabel ? 'region' : undefined}
        aria-label={primaryLabel}
      >
        {primary}
      </div>
      <div
        role="separator"
        aria-orientation={sideBySide ? 'vertical' : 'horizontal'}
        aria-label={dividerLabel}
        aria-valuenow={Math.round(value)}
        aria-valuemin={Math.round(min)}
        aria-valuemax={Math.round(max)}
        aria-valuetext={`${Math.round(value)}%`}
        aria-controls={`${id}-primary`}
        tabIndex={0}
        className="ob-split__divider"
        onPointerDown={(event) => {
          event.preventDefault()
          event.currentTarget.focus()
          dragging.current = event.pointerId
          setDraggingState(true)
          if (typeof event.currentTarget.setPointerCapture === 'function') {
            event.currentTarget.setPointerCapture(event.pointerId)
          }
        }}
        onPointerMove={resizeFromPointer}
        onPointerUp={(event) => {
          if (dragging.current !== event.pointerId) return
          dragging.current = null
          setDraggingState(false)
          if (typeof event.currentTarget.releasePointerCapture === 'function') {
            event.currentTarget.releasePointerCapture(event.pointerId)
          }
        }}
        onPointerCancel={() => {
          dragging.current = null
          setDraggingState(false)
        }}
        onDoubleClick={() => update(reset)}
        onKeyDown={onKeyDown}
      >
        <span aria-hidden="true" className="ob-split__grip" />
      </div>
      <div
        id={`${id}-secondary`}
        className={cn('ob-split__pane', secondaryClassName)}
        role={secondaryLabel ? 'region' : undefined}
        aria-label={secondaryLabel}
      >
        {secondary}
      </div>
    </div>
  )
}
