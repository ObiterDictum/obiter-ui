import { useRef, type ReactNode, type UIEvent } from 'react'
import { cn } from '../../../lib/cn'
import { PdfDocumentPreview, PdfViewerShell } from './pdf-preview'
import { TextDocumentPages } from './text-pages'
import type {
  CoveredArea,
  Decisions,
  NormalizedRect,
  PdfPageGeometry,
  RedactionDocumentModel,
  RedactionSpan,
  TextPageRange,
} from './types'

export type ReviewViewMode = 'compare' | 'original' | 'redacted'

export interface RedactionDocumentViewerProps {
  document: RedactionDocumentModel
  spans: readonly RedactionSpan[]
  decisions?: Decisions
  areas?: readonly CoveredArea[]
  view: ReviewViewMode
  scale?: number
  pageRanges?: readonly TextPageRange[]
  pages?: readonly PdfPageGeometry[]
  renderPdfPage?: (pageIndex: number, label: string) => ReactNode
  selectedId?: string | null
  areaTool?: boolean
  onSelect: (id: string | null, kind: 'span' | 'area' | null) => void
  onAddArea?: (pageIndex: number, rect: NormalizedRect) => void
  onUpdateArea?: (areaId: string, rect: NormalizedRect) => void
  className?: string
}

const defaultA4: PdfPageGeometry = {
  index: 0,
  widthPt: 595.28,
  heightPt: 841.89,
}

function defaultPages(document: RedactionDocumentModel): PdfPageGeometry[] {
  if (document.pages?.length) return [...document.pages]
  return Array.from(
    { length: Math.max(1, document.pageCount) },
    (_, index) => ({
      ...defaultA4,
      index,
    }),
  )
}

export function RedactionDocumentViewer({
  document,
  spans,
  decisions = {},
  areas = [],
  view,
  scale = 0.82,
  pageRanges,
  pages,
  renderPdfPage,
  selectedId = null,
  areaTool = false,
  onSelect,
  onAddArea,
  onUpdateArea,
  className,
}: RedactionDocumentViewerProps) {
  const leftRef = useRef<HTMLDivElement | null>(null)
  const rightRef = useRef<HTMLDivElement | null>(null)
  const syncing = useRef(false)
  const showOriginal = view === 'original' || view === 'compare'
  const showPreview = view === 'redacted' || view === 'compare'
  const isPdf = document.kind === 'pdf'
  const pageModels = pages ?? defaultPages(document)

  const onPaneScroll =
    (side: 'left' | 'right') => (event: UIEvent<HTMLDivElement>) => {
      if (view !== 'compare') return
      const source = event.currentTarget
      const other = side === 'left' ? rightRef.current : leftRef.current
      if (!other) return
      const sourceMax = Math.max(1, source.scrollHeight - source.clientHeight)
      const otherMax = Math.max(0, other.scrollHeight - other.clientHeight)
      if (syncing.current) return
      syncing.current = true
      other.scrollTop = (source.scrollTop / sourceMax) * otherMax
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          syncing.current = false
        })
      } else {
        syncing.current = false
      }
    }

  const renderPaneContent = (pane: 'original' | 'preview') => {
    if (isPdf) {
      return (
        <PdfViewerShell
          pages={pageModels}
          scale={scale}
          view={pane}
          spans={spans}
          decisions={decisions}
          areas={areas}
          selectedId={selectedId}
          onSelect={(id, kind) => {
            if (!id || !kind) onSelect(null, null)
            else onSelect(id, kind)
          }}
          areaTool={pane === 'original' && areaTool}
          onAddArea={onAddArea}
          onUpdateArea={onUpdateArea}
          renderPage={renderPdfPage}
          labelPrefix={pane === 'original' ? 'Original' : 'Redacted preview'}
        />
      )
    }
    return (
      <TextDocumentPages
        text={document.text ?? ''}
        spans={spans}
        decisions={decisions}
        mode={pane === 'original' ? 'original' : 'preview'}
        pageCount={document.pageCount}
        pageRanges={document.pageRanges ?? pageRanges}
        selectedId={selectedId}
        onSelect={(id) => onSelect(id, 'span')}
        labelPrefix={pane === 'original' ? 'Original' : 'Redacted preview'}
      />
    )
  }

  const pane = (side: 'original' | 'preview', ref: typeof leftRef) => {
    const isOriginal = side === 'original'
    return (
      <section
        className="rd-pane"
        aria-label={
          isOriginal
            ? 'Original document under review'
            : 'Redacted preview document'
        }
      >
        <div className="rd-pane-head">
          <span className="rd-pane-title">
            {isOriginal ? 'Original' : 'Redacted preview'}
          </span>
          <span className="rd-pane-note">
            {isOriginal
              ? 'Unredacted · for authorised reviewers only'
              : 'Preview only · not yet a safe file'}
          </span>
        </div>
        <div
          ref={ref}
          className={cn(
            'rd-pane-scroll',
            isOriginal ? 'rd-original-scroll' : 'rd-preview-scroll',
            isOriginal && areaTool && 'rd-drawing',
          )}
          tabIndex={-1}
          onScroll={onPaneScroll(isOriginal ? 'left' : 'right')}
          onClick={(event) => {
            if (event.target === event.currentTarget) onSelect(null, null)
          }}
        >
          {renderPaneContent(side)}
        </div>
      </section>
    )
  }

  return (
    <div
      className={cn(
        'rd-panes',
        view === 'compare' ? 'rd-panes-split' : 'rd-panes-single',
        className,
      )}
      data-view={view}
    >
      {showOriginal ? pane('original', leftRef) : null}
      {showPreview ? pane('preview', rightRef) : null}
    </div>
  )
}

export interface ExportedDocumentViewProps {
  title?: string
  note?: string
  mode: 'text' | 'pdf'
  text?: string
  pageCount?: number
  renderPage?: (pageIndex: number, pageCount: number) => ReactNode
  className?: string
}

export function ExportedDocumentView({
  title = 'Exported copy',
  note = 'Verified copy · this is the file that leaves your device',
  mode,
  text = '',
  pageCount = 1,
  renderPage,
  className,
}: ExportedDocumentViewProps) {
  return (
    <section
      className={cn('rd-pane rd-exported-pane', className)}
      aria-label={title}
      data-print-copy
    >
      <div className="rd-pane-head">
        <span className="rd-pane-title">{title}</span>
        <span className="rd-pane-note">{note}</span>
      </div>
      <div className="rd-pane-scroll rd-exported-scroll" tabIndex={0}>
        {mode === 'text' ? (
          <div className="rd-pages">
            <section className="rd-page rd-text-page">
              <div className="rd-page-paper rd-text-paper" data-theme="light">
                <pre className="rd-exported-text">{text}</pre>
              </div>
            </section>
          </div>
        ) : (
          <PdfDocumentPreview
            status={{ kind: 'ready', pageCount }}
            pageCount={pageCount}
            renderPage={renderPage}
            ariaLabel="Exported PDF preview"
          />
        )}
      </div>
    </section>
  )
}
