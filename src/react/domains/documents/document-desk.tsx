import type { ReactNode } from 'react'
import { Badge } from '../../primitives/badge'
import { Notice } from '../../primitives/notice'
import { Skeleton } from '../../primitives/skeleton'
import { DocumentSheet } from '../../primitives/document-sheet'
import { cn } from '../../lib/cn'
import { FileText, Warning } from '../../icons'

export interface DocumentDeskProps {
  title: string
  meta?: ReactNode
  fileName?: string
  versionLabel?: string
  kind?: 'pdf' | 'docx' | 'text'
  toolbar?: ReactNode
  banner?: ReactNode
  presence?: ReactNode
  side?: ReactNode
  ruler?: boolean
  status?: 'ready' | 'loading' | 'error' | 'unsupported'
  error?: string
  loadingLabel?: string
  titleAs?: 'h2' | 'h3' | 'p'
  documentLabel?: string
  children?: ReactNode
  className?: string
}

function Ruler() {
  return (
    <div className="ob-doc-ruler" aria-hidden="true">
      {Array.from({ length: 13 }, (_, index) => (
        <span
          key={index}
          className="ob-doc-ruler__tick"
          style={{ left: `${String((index / 12) * 100)}%` }}
        />
      ))}
    </div>
  )
}

export function DocumentDesk({
  title,
  meta,
  fileName,
  versionLabel,
  kind = 'docx',
  toolbar,
  banner,
  presence,
  side,
  ruler = true,
  status = 'ready',
  error = 'This document could not be loaded.',
  loadingLabel = 'Loading the document…',
  titleAs = 'h3',
  documentLabel,
  children,
  className,
}: DocumentDeskProps) {
  const Title = titleAs === 'p' ? 'p' : titleAs === 'h2' ? 'h2' : 'h3'
  return (
    <section
      className={cn('ob-doc-desk', className)}
      data-document-desk
      data-kind={kind}
      aria-label={documentLabel ?? `${title} document desk`}
    >
      <header className="ob-doc-desk__bar">
        <div className="ob-doc-desk__heading">
          <div className="ob-doc-desk__title-row">
            <Title className="ob-doc-desk__title">{title}</Title>
            {versionLabel ? <Badge tone="neutral">{versionLabel}</Badge> : null}
            {presence}
          </div>
          <p className="ob-doc-desk__meta">
            {fileName ? <span>{fileName}</span> : null}
            {fileName && meta ? <span aria-hidden="true"> · </span> : null}
            {meta}
          </p>
        </div>
        {toolbar ? <div className="ob-doc-desk__toolbar">{toolbar}</div> : null}
      </header>
      {banner}
      <div className="ob-doc-desk__body">
        <div className="ob-doc-desk__stage">
          {ruler && status === 'ready' ? <Ruler /> : null}
          <div
            className="ob-doc-desk__scroll"
            tabIndex={0}
            aria-label={`${title} document pages`}
          >
            {status === 'loading' ? (
              <div className="ob-doc-desk__loading" role="status">
                <Skeleton className="ob-doc-desk__skeleton ob-doc-desk__skeleton--title" />
                <Skeleton className="ob-doc-desk__skeleton" />
                <Skeleton className="ob-doc-desk__skeleton ob-doc-desk__skeleton--short" />
                <Skeleton className="ob-doc-desk__skeleton" />
                <p className="ob-doc-desk__loading-label">{loadingLabel}</p>
              </div>
            ) : status === 'error' ? (
              <div className="ob-doc-desk__state">
                <Notice
                  tone="danger"
                  title="The document could not be loaded"
                  icon={<Warning size={18} aria-hidden="true" />}
                >
                  <p>{error}</p>
                </Notice>
              </div>
            ) : status === 'unsupported' ? (
              <div className="ob-doc-desk__state">
                <Notice
                  tone="warning"
                  title="This file can’t be displayed here"
                  icon={<FileText size={18} aria-hidden="true" />}
                >
                  <p>
                    Scanned PDFs without a text layer and older Word documents
                    are not supported yet. The original file has not been
                    changed.
                  </p>
                </Notice>
              </div>
            ) : (
              <div className="ob-doc-desk__pages">{children}</div>
            )}
          </div>
        </div>
        {side ? <aside className="ob-doc-desk__side">{side}</aside> : null}
      </div>
    </section>
  )
}

export interface DocxPage {
  id: string
  label: string
  children: ReactNode
}

export interface DocxDeskProps {
  title: string
  fileName?: string
  versionLabel?: string
  meta?: ReactNode
  toolbar?: ReactNode
  banner?: ReactNode
  presence?: ReactNode
  side?: ReactNode
  pages: readonly DocxPage[]
  status?: 'ready' | 'loading' | 'error' | 'unsupported'
  error?: string
  loadingLabel?: string
  titleAs?: 'h2' | 'h3' | 'p'
  className?: string
}

export function DocxDesk({
  title,
  fileName,
  versionLabel,
  meta,
  toolbar,
  banner,
  presence,
  side,
  pages,
  status = 'ready',
  error,
  loadingLabel,
  titleAs = 'h3',
  className,
}: DocxDeskProps) {
  return (
    <DocumentDesk
      title={title}
      fileName={fileName}
      versionLabel={versionLabel}
      meta={meta}
      toolbar={toolbar}
      banner={banner}
      presence={presence}
      side={side}
      kind="docx"
      status={status}
      error={error}
      loadingLabel={loadingLabel}
      titleAs={titleAs}
      className={className}
    >
      <div className="ob-docx-pages">
        {pages.map((page) => (
          <section key={page.id} className="ob-docx-page">
            <p className="ob-docx-page__label">{page.label}</p>
            <DocumentSheet label={`${title} — ${page.label}`}>
              {page.children}
            </DocumentSheet>
          </section>
        ))}
      </div>
    </DocumentDesk>
  )
}
