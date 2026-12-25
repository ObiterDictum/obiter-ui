import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface SegmentedControlOption<T extends string = string> {
  value: T
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
  count?: number | string
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedControlOption<T>[]
  value: T
  onValueChange: (value: T) => void
  label: string
  size?: 'sm' | 'md'
  controls?: (value: T) => string | undefined
  className?: string
  id?: string
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onValueChange,
  label,
  size = 'md',
  controls,
  className,
  id,
}: SegmentedControlProps<T>) {
  const generatedId = useId()
  const rootId = id ?? generatedId
  const refs = useRef(new Map<T, HTMLButtonElement>())

  const select = (next: T, focus: boolean) => {
    onValueChange(next)
    if (focus) refs.current.get(next)?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return
    }
    const enabled = options.filter((option) => !option.disabled)
    if (enabled.length === 0) return
    event.preventDefault()
    const index = enabled.findIndex((option) => option.value === value)
    let nextIndex = index
    if (event.key === 'ArrowRight')
      nextIndex = (index + 1 + enabled.length) % enabled.length
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + enabled.length) % enabled.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = enabled.length - 1
    const target = enabled[nextIndex]
    if (target) select(target.value, true)
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('ob-seg', size === 'sm' && 'ob-seg--sm', className)}
      onKeyDown={onKeyDown}
    >
      {options.map((option) => {
        const selected = option.value === value
        const panelId = controls?.(option.value)
        return (
          <button
            key={option.value}
            ref={(node) => {
              if (node) refs.current.set(option.value, node)
              else refs.current.delete(option.value)
            }}
            type="button"
            role="tab"
            id={`${rootId}-${option.value}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            disabled={option.disabled}
            className={cn('ob-seg-item', selected && 'is-active')}
            onClick={() => select(option.value, false)}
          >
            {option.icon}
            <span>{option.label}</span>
            {option.count !== undefined ? (
              <span className="ob-seg-count">{option.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
