import type { HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export function KeyboardHint({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return <kbd className={cn('ob-kbd', className)} {...props} />
}
