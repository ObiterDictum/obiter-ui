import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface ContentFrameProps {
  children: ReactNode
  className?: string
}

export function ContentFrame({ children, className }: ContentFrameProps) {
  return <div className={cn('ob-content-frame', className)}>{children}</div>
}
