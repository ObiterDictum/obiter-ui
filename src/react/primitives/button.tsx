import { Button as BaseButton } from '@base-ui-components/react/button'
import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react'
import { CircleNotch } from '../icons/shell'
import { cn } from '../lib/cn'

type BaseButtonRender = ComponentPropsWithoutRef<typeof BaseButton>['render']

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends Omit<
  ComponentPropsWithoutRef<'button'>,
  'type' | 'ref'
> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  iconStart?: ReactNode
  iconEnd?: ReactNode
  type?: 'button' | 'submit' | 'reset'
  ref?: Ref<HTMLButtonElement>
  render?: BaseButtonRender
  nativeButton?: boolean
}

const variantClasses = {
  primary: 'ob-btn--primary',
  secondary: 'ob-btn--secondary',
  ghost: 'ob-btn--ghost',
  danger: 'ob-btn--danger',
} satisfies Record<ButtonVariant, string>

const sizeClasses = {
  sm: 'ob-btn--sm',
  md: 'ob-btn--md',
  lg: 'ob-btn--lg',
} satisfies Record<ButtonSize, string>

export function buttonClassName({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  className?: string
} = {}) {
  return cn(
    'ob-btn',
    variantClasses[variant],
    sizeClasses[size],
    loading ? 'is-loading' : undefined,
    className,
  )
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  iconStart,
  iconEnd,
  className,
  disabled,
  render,
  nativeButton = true,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      nativeButton={nativeButton}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      type={nativeButton ? type : undefined}
      className={buttonClassName({ variant, size, loading, className })}
      render={render}
      {...props}
    >
      {loading ? (
        <CircleNotch size={16} className="ob-spin" aria-hidden="true" />
      ) : (
        iconStart
      )}
      {children}
      {iconEnd}
    </BaseButton>
  )
}
