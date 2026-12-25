import type { HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export function PageContainer({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('ob-page-container', className)} {...props} />
}
