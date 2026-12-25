import { Plus } from '../../icons'
import type { AgentConversationSummary } from './types'

export const AGENT_CONVERSATION_GROUPS = [
  'Today',
  'Previous 7 days',
  'Older',
] as const

export type AgentConversationGroup = (typeof AGENT_CONVERSATION_GROUPS)[number]

export function relativeTime(value: string, now: number = Date.now()): string {
  const timestamp = Date.parse(value)
  if (Number.isNaN(timestamp)) return ''
  const minutes = Math.max(0, Math.floor((now - timestamp) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / 1440)}d ago`
}

export function groupConversationSummaries(
  sessions: readonly AgentConversationSummary[],
  now: number = Date.now(),
): Array<{
  group: AgentConversationGroup
  sessions: AgentConversationSummary[]
}> {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const buckets = new Map<AgentConversationGroup, AgentConversationSummary[]>()
  for (const group of AGENT_CONVERSATION_GROUPS) buckets.set(group, [])
  for (const session of sessions) {
    const timestamp = Date.parse(session.updatedAt)
    const age = Number.isNaN(timestamp)
      ? Number.POSITIVE_INFINITY
      : today.getTime() - timestamp
    const group: AgentConversationGroup =
      age <= 0 ? 'Today' : age < 7 * 86400000 ? 'Previous 7 days' : 'Older'
    buckets.get(group)?.push(session)
  }
  return AGENT_CONVERSATION_GROUPS.map((group) => ({
    group,
    sessions: buckets.get(group) ?? [],
  })).filter((section) => section.sessions.length > 0)
}

export interface AgentContentsProps {
  sessions?: readonly AgentConversationSummary[]
  activeSessionId?: string | null
  loading?: boolean
  error?: string | null
  now?: number
  newConversationHref?: string
  onNewConversation?: () => void
  hrefForSession?: (id: string) => string
  onSelectSession?: (id: string) => void
  emptyLabel?: string
  className?: string
}

export function AgentContents({
  sessions = [],
  activeSessionId,
  loading = false,
  error,
  now = Date.now(),
  newConversationHref = '#agent',
  onNewConversation,
  hrefForSession = (id) => `#agent-session-${id}`,
  onSelectSession,
  emptyLabel = 'No conversations yet.',
  className,
}: AgentContentsProps) {
  const groups = groupConversationSummaries(sessions, now)
  return (
    <nav
      aria-label="Conversations"
      className={
        className ? `ob-agent-contents ${className}` : 'ob-agent-contents'
      }
    >
      <a
        href={newConversationHref}
        className="ob-agent-contents__new"
        onClick={(event) => {
          if (onNewConversation) {
            event.preventDefault()
            onNewConversation()
          }
        }}
      >
        <Plus size={14} aria-hidden="true" />
        New conversation
      </a>
      {loading ? (
        <p className="ob-agent-contents__loading" role="status">
          Loading conversations…
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="ob-agent-contents__error">
          {error}
        </p>
      ) : null}
      {!loading && !error && groups.length === 0 ? (
        <p className="ob-agent-contents__empty">{emptyLabel}</p>
      ) : null}
      {groups.map((section) => (
        <section key={section.group} className="ob-agent-contents__group">
          <h2>{section.group}</h2>
          {section.sessions.map((session) => {
            const current = activeSessionId === session.id
            return (
              <a
                key={session.id}
                href={hrefForSession(session.id)}
                aria-current={current ? 'page' : undefined}
                className={
                  current
                    ? 'ob-agent-contents__row is-current'
                    : 'ob-agent-contents__row'
                }
                onClick={(event) => {
                  if (onSelectSession) {
                    event.preventDefault()
                    onSelectSession(session.id)
                  }
                }}
              >
                <span className="ob-agent-contents__title">
                  {session.title}
                </span>
                <time
                  dateTime={session.updatedAt}
                  className="ob-agent-contents__time"
                >
                  {relativeTime(session.updatedAt, now)}
                </time>
              </a>
            )
          })}
        </section>
      ))}
    </nav>
  )
}
