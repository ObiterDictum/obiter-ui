import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export function cardClassName({
  interactive = false,
  selected = false,
  className,
}: {
  interactive?: boolean
  selected?: boolean
  className?: string
} = {}) {
  return cn(
    'ob-card',
    interactive && 'ob-card--interactive',
    selected && 'ob-card--selected',
    className,
  )
}

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cardClassName({ className })} {...props} />
}

export function CardHead({
  title,
  titleId,
  children,
  className,
}: {
  title: ReactNode
  titleId?: string
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('ob-card__head', className)}>
      <h2 id={titleId} className="ob-card__title">
        {title}
      </h2>
      {children}
    </div>
  )
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <div className={cn('ob-card__body', className)} {...props} />
}

export function CardFoot({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <div className={cn('ob-card__foot', className)} {...props} />
}
