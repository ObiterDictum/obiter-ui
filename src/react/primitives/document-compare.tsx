import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type UIEvent,
} from 'react'
import { cn } from '../lib/cn'
import { useMediaQuery } from '../lib/use-media-query'
import { SegmentedControl } from './segmented-control'
import { Toolbar } from './toolbar'
import { ZoomControls } from './zoom-controls'

export type DocumentViewMode = 'redacted' | 'original' | 'compare'

type DocumentSide = 'original' | 'redacted'

export interface DocumentCompareProps {
  original: ReactNode
  redacted: ReactNode
  canCompare?: boolean
  mode?: DocumentViewMode
  defaultMode?: DocumentViewMode
  onModeChange?: (mode: DocumentViewMode) => void
  originalLabel?: string
  redactedLabel?: string
  originalMeta?: string
  redactedMeta?: string
  zoom?: number
  defaultZoom?: number
  onZoomChange?: (zoom: number) => void
  minZoom?: number
  maxZoom?: number
  zoomStep?: number
  compact?: boolean
  compactBreakpoint?: number
  linkedScroll?: boolean
  showControls?: boolean
  controlsLabel?: string
  className?: string
  documentClassName?: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function maxScroll(element: HTMLElement) {
  return Math.max(0, element.scrollHeight - element.clientHeight)
}

export function DocumentCompare({
  original,
  redacted,
  canCompare = false,
  mode,
  defaultMode = 'redacted',
  onModeChange,
  originalLabel = 'Original',
  redactedLabel = 'Redacted copy',
  originalMeta,
  redactedMeta,
  zoom: zoomProp,
  defaultZoom = 100,
  onZoomChange,
  minZoom = 50,
  maxZoom = 300,
  zoomStep = 10,
  compact,
  compactBreakpoint = 1024,
  linkedScroll = true,
  showControls = true,
  controlsLabel = 'Document view',
  className,
  documentClassName,
}: DocumentCompareProps) {
  const id = useId()
  const originalRef = useRef<HTMLDivElement>(null)
  const redactedRef = useRef<HTMLDivElement>(null)
  const syncing = useRef(false)
  const scrollTop = useRef<Record<DocumentSide, number>>({
    original: 0,
    redacted: 0,
  })
  const scrollRatio = useRef<Record<DocumentSide, number>>({
    original: 0,
    redacted: 0,
  })
  const [internalMode, setInternalMode] = useState<DocumentViewMode>(() => {
    const initial = mode ?? defaultMode
    return canCompare ? initial : 'redacted'
  })
  const [internalZoom, setInternalZoom] = useState(() =>
    clamp(defaultZoom, minZoom, maxZoom),
  )
  const matchesCompact = useMediaQuery(`(max-width: ${compactBreakpoint}px)`)
  const isCompact = compact ?? matchesCompact
  const requestedMode = mode ?? internalMode
  const resolvedMode: DocumentViewMode = canCompare ? requestedMode : 'redacted'
  const activeCompactDocument: DocumentSide =
    canCompare && resolvedMode === 'original' ? 'original' : 'redacted'
  const zoom = clamp(zoomProp ?? internalZoom, minZoom, maxZoom)

  const applyMode = (next: DocumentViewMode) => {
    if (!canCompare && next !== 'redacted') return
    if (mode === undefined) setInternalMode(next)
    onModeChange?.(next)
  }

  const applyZoom = (next: number) => {
    const clamped = clamp(next, minZoom, maxZoom)
    if (zoomProp === undefined) setInternalZoom(clamped)
    onZoomChange?.(clamped)
  }

  useLayoutEffect(() => {
    for (const [side, element] of [
      ['original', originalRef.current],
      ['redacted', redactedRef.current],
    ] as const) {
      if (!element) continue
      const ratio = scrollRatio.current[side]
      if (ratio > 0) element.scrollTop = ratio * maxScroll(element)
    }
  }, [zoom])

  const handleScroll = (side: DocumentSide, event: UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget
    scrollTop.current[side] = element.scrollTop
    const max = maxScroll(element)
    scrollRatio.current[side] = max > 0 ? element.scrollTop / max : 0
    if (!linkedScroll || resolvedMode !== 'compare' || isCompact) return
    if (syncing.current) return
    const otherSide: DocumentSide =
      side === 'original' ? 'redacted' : 'original'
    const other =
      otherSide === 'original' ? originalRef.current : redactedRef.current
    if (!other) return
    const otherMax = maxScroll(other)
    if (max <= 0 || otherMax <= 0) return
    syncing.current = true
    other.scrollTop = (element.scrollTop / max) * otherMax
    scrollTop.current[otherSide] = other.scrollTop
    scrollRatio.current[otherSide] =
      otherMax > 0 ? other.scrollTop / otherMax : 0
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        syncing.current = false
      })
    } else {
      syncing.current = false
    }
  }

  const restoreScroll = useCallback(
    (side: DocumentSide, node: HTMLDivElement | null) => {
      const ref = side === 'original' ? originalRef : redactedRef
      ref.current = node
      if (!node) return
      const savedTop = scrollTop.current[side]
      const savedRatio = scrollRatio.current[side]
      if (savedTop > 0) {
        const max = maxScroll(node)
        node.scrollTop = savedRatio > 0 ? savedRatio * max : savedTop
      }
    },
    [],
  )

  const showPaneHeads = !isCompact && canCompare && resolvedMode === 'compare'
  const activeSide: DocumentSide = isCompact
    ? activeCompactDocument
    : resolvedMode === 'original' && canCompare
      ? 'original'
      : 'redacted'
  const activeMeta = activeSide === 'original' ? originalMeta : redactedMeta

  const pane = (side: DocumentSide, content: ReactNode, withHead: boolean) => {
    const label = side === 'original' ? originalLabel : redactedLabel
    const meta = side === 'original' ? originalMeta : redactedMeta
    const headingId = `${id}-${side}-label`
    return (
      <section
        key={side}
        className="ob-compare__pane"
        data-document={side}
        aria-labelledby={withHead ? headingId : undefined}
        aria-label={withHead ? undefined : label}
      >
        {withHead ? (
          <div className="ob-compare__pane-head">
            <p id={headingId} className="ob-compare__label">
              {label}
            </p>
            {meta ? <span className="ob-compare__meta">{meta}</span> : null}
          </div>
        ) : null}
        <div
          ref={(node) => restoreScroll(side, node)}
          className="ob-compare__canvas"
          role="region"
          aria-label={`${label} document`}
          tabIndex={0}
          onScroll={(event) => handleScroll(side, event)}
        >
          <div
            className={cn('ob-compare__content', documentClassName)}
            style={{ zoom: zoom / 100 } as CSSProperties}
          >
            {content}
          </div>
        </div>
      </section>
    )
  }

  const viewOptions = [
    { value: 'redacted' as const, label: redactedLabel },
    ...(canCompare
      ? [
          { value: 'original' as const, label: originalLabel },
          { value: 'compare' as const, label: 'Compare' },
        ]
      : []),
  ]

  const compactOptions = [
    { value: 'redacted' as const, label: redactedLabel },
    ...(canCompare
      ? [{ value: 'original' as const, label: originalLabel }]
      : []),
  ]

  return (
    <section
      className={cn(
        'ob-compare',
        isCompact && 'is-compact',
        resolvedMode === 'compare' && canCompare && !isCompact && 'is-compare',
        className,
      )}
      aria-label={controlsLabel}
    >
      {showControls ? (
        <div className="ob-compare__bar">
          <div className="ob-compare__bar-leading">
            {isCompact ? (
              canCompare ? (
                <SegmentedControl
                  label="Choose document version"
                  size="sm"
                  options={compactOptions}
                  value={activeCompactDocument}
                  onValueChange={(next) => applyMode(next)}
                />
              ) : (
                <span className="ob-compare__single-label">
                  {redactedLabel}
                </span>
              )
            ) : (
              <SegmentedControl
                label="Choose document view"
                size="sm"
                options={viewOptions}
                value={resolvedMode}
                onValueChange={applyMode}
              />
            )}
            {!showPaneHeads && activeMeta ? (
              <span className="ob-compare__bar-meta">{activeMeta}</span>
            ) : null}
          </div>
          <Toolbar label="Document zoom" className="ob-compare__zoom">
            <ZoomControls
              zoom={zoom}
              onZoomChange={applyZoom}
              min={minZoom}
              max={maxZoom}
              step={zoomStep}
            />
          </Toolbar>
        </div>
      ) : null}
      <div className="ob-compare__panes">
        {isCompact
          ? activeCompactDocument === 'original' && canCompare
            ? pane('original', original, false)
            : pane('redacted', redacted, false)
          : resolvedMode === 'compare' && canCompare
            ? [
                pane('original', original, true),
                pane('redacted', redacted, true),
              ]
            : resolvedMode === 'original' && canCompare
              ? pane('original', original, false)
              : pane('redacted', redacted, false)}
      </div>
    </section>
  )
}
