import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Button } from '../../primitives/button'
import { cn } from '../../lib/cn'
import { LegislationProvisionBody } from './LegislationProvisionBody'
import { provisionHref } from './search-helpers'
import type {
  LegislationActContentsNode,
  LegislationActDocument,
  LegislationActTextEntry,
  LegislationProvisionWording,
} from './types'

export interface LegislationActReaderProps {
  act: LegislationActDocument
  hash?: string
  provisions?: Readonly<Record<string, LegislationProvisionWording | undefined>>
  entries?: readonly LegislationActTextEntry[]
  loading?: boolean
  error?: string | null
  targetMissing?: boolean
  hasPreviousPage?: boolean
  hasNextPage?: boolean
  fetching?: boolean
  fetchingPrevious?: boolean
  fetchingNext?: boolean
  onLoadPrevious?: () => void
  onLoadNext?: () => void
  onRetry?: () => void
  linkHref?: (labelPath: string) => string
  officialBaseUrl?: string
}

interface ContentsEntry {
  node: LegislationActContentsNode
  anchor: string
  depth: number
}

function flattenContents(
  nodes: LegislationActContentsNode[],
  depth = 0,
): ContentsEntry[] {
  return nodes.flatMap((node) => [
    { node, anchor: node.labelPath.replaceAll('/', '-'), depth },
    ...flattenContents(node.children, depth + 1),
  ])
}

function entryLabel({ node }: ContentsEntry) {
  const title = node.heading || node.text
  const label = node.versionNote
    ? `${node.label} (${node.versionNote})`
    : node.label
  return title && title !== node.label ? `${label} · ${title}` : label
}

function focusHeading(heading: HTMLElement) {
  heading.scrollIntoView?.({ block: 'start' })
  heading.focus?.({ preventScroll: true })
}

