import { useState } from 'react'
import { buttonClassName, Button } from '../../primitives/button'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../primitives/dialog'
import { Skeleton } from '../../primitives/skeleton'
import { cn } from '../../lib/cn'
import type { AuthorityMapState, AuthorityMapTarget } from './types'

export interface AuthorityMapButtonProps {
  target: AuthorityMapTarget
  appearance?: 'button' | 'link'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  state?: AuthorityMapState
  onRetry?: () => void
  fullMapHref?: string
  className?: string
}

export function AuthorityMapButton({
  target,
  appearance = 'button',
  open,
  defaultOpen = false,
  onOpenChange,
  state = { status: 'empty' },
  onRetry,
  fullMapHref,
  className,
}: AuthorityMapButtonProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const dialogOpen = open ?? internalOpen
  function setDialogOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const description = target.citation
    ? `${target.title} (${target.citation})`
    : target.title

  return (
    <>
      {appearance === 'link' ? (
        <button
          type="button"
          className={cn('ob-research-linkbutton', className)}
          onClick={() => setDialogOpen(true)}
        >
          Authority map
        </button>
      ) : (
        <Button
          type="button"
          variant="secondary"
          size="md"
          className={className}
          onClick={() => setDialogOpen(true)}
        >
          Authority map
        </Button>
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent size="lg" className="ob-research-authority-dialog">
          <div className="ob-research-authority-dialog__head">
            <div className="ob-research-authority-dialog__title-wrap">
              <DialogTitle>Authority map</DialogTitle>
              <DialogDescription className="ob-research-authority-dialog__description">
                {description}
              </DialogDescription>
            </div>
            <div className="ob-research-authority-dialog__actions">
              {fullMapHref ? (
                <a
                  href={fullMapHref}
                  className={buttonClassName({
                    variant: 'ghost',
                    size: 'sm',
                  })}
                >
                  Open full map
                </a>
              ) : null}
            </div>
          </div>
          <DialogCloseButton />
          <AuthorityMapBody state={state} onRetry={onRetry} />
        </DialogContent>
      </Dialog>
    </>
  )
}

function AuthorityMapBody({
  state,
  onRetry,
}: {
  state: AuthorityMapState
  onRetry?: () => void
}) {
  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="ob-research-authority-dialog__body" aria-busy="true">
        <Skeleton className="ob-research-authority-dialog__skeleton-title" />
        <Skeleton className="ob-research-authority-dialog__skeleton-body" />
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className="ob-research-authority-dialog__body">
        <p className="ob-research-authority-dialog__text">
          The authority map could not be loaded right now.
        </p>
        {onRetry ? (
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        ) : null}
      </div>
    )
  }
  if (state.status === 'ready') {
    return (
      <div className="ob-research-authority-dialog__body">{state.content}</div>
    )
  }
  return (
    <div className="ob-research-authority-dialog__body">
      <p className="ob-research-authority-dialog__text">
        No verified authority map is recorded for this source yet.
      </p>
    </div>
  )
}
