import { MagnifyingGlassMinus, MagnifyingGlassPlus } from '../icons'
import { IconButton } from './icon-button'
import { cn } from '../lib/cn'

export interface ZoomControlsProps {
  zoom: number
  onZoomChange: (zoom: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  onFitWidth?: () => void
  fitted?: boolean
  className?: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function ZoomControls({
  zoom,
  onZoomChange,
  min = 50,
  max = 300,
  step = 10,
  label = 'Zoom',
  onFitWidth,
  fitted = false,
  className,
}: ZoomControlsProps) {
  const change = (next: number) => onZoomChange(clamp(next, min, max))
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('ob-zoom-controls', className)}
    >
      {onFitWidth ? (
        <button
          type="button"
          className="ob-zoom-controls__fit"
          aria-pressed={fitted}
          onClick={onFitWidth}
        >
          Fit width
        </button>
      ) : null}
      <IconButton
        label="Zoom out"
        tooltipSide="bottom"
        icon={<MagnifyingGlassMinus size={16} aria-hidden="true" />}
        size="sm"
        disabled={zoom <= min}
        onClick={() => change(zoom - step)}
      />
      <output
        className="ob-zoom-controls__value"
        aria-label={`${label} level`}
        aria-live="polite"
      >
        {Math.round(zoom)}%
      </output>
      <IconButton
        label="Zoom in"
        tooltipSide="bottom"
        icon={<MagnifyingGlassPlus size={16} aria-hidden="true" />}
        size="sm"
        disabled={zoom >= max}
        onClick={() => change(zoom + step)}
      />
      <button
        type="button"
        className="ob-zoom-controls__reset"
        aria-label="Reset zoom to 100%"
        onClick={() => change(100)}
      >
        100%
      </button>
    </div>
  )
}
