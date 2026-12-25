import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { Button } from '../../../primitives/button'
import { Skeleton } from '../../../primitives/skeleton'
import { cn } from '../../../lib/cn'
import {
  categoryLabel,
  decisionStateLabel,
  excerpt,
  isProposedForRedaction,
  spanDecisionState,
} from './span-copy'
import type {
  CoveredArea,
  Decisions,
  NormalizedRect,
  PdfPageGeometry,
  RedactionSpan,
  SpanDecisionState,
} from './types'

export type PdfPreviewStatus =
  | { kind: 'loading' }
  | { kind: 'ready'; pageCount: number }
  | { kind: 'error'; message: string }

export interface PdfPageCanvasProps {
  pageIndex: number
  pageLabel: string
  widthPx: number
  heightPx: number
  status?: 'ready' | 'loading' | 'error'
  error?: string
  background?: ReactNode
  children?: ReactNode
  className?: string
}

export function PdfPageCanvas({
  pageIndex,
  pageLabel,
  widthPx,
  heightPx,
  status = 'ready',
  error,
  background,
  children,
  className,
}: PdfPageCanvasProps) {
  return (
    <section
      className={cn('rd-page', className)}
      data-page-index={pageIndex}
      aria-label={pageLabel}
      style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
    >
      <div className="rd-page-paper" data-theme="light">
        {status === 'loading' ? (
          <div className="rd-page-placeholder" aria-hidden="true" />
        ) : status === 'error' ? (
          <p className="rd-page-error" role="alert">
            {error ?? 'This page could not be displayed.'}
          </p>
        ) : (
          (background ?? (
            <div className="rd-page-placeholder" aria-hidden="true" />
          ))
        )}
        {children}
      </div>
    </section>
  )
}

export interface SpanBox {
  span: RedactionSpan
  rect: NormalizedRect
}

export interface PdfPageOverlaysProps {
  pageIndex: number
  pageCount: number
  spans: readonly SpanBox[]
  areas: readonly CoveredArea[]
  decisions?: Decisions
  selectedId?: string | null
  view: 'original' | 'preview'
  areaTool?: boolean
  onSelect: (id: string | null, kind: 'span' | 'area' | null) => void
  onAddArea?: (pageIndex: number, rect: NormalizedRect) => void
  onUpdateArea?: (areaId: string, rect: NormalizedRect) => void
}

function boxStyle(rect: NormalizedRect): CSSProperties {
  return {
    left: `${String(rect.x * 100)}%`,
    top: `${String(rect.y * 100)}%`,
    width: `${String(rect.width * 100)}%`,
    height: `${String(rect.height * 100)}%`,
  }
}

function overlayStateLabel(state: SpanDecisionState, suggestion?: string) {
  if (state === 'pending' && suggestion === 'keep')
    return 'Suggested to keep visible'
  return decisionStateLabel[state]
}

