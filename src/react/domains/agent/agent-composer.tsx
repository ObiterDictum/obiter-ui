import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { ArrowRight, CircleNotch, ShieldCheck } from '../../icons'
import { cn } from '../../lib/cn'
import { AgentModelControls } from './agent-model-controls'
import { DocumentChip, MatterChip } from './agent-panel-support'
import type { AgentAvailableModel, AgentThinkingLevel } from './types'

export const AGENT_GOAL_MAX_LENGTH = 2000

const DEFAULT_STARTERS = [
  'What are the elements of negligence?',
  'Explain the test for judicial review.',
  'When can a contract be frustrated?',
] as const

export interface AgentComposerSubmit {
  text: string
  model?: string
  thinking: AgentThinkingLevel
  safeEgress: boolean
}

export interface AgentComposerProps {
  models: readonly AgentAvailableModel[]
  modelId?: string
  defaultModelId?: string
  thinking?: AgentThinkingLevel
  defaultThinking?: AgentThinkingLevel
  onModelChange?: (modelId: string, thinking: AgentThinkingLevel) => void
  safeEgress?: boolean
  defaultSafeEgress?: boolean
  onSafeEgressChange?: (enabled: boolean) => void
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (payload: AgentComposerSubmit) => void
  live?: boolean
  busy?: boolean
  disabled?: boolean
  modelsLoading?: boolean
  modelsError?: string | null
  error?: string | null
  conflict?: boolean
  matterId?: string | null
  matterName?: string
  attachedDocumentName?: string
  onRemoveDocument?: () => void
  showStarters?: boolean
  starters?: readonly string[]
  placeholder?: string
  className?: string
}

