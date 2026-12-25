import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export type DocumentMarkState =
  'pending' | 'redacted' | 'kept' | 'pseudonymised' | 'error'

const stateLabels = {
  pending: 'Needs review',
  redacted: 'Redacted',
  kept: 'Kept visible',
  pseudonymised: 'Pseudonymised',
  error: 'Needs attention',
} satisfies Record<DocumentMarkState, string>

export interface DocumentMarkProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type'
> {
  state?: DocumentMarkState
  selected?: boolean
  stateLabel?: string
  category?: string
  children: ReactNode
}

export function DocumentMark({
  state = 'pending',
  selected = false,
  stateLabel,
  category,
  className,
  children,
  ...props
}: DocumentMarkProps) {
  const label = stateLabel ?? stateLabels[state]
  return (
    <button
      {...props}
      type="button"
      data-state={state}
      aria-pressed={selected}
      className={cn(
        'ob-document-mark',
        `ob-document-mark--${state}`,
        selected && 'is-selected',
        className,
      )}
    >
      {children}
      <span className="ob-sr">
        {category ? `, ${category}, ` : ', '}
        {label}
      </span>
    </button>
  )
}

export function RedactionBar({
  label = 'Redacted',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn('ob-redaction-bar', className)}
    >
      <span aria-hidden="true" className="ob-redaction-bar__fill" />
    </span>
  )
}
