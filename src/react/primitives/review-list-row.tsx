import {
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '../lib/cn'
import { StatusDot, type StatusTone } from './status-dot'

export interface ReviewListRowProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type'
> {
  category: ReactNode
  state: ReactNode
  tone?: StatusTone
  text: ReactNode
  meta?: ReactNode
  detail?: ReactNode
  error?: ReactNode
  selected?: boolean
  wrapText?: boolean
}

export function ReviewListRow({
  category,
  state,
  tone = 'neutral',
  text,
  meta,
  detail,
  error,
  selected = false,
  wrapText = false,
  role = 'button',
  className,
  tabIndex,
  ...props
}: ReviewListRowProps) {
  const option = role === 'option'
  return (
    <button
      {...props}
      type="button"
      role={role}
      aria-selected={option ? selected : undefined}
      aria-pressed={option ? undefined : selected}
      tabIndex={tabIndex ?? (option ? (selected ? 0 : -1) : undefined)}
      data-state={tone}
      className={cn('ob-review-row', selected && 'is-selected', className)}
    >
      <span className="ob-review-row__top">
        <span className="ob-review-row__category">{category}</span>
        <StatusDot tone={tone} className="ob-review-row__state">
          {String(state)}
        </StatusDot>
      </span>
      <span
        className={cn(
          'ob-review-row__text',
          wrapText && 'ob-review-row__text--wrap',
        )}
      >
        {text}
      </span>
      {meta ? <span className="ob-review-row__meta">{meta}</span> : null}
      {detail ? <span className="ob-review-row__detail">{detail}</span> : null}
      {error ? (
        <span className="ob-review-row__error" role="alert">
          {error}
        </span>
      ) : null}
    </button>
  )
}

export interface ReviewListProps extends HTMLAttributes<HTMLDivElement> {
  label: string
}

function optionNodes(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      '[role="option"]:not([disabled]):not([aria-disabled="true"])',
    ),
  )
}

export function ReviewList({
  label,
  className,
  children,
  onKeyDown,
  ...props
}: ReviewListProps) {
  const ref = useRef<HTMLDivElement>(null)
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !ref.current ||
      !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)
    ) {
      return
    }
    const options = optionNodes(ref.current)
    if (options.length === 0) return
    event.preventDefault()
    const active =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const current = options.findIndex(
      (option) => option === active || option.contains(active),
    )
    let next = current
    if (event.key === 'ArrowDown')
      next = current < 0 ? 0 : (current + 1) % options.length
    else if (event.key === 'ArrowUp')
      next =
        current < 0
          ? options.length - 1
          : (current - 1 + options.length) % options.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = options.length - 1
    const target = options[next]
    if (!target) return
    target.focus()
    target.click()
  }
  return (
    <div
      {...props}
      ref={ref}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      className={cn('ob-review-list', className)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  )
}