export function AgentComposer({
  models,
  modelId,
  defaultModelId,
  thinking,
  defaultThinking,
  onModelChange,
  safeEgress,
  defaultSafeEgress = true,
  onSafeEgressChange,
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  live = false,
  busy = false,
  disabled = false,
  modelsLoading = false,
  modelsError,
  error,
  conflict = false,
  matterId = null,
  matterName,
  attachedDocumentName,
  onRemoveDocument,
  showStarters = false,
  starters = DEFAULT_STARTERS,
  placeholder,
  className,
}: AgentComposerProps) {
  const id = useId()
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const [internalText, setInternalText] = useState(defaultValue)
  const [modelSelection, setModelSelection] = useState<string | null>(
    defaultModelId ?? null,
  )
  const [thinkingSelection, setThinkingSelection] = useState<
    AgentThinkingLevel | undefined
  >(defaultThinking)
  const [internalSafeEgress, setInternalSafeEgress] =
    useState(defaultSafeEgress)

  const message = value ?? internalText
  const currentModelId = modelId ?? modelSelection ?? models[0]?.id
  const model = models.find((item) => item.id === currentModelId) ?? models[0]
  const preferredThinking =
    thinking ?? thinkingSelection ?? model?.defaultThinking ?? 'off'
  const currentThinking: AgentThinkingLevel =
    model && model.thinkingLevels.includes(preferredThinking)
      ? preferredThinking
      : (model?.defaultThinking ?? 'off')
  const currentSafeEgress = safeEgress ?? internalSafeEgress
  const inputDisabled = disabled || live || busy
  const unavailable = modelsLoading || !model

  function updateMessage(next: string) {
    if (value === undefined) setInternalText(next)
    onValueChange?.(next)
  }

  function updateModel(nextModelId: string, nextThinking: AgentThinkingLevel) {
    if (modelId === undefined) setModelSelection(nextModelId)
    if (thinking === undefined) setThinkingSelection(nextThinking)
    onModelChange?.(nextModelId, nextThinking)
  }

  function updateSafeEgress(next: boolean) {
    if (safeEgress === undefined) setInternalSafeEgress(next)
    onSafeEgressChange?.(next)
  }

  useEffect(() => {
    const node = textareaRef.current
    if (!node) return
    node.style.height = 'auto'
    if (node.scrollHeight > 0) {
      node.style.height = `${Math.min(node.scrollHeight, 192)}px`
    }
  }, [message])

  function submit() {
    const text = message.trim()
    if (inputDisabled || unavailable || !text) return
    onSubmit?.({
      text,
      model: model?.id,
      thinking: currentThinking,
      safeEgress: currentSafeEgress,
    })
    if (value === undefined) setInternalText('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      submit()
    }
  }

  const errorMessage = conflict
    ? 'An answer is already in progress. Wait for it to finish, then try again.'
    : error
  const resolvedPlaceholder =
    placeholder ??
    (matterId ? 'Ask about this matter…' : 'Ask about case law or legislation…')

  return (
    <div className={cn('ob-agent-composer', className)}>
      {matterName || attachedDocumentName ? (
        <div
          className="ob-agent-composer__scope"
          role="group"
          aria-label="Scope"
        >
          {matterName ? <MatterChip matterName={matterName} /> : null}
          {attachedDocumentName ? (
            <DocumentChip
              documentName={attachedDocumentName}
              onRemove={onRemoveDocument}
            />
          ) : null}
        </div>
      ) : null}
      <form className="ob-agent-composer__form" onSubmit={handleSubmit}>
        <label htmlFor={id} className="ob-sr">
          Message
        </label>
        <textarea
          id={id}
          ref={textareaRef}
          rows={1}
          maxLength={AGENT_GOAL_MAX_LENGTH}
          placeholder={resolvedPlaceholder}
          value={message}
          disabled={inputDisabled}
          aria-describedby={live ? `${id}-reason` : undefined}
          aria-invalid={errorMessage ? true : undefined}
          onChange={(event) => updateMessage(event.target.value)}
          onKeyDown={handleKeyDown}
          className="ob-agent-composer__input"
        />
        <div className="ob-agent-composer__row">
          {model ? (
            <div className="ob-agent-composer__controls">
              <AgentModelControls
                models={models}
                model={model}
                thinking={currentThinking}
                disabled={inputDisabled}
                compact={matterId !== null}
                onChange={updateModel}
              />
              <button
                type="button"
                aria-pressed={currentSafeEgress}
                disabled={inputDisabled}
                title={
                  currentSafeEgress
                    ? 'Safe mode on: replaces names, organisations, addresses, contacts and IDs locally before sending to the model.'
                    : 'Safe mode off: sends text directly to the selected model without local anonymisation.'
                }
                onClick={() => updateSafeEgress(!currentSafeEgress)}
                className={cn(
                  'ob-agent-composer__safe',
                  currentSafeEgress && 'is-on',
                )}
              >
                <ShieldCheck size={12} aria-hidden="true" />
                <span>{currentSafeEgress ? 'Safe' : 'Safe off'}</span>
              </button>
            </div>
          ) : (
            <p className="ob-agent-composer__unavailable">
              {modelsLoading
                ? 'Loading models…'
                : modelsError
                  ? modelsError
                  : 'Set up a model and API key in Settings → Agent.'}
            </p>
          )}
          <div className="ob-agent-composer__send-row">
            {live ? (
              <p
                id={`${id}-reason`}
                className={
                  matterId !== null ? 'ob-sr' : 'ob-agent-composer__reason'
                }
              >
                Wait for the current answer before sending another message.
              </p>
            ) : null}
            <button
              type="submit"
              aria-label="Send"
              disabled={inputDisabled || unavailable || !message.trim()}
              className="ob-agent-composer__send"
            >
              {busy || live ? (
                <CircleNotch size={16} aria-hidden="true" className="ob-spin" />
              ) : (
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="ob-agent-composer__send-icon"
                />
              )}
            </button>
          </div>
        </div>
        {errorMessage ? (
          <p role="alert" className="ob-agent-composer__error">
            {errorMessage}
          </p>
        ) : null}
      </form>
      {showStarters ? (
        <div className="ob-agent-composer__starters">
          {starters.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => updateMessage(prompt)}
              className="ob-agent-composer__starter"
            >
              {prompt}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
