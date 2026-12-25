import { cn } from '../../lib/cn'

export interface RedactedMarkProps {
  label?: string
  length?: 'short' | 'medium' | 'long'
  className?: string
}

export function RedactedMark({
  label = 'Redacted',
  length = 'medium',
  className,
}: RedactedMarkProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'rd-redacted-mark',
        `rd-redacted-mark--${length}`,
        className,
      )}
    >
      <span aria-hidden="true" className="rd-redacted-mark__bar" />
    </span>
  )
}
