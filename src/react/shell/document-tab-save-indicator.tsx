import { StatusDot } from '../primitives/status-dot'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { Warning } from '../icons/shell'
import { cn } from '../lib/cn'
import type { SaveStateLabel } from './types'

export type { SaveIndicator, SaveStateLabel, SaveStateStatus } from './types'

export function SaveStateMark({
  state,
  className,
}: {
  state: SaveStateLabel | null
  className?: string
}) {
  if (!state || state.indicator === 'none') return null
  if (state.indicator === 'danger' || state.indicator === 'warning') {
    return (
      <Warning
        size={11}
        aria-hidden
        data-save-indicator={state.indicator}
        className={cn(
          'ob-shell-save-mark',
          state.indicator === 'danger' ? 'is-danger' : 'is-warning',
          className,
        )}
      />
    )
  }
  return (
    <span
      aria-hidden
      data-save-indicator={state.indicator}
      className={cn(
        'ob-shell-save-mark',
        'ob-shell-save-mark--dot',
        state.indicator === 'saving' && 'is-saving',
        className,
      )}
    />
  )
}

export function DocumentTrackChangesMark({
  trackChanges,
}: {
  trackChanges: boolean
}) {
  if (!trackChanges) return null
  return (
    <span data-track-changes="on" className="ob-shell-track-changes">
      <StatusDot tone="info" className="ob-shell-track-changes__dot">
        Track changes on
      </StatusDot>
    </span>
  )
}

export function DocumentTabSaveIndicator({
  state,
}: {
  state: SaveStateLabel | null
}) {
  if (!state) return null
  if (state.indicator === 'none') {
    return (
      <span
        aria-hidden
        data-save-state={state.status}
        className="ob-shell-save-indicator--none"
      />
    )
  }
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            role="img"
            tabIndex={0}
            aria-label={state.label}
            data-save-state={state.status}
            className="ob-shell-save-trigger"
          />
        }
      >
        <SaveStateMark state={state} />
      </TooltipTrigger>
      <TooltipContent side="bottom">{state.detail}</TooltipContent>
    </Tooltip>
  )
}
