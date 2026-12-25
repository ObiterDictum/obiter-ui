import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../lib/cn'
import { Button } from '../primitives/button'
import { Input } from '../primitives/input'

export interface PictureSize {
  widthPx: number
  heightPx: number
}

export interface PictureSizeToolbarRect {
  left: number
  top: number
  right: number
  bottom: number
}

export interface PictureSizeToolbarPlacement {
  left: number
  top: number
}

export interface PictureSizeControl {
  runId: string
  columnWidthPx: number
  lockRatio: boolean
  resized: boolean
  unavailable?: string
  onLockRatio: (value: boolean) => void
  onResize: (size: PictureSize) => void
  onReset: () => void
}

const PX_PER_MM = 96 / 25.4
const GAP_PX = 8
const MARGIN_PX = 8

export function centimetresFromPx(px: number) {
  return px / PX_PER_MM / 10
}

export function pxFromCentimetres(centimetres: number) {
  return centimetres * 10 * PX_PER_MM
}

function within(value: number, low: number, high: number) {
  return Math.max(low, Math.min(Math.max(low, high), value))
}

export function pictureSizeToolbarPlacement({
  picture,
  panel,
  viewport,
  page,
  gap = GAP_PX,
  margin = MARGIN_PX,
}: {
  picture: PictureSizeToolbarRect
  panel: { width: number; height: number }
  viewport: { width: number; height: number }
  page?: PictureSizeToolbarRect | undefined
  gap?: number
  margin?: number
}): PictureSizeToolbarPlacement {
  const measuredPage = page && page.right > page.left ? page : undefined
  const leftmost = Math.max(margin, measuredPage?.left ?? 0)
  const rightmost = Math.min(
    viewport.width - margin,
    measuredPage ? Math.max(measuredPage.right, leftmost) : viewport.width,
  )
  const highest = Math.max(margin, measuredPage?.top ?? 0)
  const lowest = Math.max(
    highest,
    Math.min(
      viewport.height - margin,
      measuredPage ? Math.max(measuredPage.bottom, highest) : viewport.height,
    ) - panel.height,
  )
  const below = picture.bottom + gap
  const above = picture.top - gap - panel.height
  const fits = (top: number) => top >= highest && top <= lowest
  const roomBelow = lowest + panel.height - picture.bottom
  const roomAbove = picture.top - highest
  const top = fits(below)
    ? below
    : fits(above)
      ? above
      : within(roomBelow >= roomAbove ? below : above, highest, lowest)
  return {
    left: within(picture.left, leftmost, rightmost - panel.width),
    top,
  }
}

function centimetresText(px: number) {
  return centimetresFromPx(px).toFixed(2)
}

function parseCentimetres(text: string) {
  const value = Number(text.replace(',', '.'))
  return Number.isFinite(value) && value > 0
    ? pxFromCentimetres(value)
    : undefined
}

type Placement = PictureSizeToolbarPlacement & PictureSize

export interface PictureSizeToolbarProps {
  control: PictureSizeControl | undefined
}

export function PictureSizeToolbar({ control }: PictureSizeToolbarProps) {
  const toolbar = useRef<HTMLDivElement | null>(null)
  const [placement, setPlacement] = useState<Placement | null>(null)
  const runId = control?.runId

  function place() {
    if (!runId) {
      setPlacement(null)
      return
    }
    const picture = document.querySelector(`[data-picture-run-id="${runId}"]`)
    const panel = toolbar.current
    if (!(picture instanceof HTMLElement) || !panel) return
    const rect = picture.getBoundingClientRect()
    const widthPx = Number.parseFloat(picture.style.width) || rect.width
    const heightPx = Number.parseFloat(picture.style.height) || rect.height
    if (!(widthPx > 0) || !(heightPx > 0)) return
    const page = picture
      .closest('[data-document-sheet]')
      ?.getBoundingClientRect()
    const at = pictureSizeToolbarPlacement({
      picture: {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      },
      panel: { width: panel.offsetWidth, height: panel.offsetHeight },
      viewport: { width: innerWidth, height: innerHeight },
      page: page
        ? {
            left: page.left,
            top: page.top,
            right: page.right,
            bottom: page.bottom,
          }
        : undefined,
    })
    setPlacement((current) =>
      current &&
      current.left === at.left &&
      current.top === at.top &&
      current.widthPx === widthPx &&
      current.heightPx === heightPx
        ? current
        : { ...at, widthPx, heightPx },
    )
  }

  useLayoutEffect(() => {
    place()
  })

  useLayoutEffect(() => {
    if (!runId) return
    const reposition = () => place()
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  })

  if (!control) return null
  const size = placement ?? { widthPx: 0, heightPx: 0 }
  const ratio = size.widthPx / size.heightPx
  const disabled = control.unavailable !== undefined
  const commit = (axis: 'width' | 'height', text: string) => {
    const centimetres = parseCentimetres(text)
    if (centimetres === undefined || disabled || !(ratio > 0)) return
    const next =
      axis === 'width'
        ? {
            widthPx: centimetres,
            heightPx: control.lockRatio ? centimetres / ratio : size.heightPx,
          }
        : {
            widthPx: control.lockRatio ? centimetres * ratio : size.widthPx,
            heightPx: centimetres,
          }
    if (
      Math.abs(next.widthPx - size.widthPx) < 1 &&
      Math.abs(next.heightPx - size.heightPx) < 1
    ) {
      return
    }
    control.onResize(next)
  }
  const fieldKey = `${control.runId}:${String(Math.round(size.widthPx))}:${String(Math.round(size.heightPx))}`
  const field = (axis: 'width' | 'height') => (
    <span className="ob-picture-size__field">
      <span className="ob-picture-size__label">
        {axis === 'width' ? 'Width' : 'Height'}
      </span>
      <Input
        key={`${axis}:${fieldKey}`}
        aria-label={`Picture ${axis} in centimetres`}
        type="number"
        step="0.1"
        min="0.4"
        defaultValue={centimetresText(
          axis === 'width' ? size.widthPx : size.heightPx,
        )}
        disabled={disabled}
        className="ob-picture-size__input"
        onBlur={(event) => commit(axis, event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit(axis, event.currentTarget.value)
        }}
      />
      <span className="ob-picture-size__unit">cm</span>
    </span>
  )
  return (
    <div
      ref={toolbar}
      role="group"
      aria-label="Picture size"
      data-print-hide
      data-picture-size
      className={cn('ob-picture-size', placement ? null : 'is-unplaced')}
      style={
        placement ? { left: placement.left, top: placement.top } : undefined
      }
    >
      <div className="ob-picture-size__row">
        {field('width')}
        {field('height')}
      </div>
      <div className="ob-picture-size__row ob-picture-size__row--split">
        <label className="ob-picture-size__check">
          <input
            type="checkbox"
            aria-label="Lock aspect ratio"
            checked={control.lockRatio}
            disabled={disabled}
            onChange={(event) => control.onLockRatio(event.target.checked)}
          />
          <span>Lock aspect ratio</span>
        </label>
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || !control.resized}
          onClick={control.onReset}
        >
          Reset to original size
        </Button>
      </div>
      {control.unavailable ? (
        <p className="ob-picture-size__unavailable" role="status">
          {control.unavailable}
        </p>
      ) : null}
    </div>
  )
}