export function PdfPageOverlays({
  pageIndex,
  pageCount,
  spans,
  areas,
  decisions = {},
  selectedId = null,
  view,
  areaTool = false,
  onSelect,
  onAddArea,
  onUpdateArea,
}: PdfPageOverlaysProps) {
  return (
    <div
      className={cn(
        'rd-page-overlay',
        view === 'original' && areaTool && 'rd-area-tool',
      )}
      data-view={view}
    >
      {spans.map(({ span, rect }, index) => {
        const decision = decisions[span.id]?.decision
        const state = spanDecisionState(decision)
        const selected = selectedId === span.id
        const pageText = `Page ${String(pageIndex + 1)} of ${String(pageCount)}`
        if (view === 'original') {
          return (
            <button
              key={`${span.id}-${String(index)}`}
              type="button"
              className="rd-mark"
              data-mark-id={span.id}
              data-span-id={span.id}
              data-state={state}
              data-suggestion={span.suggestion}
              data-category={span.category}
              data-selected={selected ? 'true' : 'false'}
              aria-pressed={selected}
              aria-label={`${overlayStateLabel(state, span.suggestion)}: ${span.text}. ${categoryLabel[span.category]}, ${pageText}.`}
              style={boxStyle(rect)}
              onClick={(event) => {
                event.stopPropagation()
                onSelect(span.id, 'span')
              }}
            />
          )
        }
        const proposed = isProposedForRedaction(span, decision)
        if (proposed) {
          if (state === 'pseudonymised') {
            return (
              <button
                key={`${span.id}-${String(index)}`}
                type="button"
                className="rd-preview-token"
                data-mark-id={span.id}
                data-state={state}
                data-selected={selected ? 'true' : 'false'}
                aria-pressed={selected}
                aria-label={`${decisionStateLabel[state]}: ${excerpt(span.text)}. ${categoryLabel[span.category]}, ${pageText}.`}
                style={boxStyle(rect)}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelect(span.id, 'span')
                }}
              >
                {categoryLabel[span.category]}
              </button>
            )
          }
          return (
            <button
              key={`${span.id}-${String(index)}`}
              type="button"
              className={cn(
                'rd-preview-bar',
                state === 'pending' && 'rd-suggested',
              )}
              data-mark-id={span.id}
              data-state={state}
              data-selected={selected ? 'true' : 'false'}
              aria-pressed={selected}
              aria-label={`${state === 'pending' ? 'Suggested redaction' : 'Marked for redaction'}: ${excerpt(span.text)}. ${categoryLabel[span.category]}, ${pageText}.`}
              style={boxStyle(rect)}
              onClick={(event) => {
                event.stopPropagation()
                onSelect(span.id, 'span')
              }}
            />
          )
        }
        return (
          <button
            key={`${span.id}-${String(index)}`}
            type="button"
            className="rd-preview-kept"
            data-mark-id={span.id}
            data-state={state}
            data-selected={selected ? 'true' : 'false'}
            aria-pressed={selected}
            aria-label={`Kept visible: ${excerpt(span.text)}. ${categoryLabel[span.category]}, ${pageText}.`}
            style={boxStyle(rect)}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(span.id, 'span')
            }}
          />
        )
      })}

      {areas.map((area) =>
        view === 'original' ? (
          <EditableArea
            key={area.id}
            areaId={area.id}
            rect={area.rect}
            pageIndex={pageIndex}
            pageCount={pageCount}
            selected={selectedId === area.id}
            onSelect={() => onSelect(area.id, 'area')}
            onUpdate={(rect) => onUpdateArea?.(area.id, rect)}
          />
        ) : (
          <button
            key={area.id}
            type="button"
            className="rd-preview-bar"
            data-mark-id={area.id}
            data-state="accepted"
            data-selected={selectedId === area.id ? 'true' : 'false'}
            aria-pressed={selectedId === area.id}
            aria-label={`Covered area, Page ${String(pageIndex + 1)} of ${String(pageCount)}.`}
            style={boxStyle(area.rect)}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(area.id, 'area')
            }}
          />
        ),
      )}

      {view === 'original' && areaTool && onAddArea ? (
        <DrawAreaLayer pageIndex={pageIndex} onAddArea={onAddArea} />
      ) : null}
    </div>
  )
}

function clampRect(rect: NormalizedRect): NormalizedRect {
  const x = Math.max(0, Math.min(1, rect.x))
  const y = Math.max(0, Math.min(1, rect.y))
  const width = Math.max(0.002, Math.min(1 - x, rect.width))
  const height = Math.max(0.002, Math.min(1 - y, rect.height))
  return {
    x: Math.max(0, Math.min(x, 1 - width)),
    y: Math.max(0, Math.min(y, 1 - height)),
    width,
    height,
  }
}

function DrawAreaLayer({
  pageIndex,
  onAddArea,
}: {
  pageIndex: number
  onAddArea: (pageIndex: number, rect: NormalizedRect) => void
}) {
  const [draft, setDraft] = useState<NormalizedRect | null>(null)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const normalized = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)),
      ),
      y: Math.max(
        0,
        Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)),
      ),
    }
  }
  const rectFrom = (
    start: { x: number; y: number },
    end: { x: number; y: number },
  ): NormalizedRect => ({
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  })
  return (
    <div
      className="rd-draw-layer"
      aria-label="Draw a covered area"
      role="presentation"
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        event.currentTarget.setPointerCapture?.(event.pointerId)
        const point = normalized(event)
        startRef.current = point
        setDraft({ x: point.x, y: point.y, width: 0, height: 0 })
      }}
      onPointerMove={(event) => {
        if (!startRef.current) return
        event.preventDefault()
        setDraft(rectFrom(startRef.current, normalized(event)))
      }}
      onPointerUp={(event) => {
        const start = startRef.current
        startRef.current = null
        if (!start) return
        event.preventDefault()
        const rect = clampRect(rectFrom(start, normalized(event)))
        setDraft(null)
        if (rect.width >= 0.005 && rect.height >= 0.005) {
          onAddArea(pageIndex, rect)
        }
      }}
      onPointerCancel={() => {
        startRef.current = null
        setDraft(null)
      }}
    >
      {draft ? <div className="rd-draw-draft" style={boxStyle(draft)} /> : null}
    </div>
  )
}

type DragMode = 'move' | 'nw' | 'ne' | 'sw' | 'se'

