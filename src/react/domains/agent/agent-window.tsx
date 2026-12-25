import { useEffect, useRef, type ReactNode } from 'react'
import { AgentPresence } from '../../primitives/agent-presence'
import { cn } from '../../lib/cn'
import { MatterTextNote } from './agent-panel-support'
import { AgentTurn, type AgentTurnProps } from './agent-turn'
import type { AgentSessionRun } from './types'

export interface AgentConversationProps {
  sessionId?: string
  title?: string
  titleAs?: 'h1' | 'h2'
  headingAs?: 'h1' | 'h2'
  runs?: readonly AgentSessionRun[]
  activeRunId?: string | null
  loading?: boolean
  error?: string | null
  notFound?: boolean
  notFoundFallback?: ReactNode
  composer?: ReactNode
  headerSlot?: ReactNode
  emptyState?: ReactNode
  turnProps?: Omit<AgentTurnProps, 'run' | 'live'>
  renderTurn?: (run: AgentSessionRun, index: number, live: boolean) => ReactNode
  className?: string
}

export function AgentConversation({
  sessionId,
  title,
  titleAs = 'h1',
  headingAs = 'h1',
  runs = [],
  activeRunId,
  loading = false,
  error,
  notFound = false,
  notFoundFallback,
  composer,
  headerSlot,
  emptyState,
  turnProps,
  renderTurn,
  className,
}: AgentConversationProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const previousCount = useRef(runs.length)
  useEffect(() => {
    if (runs.length > previousCount.current) {
      bottomRef.current?.scrollIntoView?.({ block: 'end' })
    }
    previousCount.current = runs.length
  }, [runs.length])

  if (loading) {
    return (
      <p role="status" className="ob-agent-window__loading">
        Loading conversation…
      </p>
    )
  }
  if (notFound) {
    return (
      <div className="ob-agent-window__not-found">
        {notFoundFallback ?? <p>This conversation could not be found.</p>}
      </div>
    )
  }
  if (error) {
    return (
      <p role="alert" className="ob-agent-window__error">
        {error}
      </p>
    )
  }
  return (
    <div
      className={cn(
        'ob-agent-conversation',
        sessionId && 'ob-agent-conversation--session',
        className,
      )}
    >
      <div className="ob-agent-conversation__turns">
        {headerSlot || title ? (
          <header className="ob-agent-conversation__head">
            {headerSlot}
            {title ? (
              titleAs === 'h2' ? (
                <h2 className="ob-agent-conversation__title">{title}</h2>
              ) : (
                <h1 className="ob-agent-conversation__title">{title}</h1>
              )
            ) : null}
          </header>
        ) : null}
        {runs.length === 0 && emptyState ? emptyState : null}
        {runs.map((run, index) => {
          const live =
            index === runs.length - 1 &&
            (run.status === 'queued' ||
              run.status === 'running' ||
              run.id === activeRunId)
          if (renderTurn) return renderTurn(run, index, live)
          return <AgentTurn key={run.id} run={run} live={live} {...turnProps} />
        })}
      </div>
      <div ref={bottomRef} />
      {composer ? (
        <div
          className={cn(
            'ob-agent-conversation__composer',
            sessionId && 'is-sticky',
          )}
        >
          {composer}
        </div>
      ) : null}
    </div>
  )
}

export interface AgentWindowViewProps {
  sessionId?: string
  title?: string
  titleAs?: 'h1' | 'h2'
  headingAs?: 'h1' | 'h2'
  runs?: readonly AgentSessionRun[]
  activeRunId?: string | null
  loading?: boolean
  error?: string | null
  notFound?: boolean
  notFoundFallback?: ReactNode
  panelToggle?: ReactNode
  privacyNote?: ReactNode
  heading?: string
  subheading?: string
  composer?: ReactNode
  turnProps?: AgentConversationProps['turnProps']
  renderTurn?: AgentConversationProps['renderTurn']
  className?: string
}

export function AgentWindowView({
  sessionId,
  title,
  titleAs = 'h1',
  headingAs = 'h1',
  runs = [],
  activeRunId,
  loading = false,
  error,
  notFound = false,
  notFoundFallback,
  panelToggle,
  privacyNote,
  heading = 'Ask Heilbron about the law of England and Wales',
  subheading = 'Only you can see this conversation. It searches case law and legislation; matter documents are never used.',
  composer,
  turnProps,
  renderTurn,
  className,
}: AgentWindowViewProps) {
  return (
    <div
      className={cn('ob-agent-window', className)}
      data-session={sessionId ? 'open' : 'new'}
    >
      {!sessionId && panelToggle ? (
        <div className="ob-agent-window__toggle">{panelToggle}</div>
      ) : null}
      <div className="ob-agent-window__inner">
        {!sessionId ? (
          <header className="ob-agent-window__empty-head">
            <AgentPresence state="idle" size={14} />
            {headingAs === 'h2' ? (
              <h2 className="ob-agent-window__title">{heading}</h2>
            ) : (
              <h1 className="ob-agent-window__title">{heading}</h1>
            )}
            <p className="ob-agent-window__subtitle">{subheading}</p>
            {privacyNote ?? <MatterTextNote documentAttached={false} lawOnly />}
          </header>
        ) : null}
        <AgentConversation
          sessionId={sessionId}
          title={title}
          titleAs={titleAs}
          runs={runs}
          activeRunId={activeRunId}
          loading={loading}
          error={error}
          notFound={notFound}
          notFoundFallback={notFoundFallback}
          composer={composer}
          turnProps={turnProps}
          renderTurn={renderTurn}
        />
      </div>
    </div>
  )
}
