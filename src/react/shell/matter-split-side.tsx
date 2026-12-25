import type { ReactNode } from 'react'
import { ArrowsLeftRight, X } from '../icons'
import { Skeleton } from '../primitives/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { cn } from '../lib/cn'

export interface MatterSplitSideProps {
  title: string
  versionLabel: string
  readOnlyLabel?: string
  readOnlyDetail?: string
  onSwap?: () => void
  onClose: () => void
  loading?: boolean
  emptyMessage?: string
  children?: ReactNode
  className?: string
}

export function MatterSplitSide({
  title,
  versionLabel,
  readOnlyLabel = 'Read only',
  readOnlyDetail,
  onSwap,
  onClose,
  loading = false,
  emptyMessage = 'Open a document to the side to compare it here.',
  children,
  className,
}: MatterSplitSideProps) {
  return (
    <section
      aria-label={`${title}, read only`}
      className={cn('ob-shell-split-side', className)}
    >
      <header className="ob-shell-split-side__head">
        <h1 className="ob-shell-split-side__title" title={title}>
          {title}
        </h1>
        <div className="ob-shell-split-side__actions">
          <Tooltip>
            <TooltipTrigger
              render={
                <span tabIndex={0} className="ob-shell-split-side__readonly" />
              }
            >
              {readOnlyLabel}
            </TooltipTrigger>
            <TooltipContent>
              {readOnlyDetail ??
                `This view is not editable. It shows ${versionLabel}.`}
            </TooltipContent>
          </Tooltip>
          <button
            type="button"
            aria-label="Swap sides"
            title="Make this the document you edit"
            onClick={onSwap}
            className="ob-shell-split-side__button"
          >
            <ArrowsLeftRight size={16} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Close split view"
            onClick={onClose}
            className="ob-shell-split-side__button"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      </header>
      <div className="ob-shell-split-side__body">
        {loading ? (
          <Skeleton className="ob-shell-split-side__skeleton" />
        ) : children != null ? (
          children
        ) : (
          <p className="ob-shell-split-side__placeholder">{emptyMessage}</p>
        )}
      </div>
    </section>
  )
}
