import type { KeyboardEvent } from 'react'
import { cn } from '../../lib/cn'
import { thinkingName } from './agent-models'
import type { AgentThinkingLevel } from './types'

export interface ThinkingChoiceProps {
  label: string
  levels: readonly AgentThinkingLevel[]
  value: AgentThinkingLevel
  disabled?: boolean
  className?: string
  onChange: (level: AgentThinkingLevel) => void
}

export function ThinkingChoice({
  label,
  levels,
  value,
  disabled = false,
  className,
  onChange,
}: ThinkingChoiceProps) {
  function move(event: KeyboardEvent<HTMLDivElement>) {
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
    const level = next?.dataset.level as AgentThinkingLevel | undefined
    if (next && level) {
      next.focus()
      onChange(level)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('ob-agent-thinking', className)}
      onKeyDown={move}
    >
      {levels.map((level) => (
        <button
          key={level}
          type="button"
          role="radio"
          aria-checked={level === value}
          data-level={level}
          disabled={disabled}
          onClick={() => onChange(level)}
          className={cn(
            'ob-agent-thinking__option',
            level === value && 'is-active',
          )}
        >
          {thinkingName(level)}
        </button>
      ))}
    </div>
  )
}
