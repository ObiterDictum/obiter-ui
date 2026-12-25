import { useEffect, useRef } from 'react'
import { Button } from '../../primitives/button'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../primitives/dialog'
import { Skeleton } from '../../primitives/skeleton'
import { formatDate } from './format'
import { getReadableCourtLabel } from './search-helpers'
import type { CaseLawDocumentResponse, JudgmentPreviewTarget } from './types'

export type JudgmentPreviewState =
  | { status: 'idle' | 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; data: CaseLawDocumentResponse }

export interface JudgmentPreviewDialogProps {
  target: JudgmentPreviewTarget | null
  open: boolean
  onOpenChange: (open: boolean) => void
  state?: JudgmentPreviewState
  onRetry?: () => void
  fullPageHref?: string
}

export function JudgmentPreviewDialog({
  target,
  open,
  onOpenChange,
  state = { status: 'idle' },
  onRetry,
  fullPageHref,
}: JudgmentPreviewDialogProps) {
  const highlightedRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (state.status !== 'loaded' || !highlightedRef.current) return
    highlightedRef.current.scrollIntoView?.({
      block: 'center',
      behavior: 'smooth',
    })
  }, [state, target?.paragraphNumber])

  const paragraphs =
    state.status === 'loaded' ? (state.data.document.paragraphs ?? []) : []
  const doc = state.status === 'loaded' ? state.data.document : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="ob-research-judgment-preview-dialog">
        <div className="ob-research-judgment-preview-dialog__head">
          <div className="ob-research-judgment-preview-dialog__title-wrap">
            <DialogTitle>
              {doc?.title ?? target?.title ?? 'Judgment'}
            </DialogTitle>
            <DialogDescription className="ob-research-judgment-preview-dialog__description">
              {(doc?.neutralCitation ?? target?.neutralCitation) ? (
                <span>{doc?.neutralCitation ?? target?.neutralCitation}</span>
              ) : null}
              {doc?.court ? (
                <span>· {getReadableCourtLabel(doc.court)}</span>
              ) : null}
              {doc?.dateDecided ? (
                <span>· {formatDate(doc.dateDecided)}</span>
              ) : null}
              {target?.paragraphNumber ? (
                <span className="ob-research-judgment-preview-dialog__pinpoint">
                  Paragraph [{target.paragraphNumber}]
                </span>
              ) : null}
            </DialogDescription>
          </div>
          <div className="ob-research-judgment-preview-dialog__actions">
            {fullPageHref ? (
              <a
                href={fullPageHref}
                className="ob-research-judgment-preview-dialog__open"
              >
                Open full page
              </a>
            ) : null}
          </div>
          <DialogCloseButton />
        </div>

        <div className="ob-research-judgment-preview-dialog__body">
          {state.status === 'loaded' ? (
            state.data.withdrawn ? (
              <div className="ob-research-judgment-preview-dialog__withdrawn">
                {state.data.withdrawn.message}
              </div>
            ) : paragraphs.length === 0 ? (
              <p className="ob-research-judgment-preview-dialog__state">
                No paragraph text is stored for this judgment.
              </p>
            ) : (
              <div className="ob-research-judgment-preview-dialog__paragraphs">
                {paragraphs.map((paragraph, index) => {
                  const isTarget =
                    target?.paragraphNumber != null &&
                    paragraph.paragraphNumber === target.paragraphNumber
                  return (
                    <div
                      key={`${paragraph.id}-${index}`}
                      ref={isTarget ? highlightedRef : undefined}
                      className={
                        isTarget
                          ? 'ob-research-judgment-preview-dialog__paragraph is-target'
                          : 'ob-research-judgment-preview-dialog__paragraph'
                      }
                    >
                      <span className="ob-research-judgment-preview-dialog__paragraph-number">
                        [{paragraph.label ?? paragraph.paragraphNumber}]
                      </span>
                      <span>{paragraph.text}</span>
                    </div>
                  )
                })}
              </div>
            )
          ) : state.status === 'error' ? (
            <div className="ob-research-judgment-preview-dialog__state">
              <p>This judgment could not be loaded right now.</p>
              {onRetry ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={onRetry}
                >
                  Retry
                </Button>
              ) : null}
            </div>
          ) : (
            <div
              className="ob-research-judgment-preview-dialog__loading"
              aria-busy="true"
            >
              <Skeleton className="ob-research-judgment-preview-dialog__skeleton-title" />
              <Skeleton className="ob-research-judgment-preview-dialog__skeleton-row" />
              <Skeleton className="ob-research-judgment-preview-dialog__skeleton-row" />
              <Skeleton className="ob-research-judgment-preview-dialog__skeleton-row" />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
