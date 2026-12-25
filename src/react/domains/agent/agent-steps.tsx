import { CheckCircle, CircleNotch, MinusCircle, Warning } from '../../icons'
import { cn } from '../../lib/cn'
import { agentTimelineRows } from './agent-timeline'
import type { AgentTimelineStatus, AgentTraceEvent } from './types'

export function StepIcon({ status }: { status: AgentTimelineStatus }) {
  const className = 'ob-agent-step__icon'
  switch (status) {
    case 'running':
      return (
        <CircleNotch
          size={14}
          role="img"
          alt="In progress"
          className={cn(className, 'ob-spin')}
        />
      )
    case 'done':
      return (
        <CheckCircle
          size={14}
          role="img"
          alt="Done"
          className={cn(className, 'ob-agent-step__icon--done')}
        />
      )
    case 'error':
      return (
        <Warning
          size={14}
          role="img"
          alt="Failed"
          className={cn(className, 'ob-agent-step__icon--error')}
        />
      )
    case 'refused':
      return (
        <MinusCircle
          size={14}
          role="img"
          alt="Refused"
          className={cn(className, 'ob-agent-step__icon--refused')}
        />
      )
  }
}

export interface AgentStepListProps {
  events: readonly AgentTraceEvent[]
  label?: string
  live?: boolean
  emptyLabel?: string
  className?: string
}

export function AgentStepList({
  events,
  label = 'Steps',
  live = false,
  emptyLabel = 'Starting',
  className,
}: AgentStepListProps) {
  const rows = agentTimelineRows(events)
  if (!rows.length && !live) return null
  return (
    <ol aria-label={label} className={cn('ob-agent-steps', className)}>
      {rows.map((row) => (
        <li
          key={`${row.step}-${row.label}`}
          className="ob-agent-step"
          data-status={row.status}
        >
          <StepIcon status={row.status} />
          <span>{row.label}</span>
        </li>
      ))}
      {live && rows.length === 0 ? (
        <li className="ob-agent-step" data-status="running">
          <StepIcon status="running" />
          <span>{emptyLabel}</span>
        </li>
      ) : null}
    </ol>
  )
}
