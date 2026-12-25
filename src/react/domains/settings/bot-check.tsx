import type { ReactNode } from 'react'
import { Button } from '../../primitives/button'
import { cn } from '../../lib/cn'

export type BotCheckState =
  | { status: 'pending' }
  | { status: 'passed'; token: string }
  | { status: 'unavailable' }

export const BOT_CHECK_TIMEOUT_MS = 20_000

export interface BotCheckProps {
  state?: BotCheckState
  onRetry?: () => void
  siteKey?: string
  action?: string
  label?: ReactNode
  className?: string
}

export function BotCheck({
  state = { status: 'pending' },
  onRetry,
  label,
  className,
}: BotCheckProps) {
  return (
    <div
      className={cn('ob-bot-check', className)}
      data-status={state.status}
      role="group"
      aria-label="Bot check"
    >
      <div className="ob-bot-check__body">
        <span
          aria-hidden
          className={cn(
            'ob-bot-check__dot',
            state.status === 'passed' && 'is-passed',
            state.status === 'unavailable' && 'is-unavailable',
          )}
        />
        <div className="ob-bot-check__copy">
          <p className="ob-bot-check__title">
            {state.status === 'pending'
              ? 'Checking your browser'
              : state.status === 'passed'
                ? 'Browser check passed'
                : "We couldn't confirm you're not a bot"}
          </p>
          <p className="ob-bot-check__detail" role="status">
            {label ??
              (state.status === 'pending'
                ? 'This usually takes a moment.'
                : state.status === 'passed'
                  ? 'You can continue.'
                  : 'Try again to run the check.')}
          </p>
        </div>
      </div>
      {state.status === 'unavailable' && onRetry ? (
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  )
}
