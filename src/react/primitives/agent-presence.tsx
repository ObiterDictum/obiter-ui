import type { HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type AgentPresenceState =
  'idle' | 'thinking' | 'working' | 'needs_approval' | 'done' | 'stuck'

const stateWords = {
  idle: 'idle',
  thinking: 'thinking',
  working: 'working',
  needs_approval: 'needs approval',
  done: 'done',
  stuck: 'stuck',
} satisfies Record<AgentPresenceState, string>

export interface AgentPresenceProps {
  state: AgentPresenceState
  size?: number
  label?: string
  live?: boolean
  className?: string
}

export function AgentPresence({
  state,
  size = 10,
  label = `Heilbron, ${stateWords[state]}`,
  live = true,
  className,
}: AgentPresenceProps) {
  return (
    <span
      role="img"
      aria-label={label}
      style={{ width: size, height: size }}
      data-state={state}
      className={cn(
        'agent-presence',
        `agent-presence--${state}`,
        live ? 'agent-presence--live' : 'agent-presence--still',
        className,
      )}
    />
  )
}
