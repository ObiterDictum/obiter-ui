import { Select as BaseSelect } from '@base-ui-components/react/select'
import { useId, type ReactNode } from 'react'
import { CaretDown } from '../icons'
import { cn } from '../lib/cn'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
  options: SelectOption[]
  ariaLabel?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string | null) => void
  placeholder?: string
  label?: ReactNode
  helperText?: ReactNode
  error?: ReactNode
  invalid?: boolean
  id?: string
  name?: string
  disabled?: boolean
  size?: 'default' | 'compact'
  className?: string
}

function optionLabel(options: SelectOption[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value
}

export function Select({
  options,
  ariaLabel,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Select…',
  label,
  helperText,
  error,
  invalid,
  id,
  name,
  disabled,
  size = 'default',
  className,
}: SelectProps) {
  const generatedId = useId()
  const labelId = id ?? `${generatedId}-label`
  const describedById = `${generatedId}-describe`
  const showError = invalid || Boolean(error)
  const describedBy = showError || helperText ? describedById : undefined
  const compact = size === 'compact'
  return (
    <div className={cn('ob-field', compact && 'ob-field--compact', className)}>
      {label ? (
        <span id={labelId} className="ob-field__label">
          {label}
        </span>
      ) : null}
      <BaseSelect.Root
        name={name}
        value={
          value !== undefined
            ? value
            : defaultValue === undefined
              ? null
              : undefined
        }
        defaultValue={defaultValue}
        disabled={disabled}
        onValueChange={(next) => onValueChange?.(next ?? null)}
        items={options}
      >
        <BaseSelect.Trigger
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : (ariaLabel ?? placeholder)}
          aria-invalid={showError || undefined}
          aria-describedby={describedBy}
          className={cn(
            'ob-select-trigger',
            compact && 'ob-select-trigger--compact',
            showError && 'is-invalid',
          )}
        >
          <BaseSelect.Value>
            {(current: string | null) =>
              current ? (
                optionLabel(options, current)
              ) : (
                <span className="ob-select-placeholder">{placeholder}</span>
              )
            }
          </BaseSelect.Value>
          <BaseSelect.Icon className="ob-select-icon">
            <CaretDown
              size={compact ? 12 : 16}
              weight="regular"
              aria-hidden="true"
            />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            sideOffset={8}
            alignItemWithTrigger={false}
            className="ob-select-positioner"
          >
            <BaseSelect.Popup className="ob-select-popup">
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  className="ob-select-item"
                >
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator />
                </BaseSelect.Item>
              ))}
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {showError || helperText ? (
        <p
          id={describedById}
          className={cn('ob-field__hint', showError && 'ob-field__hint--error')}
        >
          {showError ? error : helperText}
        </p>
      ) : null}
    </div>
  )
}