function EditableArea({
  areaId,
  rect,
  pageIndex,
  pageCount,
  selected,
  onSelect,
  onUpdate,
}: {
  areaId: string
  rect: NormalizedRect
  pageIndex: number
  pageCount: number
  selected: boolean
  onSelect: () => void
  onUpdate: (rect: NormalizedRect) => void
}) {
  const [draft, setDraft] = useState<NormalizedRect | null>(null)
  const dragRef = useRef<{
    mode: DragMode
    pointerId: number
    startX: number
    startY: number
    startRect: NormalizedRect
    lastRect: NormalizedRect
  } | null>(null)
  const areaRef = useRef<HTMLDivElement | null>(null)
  const active = draft ?? rect

  const begin = (mode: DragMode) => (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragRef.current = {
      mode,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startRect: rect,
      lastRect: rect,
    }
    setDraft(rect)
  }
  const move = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag) return
    event.preventDefault()
    const bounds = areaRef.current?.parentElement?.getBoundingClientRect()
    if (!bounds) return
    const dx = (event.clientX - drag.startX) / Math.max(1, bounds.width)
    const dy = (event.clientY - drag.startY) / Math.max(1, bounds.height)
    let next = { ...drag.startRect }
    if (drag.mode === 'move') {
      next.x = Math.max(
        0,
        Math.min(1 - drag.startRect.width, drag.startRect.x + dx),
      )
      next.y = Math.max(
        0,
        Math.min(1 - drag.startRect.height, drag.startRect.y + dy),
      )
    } else {
      const right = drag.startRect.x + drag.startRect.width
      const bottom = drag.startRect.y + drag.startRect.height
      if (drag.mode === 'nw' || drag.mode === 'sw') {
        const newLeft = Math.max(
          0,
          Math.min(right - 0.004, drag.startRect.x + dx),
        )
        next.x = newLeft
        next.width = right - newLeft
      }
      if (drag.mode === 'ne' || drag.mode === 'se') {
        const newRight = Math.max(
          drag.startRect.x + 0.004,
          Math.min(1, right + dx),
        )
        next.width = newRight - drag.startRect.x
      }
      if (drag.mode === 'nw' || drag.mode === 'ne') {
        const newTop = Math.max(
          0,
          Math.min(bottom - 0.004, drag.startRect.y + dy),
        )
        next.y = newTop
        next.height = bottom - newTop
      }
      if (drag.mode === 'sw' || drag.mode === 'se') {
        const newBottom = Math.max(
          drag.startRect.y + 0.004,
          Math.min(1, bottom + dy),
        )
        next.height = newBottom - drag.startRect.y
      }
    }
    next = clampRect(next)
    drag.lastRect = next
    setDraft(next)
  }
  const finish = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag) return
    event.preventDefault()
    dragRef.current = null
    setDraft(null)
    if (event.currentTarget.hasPointerCapture?.(drag.pointerId)) {
      event.currentTarget.releasePointerCapture?.(drag.pointerId)
    }
    const finalRect = drag.lastRect
    if (
      Math.abs(finalRect.x - rect.x) > 0.0005 ||
      Math.abs(finalRect.y - rect.y) > 0.0005 ||
      Math.abs(finalRect.width - rect.width) > 0.0005 ||
      Math.abs(finalRect.height - rect.height) > 0.0005
    ) {
      onUpdate(finalRect)
    }
  }
  const handles: Array<{
    mode: DragMode
    label: string
    left: number
    top: number
  }> = [
    { mode: 'nw', label: 'top left', left: 0, top: 0 },
    { mode: 'ne', label: 'top right', left: 1, top: 0 },
    { mode: 'sw', label: 'bottom left', left: 0, top: 1 },
    { mode: 'se', label: 'bottom right', left: 1, top: 1 },
  ]
  return (
    <div
      ref={areaRef}
      className="rd-area"
      data-mark-id={areaId}
      data-state="accepted"
      data-selected={selected ? 'true' : 'false'}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`Covered area, Page ${String(pageIndex + 1)} of ${String(pageCount)}. Use arrow keys to move.`}
      style={boxStyle(active)}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        if (!selected) {
          event.stopPropagation()
          onSelect()
          return
        }
        begin('move')(event)
      }}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onClick={(event) => {
        event.stopPropagation()
        onSelect()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
          return
        }
        const step = event.shiftKey ? 0.05 : 0.01
        let moved: NormalizedRect | null = null
        if (event.key === 'ArrowLeft')
          moved = { ...rect, x: Math.max(0, rect.x - step) }
        if (event.key === 'ArrowRight')
          moved = { ...rect, x: Math.min(1 - rect.width, rect.x + step) }
        if (event.key === 'ArrowUp')
          moved = { ...rect, y: Math.max(0, rect.y - step) }
        if (event.key === 'ArrowDown')
          moved = { ...rect, y: Math.min(1 - rect.height, rect.y + step) }
        if (moved) {
          event.preventDefault()
          event.stopPropagation()
          onUpdate(clampRect(moved))
        }
      }}
    >
      {selected
        ? handles.map((handle) => (
            <button
              key={handle.mode}
              type="button"
              className="rd-area-handle"
              aria-label={`Resize area from ${handle.label}`}
              style={{
                left: `${String(handle.left * 100)}%`,
                top: `${String(handle.top * 100)}%`,
              }}
              onPointerDown={begin(handle.mode)}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={finish}
              onClick={(event) => event.stopPropagation()}
            />
          ))
        : null}
    </div>
  )
}

