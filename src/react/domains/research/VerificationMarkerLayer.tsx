import { Check, Minus, Question, Warning } from '../../icons'
import { cn } from '../../lib/cn'
import type { VerificationFindingState, VerificationMarker } from './types'

function OutcomeGlyph({ state }: { state: VerificationFindingState }) {
  switch (state) {
    case 'clear':
      return <Check size={11} weight="bold" aria-hidden />
    case 'flagged':
      return <Warning size={11} weight="fill" aria-hidden />
    case 'review_required':
      return <Question size={11} weight="bold" aria-hidden />
    case 'not_checked':
      return <Minus size={11} weight="bold" aria-hidden />
  }
}

export interface VerificationMarkerLayerProps {
  markers: readonly VerificationMarker[]
  activeId?: string | null
  panelOpen?: boolean
  onOpenFinding?: (findingId: string) => void
  onClosePanel?: () => void
  className?: string
}

export function VerificationMarkerLayer({
  markers,
  activeId = null,
  panelOpen = false,
  onOpenFinding,
  onClosePanel,
  className,
}: VerificationMarkerLayerProps) {
  return (
    <div
      data-verification-layer
      className={cn('ob-research-marker-layer', className)}
    >
      {markers.flatMap((marker) => {
        const active = marker.findingId === activeId
        return [
          ...(marker.boxes ?? []).map((box, index) => (
            <span
              key={`box-${marker.id}-${index}`}
              aria-hidden="true"
              data-verification-highlight={marker.findingId}
              data-verification-active={active ? 'true' : undefined}
              data-state={marker.state}
              className={cn(
                'ob-research-marker-layer__box',
                active && 'is-active',
              )}
              style={{
                left: box.left,
                top: box.top,
                width: box.width,
                height: box.height,
              }}
            />
          )),
          <button
            key={`marker-${marker.id}`}
            type="button"
            data-verification-marker={marker.findingId}
            data-verification-active={active ? 'true' : undefined}
            data-state={marker.state}
            aria-label={marker.label}
            aria-haspopup="dialog"
            aria-expanded={active && panelOpen}
            title={marker.label}
            onClick={() => onOpenFinding?.(marker.findingId)}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || !active) return
              event.stopPropagation()
              onClosePanel?.()
            }}
            className={cn(
              'ob-research-marker-layer__marker',
              active && 'is-active',
            )}
            style={{ left: marker.marker.left, top: marker.marker.top }}
          >
            <OutcomeGlyph state={marker.state} />
          </button>,
        ]
      })}
    </div>
  )
}
