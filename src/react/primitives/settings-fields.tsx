import {
  useId,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { CheckCircle, Eye, EyeSlash } from '../icons'
import { cn } from '../lib/cn'
import { Input } from './input'

export interface FieldRowProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  label: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: ReactNode
  children: ReactNode
}

export function FieldRow({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
  ...props
}: FieldRowProps) {
  return (
    <div className={cn('ob-field-row', className)} {...props}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="ob-field-row__label">
          {label}
        </label>
      ) : (
        <span className="ob-field-row__label">{label}</span>
      )}
      <div className="ob-field-row__control">{children}</div>
      {error || hint ? (
        <p className={cn('ob-field__hint', error && 'ob-field__hint--error')}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  )
}

export interface ReadOnlyFieldProps {
  label: string
  value: ReactNode
  helper?: ReactNode
  className?: string
}

export function ReadOnlyField({
  label,
  value,
  helper,
  className,
}: ReadOnlyFieldProps) {
  return (
    <div className={cn('ob-readonly-field', className)}>
      <dt className="ob-readonly-field__label">{label}</dt>
      <dd className="ob-readonly-field__value">
        {value}
        {helper ? (
          <span className="ob-readonly-field__helper">{helper}</span>
        ) : null}
      </dd>
    </div>
  )
}

export interface SectionHeadingProps {
  id: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  level?: 'h2' | 'h3'
  className?: string
}

export function SectionHeading({
  id,
  title,
  description,
  actions,
  level: Heading = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('ob-section-heading', className)}>
      <div className="ob-section-heading__text">
        <Heading id={id} className="ob-section-heading__title">
          {title}
        </Heading>
        {description ? (
          <p className="ob-section-heading__description">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="ob-section-heading__actions">{actions}</div>
      ) : null}
    </div>
  )
}

export interface PasswordFieldProps {
  inputRef?: Ref<HTMLInputElement>
  label: string
  autoComplete?: 'current-password' | 'new-password' | 'off'
  value: string
  onChange: (value: string) => void
  helperText?: ReactNode
  error?: ReactNode
  invalid?: boolean
  className?: string
  id?: string
  name?: string
  autoFocus?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

export function PasswordField({
  inputRef,
  label,
  autoComplete = 'current-password',
  value,
  onChange,
  helperText,
  error,
  invalid,
  className,
  id,
  name,
  autoFocus,
  disabled,
  readOnly,
  required = true,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      ref={inputRef}
      id={id}
      name={name}
      label={label}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      className={className}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      helperText={helperText}
      error={error}
      invalid={invalid}
      trailing={
        <button
          type="button"
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((shown) => !shown)}
          className="ob-password-toggle"
        >
          {visible ? (
            <EyeSlash size={16} aria-hidden="true" />
          ) : (
            <Eye size={16} aria-hidden="true" />
          )}
        </button>
      }
    />
  )
}

export function SavedNotice({
  message,
  show,
}: {
  message: string
  show: boolean
}) {
  if (!show) return null
  return (
    <p role="status" className="ob-saved-notice">
      <CheckCircle size={12} aria-hidden="true" />
      {message}
    </p>
  )
}