export interface PdfViewerShellProps {
  pages: readonly PdfPageGeometry[]
  scale: number
  view: 'original' | 'preview'
  spans: readonly RedactionSpan[]
  decisions?: Decisions
  areas?: readonly CoveredArea[]
  selectedId?: string | null
  onSelect: (id: string | null, kind: 'span' | 'area' | null) => void
  areaTool?: boolean
  onAddArea?: (pageIndex: number, rect: NormalizedRect) => void
  onUpdateArea?: (areaId: string, rect: NormalizedRect) => void
  renderPage?: (pageIndex: number, label: string) => ReactNode
  labelPrefix?: string
  className?: string
}

export function PdfViewerShell({
  pages,
  scale,
  view,
  spans,
  decisions = {},
  areas = [],
  selectedId = null,
  onSelect,
  areaTool = false,
  onAddArea,
  onUpdateArea,
  renderPage,
  labelPrefix,
  className,
}: PdfViewerShellProps) {
  const pageCount = pages.length
  return (
    <div className={cn('rd-pages', className)}>
      {pages.map((page) => {
        const widthPx = page.widthPt * scale
        const heightPx = page.heightPt * scale
        const pageLabel = `${labelPrefix ? `${labelPrefix} — ` : ''}Page ${String(page.index + 1)} of ${String(pageCount)}`
        const boxes: SpanBox[] = []
        for (const span of spans) {
          for (const item of span.rects ?? []) {
            if (item.pageIndex === page.index) {
              boxes.push({ span, rect: item.rect })
            }
          }
        }
        const pageAreas = areas.filter((area) => area.pageIndex === page.index)
        return (
          <PdfPageCanvas
            key={page.index}
            pageIndex={page.index}
            pageLabel={pageLabel}
            widthPx={widthPx}
            heightPx={heightPx}
            background={
              renderPage ? renderPage(page.index, pageLabel) : undefined
            }
          >
            <PdfPageOverlays
              pageIndex={page.index}
              pageCount={pageCount}
              spans={boxes}
              areas={pageAreas}
              decisions={decisions}
              selectedId={selectedId}
              view={view}
              areaTool={areaTool}
              onSelect={onSelect}
              onAddArea={onAddArea}
              onUpdateArea={onUpdateArea}
            />
          </PdfPageCanvas>
        )
      })}
    </div>
  )
}

export interface PdfDocumentPreviewProps {
  status: PdfPreviewStatus
  pageCount?: number
  renderPage?: (pageIndex: number, pageCount: number) => ReactNode
  ariaLabel?: string
  title?: string
  className?: string
}

export function PdfDocumentPreview({
  status,
  pageCount = 0,
  renderPage,
  ariaLabel = 'Finalised PDF preview',
  title,
  className,
}: PdfDocumentPreviewProps) {
  if (status.kind === 'error') {
    return (
      <div className={cn('rd-pdf-preview', className)} role="alert">
        <p className="rd-inline-error">{status.message}</p>
      </div>
    )
  }
  if (status.kind === 'loading') {
    return (
      <div
        className={cn('rd-pdf-preview', className)}
        role="status"
        aria-live="polite"
      >
        <p className="rd-pdf-preview__status">
          {title ?? 'Loading the finalised PDF…'}
        </p>
        <Skeleton className="rd-pdf-preview__skeleton" />
      </div>
    )
  }
  const count = status.pageCount || pageCount
  return (
    <div
      className={cn('rd-pdf-preview', className)}
      aria-label={ariaLabel}
      role="region"
    >
      {Array.from({ length: count }, (_, index) => (
        <figure key={index} className="rd-pdf-preview__figure">
          <figcaption className="rd-pdf-preview__caption">
            Page {index + 1} of {count}
          </figcaption>
          {renderPage ? (
            renderPage(index, count)
          ) : (
            <div className="rd-pdf-preview__page" aria-hidden="true" />
          )}
        </figure>
      ))}
    </div>
  )
}
