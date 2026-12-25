import {
  useId,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../lib/cn'

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'children'
> {
  label?: ReactNode
  helperText?: ReactNode
  error?: ReactNode
  invalid?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({
  label,
  helperText,
  error,
  invalid,
  id,
  className,
  ...props
}: TextareaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const describedById = `${textareaId}-describe`
  const showError = invalid || Boolean(error)
  const describedBy = showError || helperText ? describedById : undefined
  return (
    <div className="ob-field">
      {label ? (
        <label htmlFor={textareaId} className="ob-field__label">
          {label}
        </label>
      ) : null}
      <textarea
        {...props}
        id={textareaId}
        aria-invalid={showError || undefined}
        aria-describedby={describedBy}
        className={cn(
          'ob-input',
          'ob-textarea',
          showError && 'is-invalid',
          className,
        )}
      />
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
