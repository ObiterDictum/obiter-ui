import { useState, type ReactNode, type RefObject } from 'react'
import { Input } from '../../primitives/input'
import { CheckCircle, Eye, EyeSlash } from '../../icons'

export function ReadOnlyField({
  label,
  value,
  helper,
}: {
  label: string
  value: ReactNode
  helper?: ReactNode
}) {
  return (
    <div className="ob-settings-field">
      <dt className="ob-settings-field__label">{label}</dt>
      <dd className="ob-settings-field__value">
        {value}
        {helper ? (
          <span className="ob-settings-field__helper">{helper}</span>
        ) : null}
      </dd>
    </div>
  )
}

export function SectionHeading({
  id,
  title,
  description,
  level: Heading = 'h2',
}: {
  id: string
  title: string
  description: string
  level?: 'h2' | 'h3' | 'h4'
}) {
  return (
    <div className="ob-settings-heading">
      <Heading id={id} className="ob-settings-heading__title">
        {title}
      </Heading>
      <p className="ob-settings-heading__description">{description}</p>
    </div>
  )
}

export function PasswordField({
  inputRef,
  label,
  autoComplete,
  value,
  onChange,
  helperText,
  id,
}: {
  inputRef?: RefObject<HTMLInputElement | null>
  label: string
  autoComplete: 'current-password' | 'new-password'
  value: string
  onChange: (value: string) => void
  helperText?: string
  id?: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      ref={inputRef}
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      required
      value={value}
      onChange={(event) => onChange(event.target.value)}
      helperText={helperText}
      className="ob-settings-input--large"
      trailing={
        <button
          type="button"
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          aria-pressed={visible}
          onClick={() => setVisible((shown) => !shown)}
          className="ob-settings-visibility"
        >
          {visible ? (
            <EyeSlash size={16} aria-hidden />
          ) : (
            <Eye size={16} aria-hidden />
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
    <p role="status" className="ob-settings-saved">
      <CheckCircle size={12} aria-hidden />
      {message}
    </p>
  )
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <p role="alert" className="ob-settings-error">
      {message}
    </p>
  )
}

export { roleLabel } from './format'
