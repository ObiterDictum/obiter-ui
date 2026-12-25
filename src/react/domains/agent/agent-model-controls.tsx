import { Fragment, useState, type KeyboardEvent } from 'react'
import { CaretDown, Check } from '../../icons'
import { cn } from '../../lib/cn'
import { Badge } from '../../primitives/badge'
import {
  Popover,
  PopoverPortal,
  PopoverPopup,
  PopoverPositioner,
  PopoverTrigger,
} from '../../primitives/popover'
import {
  offersThinking,
  shortModelLabel,
  thinkingForModel,
  thinkingPillLabel,
} from './agent-models'
import { ThinkingChoice } from './agent-thinking-choice'
import type { AgentAvailableModel, AgentThinkingLevel } from './types'

function sortModels(
  models: readonly AgentAvailableModel[],
): AgentAvailableModel[] {
  return [...models].sort((a, b) =>
    a.group === 'Obiter'
      ? -1
      : b.group === 'Obiter'
        ? 1
        : (a.group ?? 'Anthropic').localeCompare(b.group ?? 'Anthropic'),
  )
}

export interface AgentModelControlsProps {
  models: readonly AgentAvailableModel[]
  model: AgentAvailableModel
  thinking: AgentThinkingLevel
  disabled?: boolean
  compact?: boolean
  onChange: (model: string, thinking: AgentThinkingLevel) => void
}

export function AgentModelControls({
  models,
  model,
  thinking,
  disabled = false,
  compact = false,
  onChange,
}: AgentModelControlsProps) {
  const [open, setOpen] = useState(false)
  const ordered = sortModels(models)

  function moveRadio(event: KeyboardEvent<HTMLDivElement>) {
    if (
      ![
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
      ].includes(event.key)
    )
      return
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="radio"]:not([disabled])',
      ),
    )
    if (!buttons.length) return
    event.preventDefault()
    const currentIndex = buttons.findIndex(
      (button) => button.getAttribute('aria-checked') === 'true',
    )
    let nextIndex = currentIndex < 0 ? 0 : currentIndex
    if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = buttons.length - 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length
    else nextIndex = (currentIndex + 1) % buttons.length
    const next = buttons[nextIndex]
    const optionId = next?.dataset.modelId
    const option = ordered.find((item) => item.id === optionId)
    if (next && option) {
      next.focus()
      onChange(option.id, thinkingForModel(option, thinking))
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        aria-label={`${shortModelLabel(model.label)} · ${thinkingPillLabel(thinking)}`}
        className={cn(
          'ob-agent-model__trigger',
          compact && 'ob-agent-model__trigger--compact',
        )}
      >
        <span className="ob-agent-model__trigger-label">
          {shortModelLabel(model.label)} · {thinkingPillLabel(thinking)}
        </span>
        {model.provider === 'ollama' ? (
          <Badge tone="success" className="ob-agent-model__local">
            Local
          </Badge>
        ) : null}
        <CaretDown size={12} aria-hidden="true" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="start" sideOffset={8}>
          <PopoverPopup
            aria-label="Model and thinking"
            className="ob-agent-model__popup"
          >
            <div
              role="radiogroup"
              aria-label="Model"
              className="ob-agent-model__list"
              onKeyDown={moveRadio}
            >
              {ordered.map((option, index, list) => {
                const selected = option.id === model.id
                return (
                  <Fragment key={option.id}>
                    {index === 0 || list[index - 1]?.group !== option.group ? (
                      <span className="ob-agent-model__group">
                        {option.group ?? 'Anthropic'}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      data-model-id={option.id}
                      onClick={() => {
                        onChange(option.id, thinkingForModel(option, thinking))
                        setOpen(false)
                      }}
                      className={cn(
                        'ob-agent-model__option',
                        selected && 'is-selected',
                      )}
                    >
                      <span className="ob-agent-model__option-text">
                        <span className="ob-agent-model__option-name">
                          <span>{shortModelLabel(option.label)}</span>
                          {option.provider === 'ollama' ? (
                            <Badge
                              tone="success"
                              className="ob-agent-model__local"
                            >
                              Local
                            </Badge>
                          ) : null}
                        </span>
                        {option.description !== option.group ? (
                          <span className="ob-agent-model__option-description">
                            {option.description}
                          </span>
                        ) : null}
                      </span>
                      {selected ? (
                        <Check
                          size={14}
                          weight="bold"
                          aria-hidden="true"
                          className="ob-agent-model__check"
                        />
                      ) : null}
                    </button>
                  </Fragment>
                )
              })}
            </div>
            {offersThinking(model) ? (
              <>
                <span aria-hidden="true" className="ob-agent-model__divider" />
                <div className="ob-agent-model__thinking-row">
                  <span className="ob-agent-model__thinking-label">
                    Thinking
                  </span>
                  <ThinkingChoice
                    label="Thinking"
                    className="ob-agent-model__thinking"
                    levels={model.thinkingLevels}
                    value={thinking}
                    onChange={(level) => onChange(model.id, level)}
                  />
                </div>
              </>
            ) : null}
          </PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  )
}
