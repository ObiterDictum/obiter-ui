import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '../lib/cn'

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'children'
> {
  label?: ReactNode
  helperText?: ReactNode
  error?: ReactNode
  invalid?: boolean
  trailing?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function Input({
  label,
  helperText,
  error,
  invalid,
  trailing,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const describedById = `${inputId}-describe`
  const showError = invalid || Boolean(error)
  const describedBy = showError || helperText ? describedById : undefined
  return (
    <div className="ob-field">
      {label ? (
        <label htmlFor={inputId} className="ob-field__label">
          {label}
        </label>
      ) : null}
      <div className="ob-field__control">
        <input
          {...props}
          id={inputId}
          aria-invalid={showError || undefined}
          aria-describedby={describedBy}
          className={cn(
            'ob-input',
            showError && 'is-invalid',
            trailing && 'has-trailing',
            className,
          )}
        />
        {trailing ? <div className="ob-field__trailing">{trailing}</div> : null}
      </div>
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
