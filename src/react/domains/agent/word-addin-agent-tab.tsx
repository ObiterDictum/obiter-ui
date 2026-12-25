import { useId } from 'react'
import { Button } from '../../primitives/button'
import type { AgentProposedEdit, AgentWordAddinMessage } from './types'

export interface WordAddinAgentTabProps {
  matterId?: string
  prompt: string
  onPromptChange: (value: string) => void
  messages: readonly AgentWordAddinMessage[]
  busy?: boolean
  error?: string | null
  applyingKey?: string | null
  appliedKeys?: Readonly<Record<string, boolean>>
  wordAvailable?: boolean
  onAsk: () => void
  onApplyEdit?: (
    messageId: string,
    index: number,
    edit: AgentProposedEdit,
  ) => void
  onApplyAll?: (messageId: string, edits: readonly AgentProposedEdit[]) => void
  onJumpToClause?: (edit: AgentProposedEdit) => void
  className?: string
}

export function WordAddinAgentTab({
  matterId,
  prompt,
  onPromptChange,
  messages,
  busy = false,
  error,
  applyingKey = null,
  appliedKeys = {},
  wordAvailable = true,
  onAsk,
  onApplyEdit,
  onApplyAll,
  onJumpToClause,
  className,
}: WordAddinAgentTabProps) {
  const id = useId()
  return (
    <section
      aria-label="Agent"
      className={className ? `ob-agent-word ${className}` : 'ob-agent-word'}
    >
      <label htmlFor={id} className="ob-agent-word__label">
        <span>Ask Obiter Agent about the selected clause</span>
        <textarea
          id={id}
          rows={3}
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder="e.g. Tighten the indemnity cap to 12 months' fees and add a carve-out for fraud."
          className="ob-agent-word__textarea"
        />
      </label>

      <Button
        size="sm"
        variant="primary"
        disabled={busy || !matterId || prompt.trim().length === 0}
        onClick={onAsk}
      >
        {busy ? 'Drafting suggestion…' : 'Ask Agent'}
      </Button>

      {error ? (
        <p role="alert" className="ob-agent-word__error">
          {error}
        </p>
      ) : null}

      <div className="ob-agent-word__messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === 'user'
                ? 'ob-agent-word__message ob-agent-word__message--user'
                : 'ob-agent-word__message ob-agent-word__message--assistant'
            }
          >
            <p className="ob-agent-word__text">{message.text}</p>

            {message.edits.length > 1 ? (
              <Button
                size="sm"
                variant="primary"
                disabled={applyingKey !== null || !wordAvailable}
                onClick={() => onApplyAll?.(message.id, message.edits)}
              >
                {applyingKey === `all:${message.id}`
                  ? 'Applying all…'
                  : `Apply all (${message.edits.length}) as tracked changes`}
              </Button>
            ) : null}

            {message.edits.map((edit, index) => {
              const editKey = `${message.id}:${index}`
              const applied = Boolean(appliedKeys[editKey])
              return (
                <div key={editKey} className="ob-agent-word__edit">
                  <p className="ob-agent-word__edit-title">
                    {`Proposed redline ${message.edits.length > 1 ? index + 1 : ''}`}
                  </p>
                  <p className="ob-agent-word__old">{edit.searchText}</p>
                  <p className="ob-agent-word__new">{edit.replacementText}</p>
                  <div className="ob-agent-word__actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={
                        applied || applyingKey !== null || !wordAvailable
                      }
                      onClick={() => onApplyEdit?.(message.id, index, edit)}
                    >
                      {applied
                        ? 'Applied'
                        : applyingKey === editKey
                          ? 'Applying…'
                          : 'Apply as tracked change'}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!wordAvailable}
                      onClick={() => onJumpToClause?.(edit)}
                    >
                      Jump to clause
                    </Button>
                  </div>
                  {applied ? (
                    <p className="ob-agent-word__applied">
                      Applied as a native Word tracked change.
                    </p>
                  ) : null}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