export function LegislationActReader({
  act,
  hash = '',
  provisions,
  entries: suppliedEntries,
  loading = false,
  error = null,
  targetMissing = false,
  hasPreviousPage = false,
  hasNextPage = false,
  fetching = false,
  fetchingPrevious = false,
  fetchingNext = false,
  onLoadPrevious,
  onLoadNext,
  onRetry,
  linkHref,
  officialBaseUrl,
}: LegislationActReaderProps) {
  const entries = flattenContents(act.contents).sort((a, b) => {
    if (a.node.docOrder === undefined || b.node.docOrder === undefined) return 0
    return (
      a.node.docOrder - b.node.docOrder ||
      (a.node.labelPath < b.node.labelPath
        ? -1
        : a.node.labelPath === b.node.labelPath
          ? 0
          : 1)
    )
  })
  const targetAnchor = entries.find((entry) => entry.anchor === hash)?.anchor
  const [contentsOpen, setContentsOpen] = useState(false)
  const [active, setActive] = useState<string | undefined>(
    targetAnchor || entries[0]?.anchor,
  )
  const textRef = useRef<HTMLDivElement>(null)
  const contentsId = `${useId()}-contents`
  const activeLinkRef = useCallback((link: HTMLAnchorElement | null) => {
    const nav = link?.closest('nav')
    if (!nav || !link || !nav.clientHeight) return
    const linkBox = link.getBoundingClientRect()
    const navBox = nav.getBoundingClientRect()
    nav.scrollTop +=
      Math.min(0, linkBox.top - navBox.top) +
      Math.max(0, linkBox.bottom - navBox.bottom)
  }, [])

  useEffect(() => {
    if (targetAnchor) setActive(targetAnchor)
  }, [targetAnchor])

  useEffect(() => {
    const text = textRef.current
    if (!text || typeof IntersectionObserver === 'undefined') return
    const visible = new Set<string>()
    const observer = new IntersectionObserver((changes) => {
      for (const change of changes) {
        const anchor = change.target.getAttribute('aria-labelledby')
        if (!anchor) continue
        if (change.isIntersecting) visible.add(anchor)
        else visible.delete(anchor)
      }
      const first = Array.from(
        text.querySelectorAll(':scope > [aria-labelledby]'),
      ).find((section) =>
        visible.has(section.getAttribute('aria-labelledby') ?? ''),
      )
      if (first) {
        setActive(first.getAttribute('aria-labelledby') ?? undefined)
      }
    })
    for (const section of text.querySelectorAll(':scope > [aria-labelledby]')) {
      observer.observe(section)
    }
    return () => observer.disconnect()
  }, [loading, error, suppliedEntries, provisions])

  const provisionFor = (entry: ContentsEntry) => {
    if (suppliedEntries) {
      const supplied = suppliedEntries.find(
        (item) => item.labelPath === entry.node.labelPath,
      )
      return supplied?.provision
    }
    return provisions?.[entry.node.labelPath]
  }
  const visibleEntries = entries.length > 0 ? entries : []

  return (
    <div className="ob-research-act-reader">
      <aside className="ob-research-act-reader__sidebar">
        <button
          type="button"
          aria-expanded={contentsOpen}
          aria-controls={contentsId}
          onClick={() => setContentsOpen((open) => !open)}
          className="ob-research-act-reader__toggle"
        >
          Contents
        </button>
        <nav
          id={contentsId}
          aria-label="Act contents"
          data-open={contentsOpen}
          className="ob-research-act-reader__contents"
        >
          <h2 className="ob-research-act-reader__contents-heading">Contents</h2>
          <ol>
            {visibleEntries.map((entry) => (
              <li
                key={entry.anchor}
                style={{
                  marginInlineStart: `${Math.min(entry.depth, 4) * 0.7}rem`,
                }}
              >
                <a
                  href={`#${entry.anchor}`}
                  ref={entry.anchor === active ? activeLinkRef : undefined}
                  aria-current={
                    active === entry.anchor ? 'location' : undefined
                  }
                  className="ob-research-act-reader__contents-link"
                  onClick={(event) => {
                    if (
                      event.button !== 0 ||
                      event.ctrlKey ||
                      event.metaKey ||
                      event.shiftKey ||
                      event.altKey
                    ) {
                      return
                    }
                    event.preventDefault()
                    setContentsOpen(false)
                    setActive(entry.anchor)
                    const heading = document.getElementById(entry.anchor)
                    if (heading) focusHeading(heading)
                  }}
                >
                  {entryLabel(entry)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <section
        aria-label="Act text"
        className="ob-research-act-reader__text"
        aria-busy={fetching}
      >
        {hasPreviousPage ? (
          <Button
            variant="secondary"
            onClick={onLoadPrevious}
            disabled={fetching}
          >
            {fetchingPrevious
              ? 'Loading preceding Act text…'
              : 'Load preceding Act text'}
          </Button>
        ) : null}
        {targetMissing || (hash && !targetAnchor) ? (
          <p role="status" className="ob-research-act-reader__note">
            The requested heading is missing from this page. Reload the Act or
            follow the official source.
          </p>
        ) : null}
        {loading ? (
          <p role="status" className="ob-research-act-reader__note">
            Loading Act text…
          </p>
        ) : null}
        <p className="ob-sr" role="status" aria-live="polite">
          {fetchingNext ? 'Loading more Act text…' : ''}
        </p>
        {error ? (
          <div role="alert" className="ob-research-act-reader__error">
            <p>This part of the Act could not be loaded.</p>
            {onRetry ? (
              <Button variant="secondary" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </div>
        ) : null}
        {!loading && !error && visibleEntries.length === 0 ? (
          <p className="ob-research-act-reader__note">
            No stored text is available here. Read the official Act for the
            wording.
          </p>
        ) : null}
        <div ref={textRef} className="ob-research-act-reader__paper">
          {!loading && !error
            ? visibleEntries.map((entry) => {
                const provision = provisionFor(entry)
                return (
                  <ActTextEntry
                    key={entry.anchor}
                    act={act}
                    entry={entry}
                    provision={provision}
                    isTarget={entry.anchor === hash}
                    linkHref={linkHref}
                    officialBaseUrl={officialBaseUrl}
                  />
                )
              })
            : null}
        </div>
        {hasNextPage && !error ? (
          <Button variant="secondary" onClick={onLoadNext} disabled={fetching}>
            {fetchingNext ? 'Loading more Act text…' : 'Load more Act text'}
          </Button>
        ) : null}
      </section>
    </div>
  )
}

function ActTextEntry({
  act,
  entry,
  provision,
  isTarget,
  linkHref,
  officialBaseUrl,
}: {
  act: LegislationActDocument
  entry: ContentsEntry
  provision?: LegislationProvisionWording
  isTarget: boolean
  linkHref?: (labelPath: string) => string
  officialBaseUrl?: string
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (isTarget && headingRef.current) focusHeading(headingRef.current)
  }, [isTarget])
  const level = Math.min(entry.depth, 4)
  const headings = ['h2', 'h3', 'h4', 'h5', 'h6'] as const
  const Heading = headings[level] ?? 'h6'
  const hrefFor =
    linkHref ??
    ((labelPath: string) =>
      provisionHref({
        documentIdentity: act.identity,
        labelPath,
      }))
  return (
    <div
      aria-labelledby={entry.anchor}
      className="ob-research-act-reader__entry"
    >
      {entry.node.kind === 'part' ||
      entry.node.kind === 'chapter' ||
      entry.node.kind === 'schedule' ? (
        <Heading
          id={entry.anchor}
          ref={headingRef}
          tabIndex={-1}
          className="ob-research-act-reader__heading ob-research-act-reader__heading--part"
        >
          {entryLabel(entry)}
        </Heading>
      ) : (
        <Heading
          id={entry.anchor}
          ref={headingRef}
          tabIndex={-1}
          className={cn(
            'ob-research-act-reader__heading',
            provision && 'ob-research-act-reader__heading--provision',
          )}
        >
          {entryLabel(entry)}
        </Heading>
      )}
      {provision ? (
        <>
          <LegislationProvisionBody
            provision={provision}
            documentIdentity={act.identity}
            provisionLabel={entry.node.label}
            title={act.title}
            heading={entry.node.heading}
            linkHref={hrefFor}
            officialBaseUrl={officialBaseUrl}
          />
          <div className="ob-research-act-reader__entry-links">
            <a
              href={hrefFor(entry.node.labelPath)}
              aria-label={`Open provision ${entry.node.label}`}
              className="ob-research-act-reader__entry-link"
            >
              Open provision
            </a>
            {provision.legislationStatus === 'current' ? (
              <a
                href={provision.officialUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="ob-research-act-reader__entry-link"
              >
                legislation.gov.uk
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}
