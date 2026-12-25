import { Progress as BaseProgress } from '@base-ui-components/react/progress'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface ProgressBarProps {
  value?: number
  label?: ReactNode
  helperText?: ReactNode
  className?: string
}

export function ProgressBar({
  value,
  label,
  helperText,
  className,
}: ProgressBarProps) {
  const clamped =
    value === undefined ? undefined : Math.min(100, Math.max(0, value))
  return (
    <div className={cn('ob-progress-wrap', className)}>
      {label || helperText ? (
        <div className="ob-progress-head">
          {label ? <span className="ob-progress-label">{label}</span> : null}
          {helperText ? (
            <span className="ob-progress-help">{helperText}</span>
          ) : null}
        </div>
      ) : null}
      <BaseProgress.Root
        value={clamped ?? null}
        max={100}
        aria-label={
          typeof label === 'string'
            ? label
            : typeof helperText === 'string'
              ? helperText
              : 'Progress'
        }
        className="ob-progress"
      >
        <BaseProgress.Track className="ob-progress-track">
          <BaseProgress.Indicator className="ob-progress-indicator" />
        </BaseProgress.Track>
      </BaseProgress.Root>
    </div>
  )
}
