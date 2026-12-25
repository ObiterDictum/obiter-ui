import { Fragment, type ReactNode } from 'react'
import {
  DocumentMark,
  DocumentPageNumber,
  DocumentSheet,
  RedactionBar,
} from '@obiter/ui'
import {
  categoryTone,
  demoPages,
  itemById,
  type Decision,
  type DemoPage,
  type InlineNode,
  type MarkCategory,
} from './demo-data'

export type DocumentMode = 'original' | 'review' | 'sanitized'

function parseMarkedText(value: string): InlineNode[] {
  const nodes: InlineNode[] = []
  const pattern = /\{([^}]+)\}/g
  let last = 0
  for (const match of value.matchAll(pattern)) {
    if (match.index > last) nodes.push(value.slice(last, match.index))
    nodes.push({ itemId: match[1] })
    last = match.index + match[0].length
  }
  if (last < value.length) nodes.push(value.slice(last))
  return nodes
}

const markState = {
  pending: 'pending',
  redacted: 'redacted',
  kept: 'kept',
} as const satisfies Record<Decision, 'pending' | 'redacted' | 'kept'>

function markClass(category: MarkCategory) {
  return `catalogue-mark catalogue-mark--${categoryTone[category]}`
}

function renderNodes(
  nodes: InlineNode[],
  mode: DocumentMode,
  decisions: Record<string, Decision>,
  selectedId: string | null,
  onSelect: (id: string) => void,
): ReactNode {
  return nodes.map((node, index) => {
    if (typeof node === 'string') {
      return <Fragment key={index}>{node}</Fragment>
    }
    const item = itemById(node.itemId)
    const decision = decisions[item.id] ?? 'pending'
    if (mode === 'original') {
      return <Fragment key={index}>{item.text}</Fragment>
    }
    if (mode === 'sanitized') {
      if (decision === 'kept') {
        return <Fragment key={index}>{item.text}</Fragment>
      }
      return (
        <RedactionBar
          key={index}
          label={
            decision === 'pending'
              ? `${item.label} — not yet reviewed`
              : `${item.label} redacted`
          }
        />
      )
    }
    return (
      <DocumentMark
        key={index}
        category={item.label}
        state={markState[decision]}
        selected={selectedId === item.id}
        className={markClass(item.category)}
        onClick={(event) => {
          event.stopPropagation()
          onSelect(item.id)
        }}
      >
        {item.text}
      </DocumentMark>
    )
  })
}

function Page({
  page,
  mode,
  decisions,
  selectedId,
  onSelect,
}: {
  page: DemoPage
  mode: DocumentMode
  decisions: Record<string, Decision>
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const render = (nodes: InlineNode[]) =>
    renderNodes(nodes, mode, decisions, selectedId, onSelect)
  return (
    <DocumentSheet
      label={`${mode === 'sanitized' ? 'Redacted copy' : mode === 'review' ? 'Original under review' : 'Original'} — page ${page.pageNumber} of ${page.pageCount}`}
    >
      <p className="ob-document-sheet__mark">
        {render(parseMarkedText(page.headerMark))}
      </p>
      {page.title ? <h1>{render(page.title)}</h1> : null}
      {page.intro ? (
        <p className="ob-document-sheet__intro">{render(page.intro)}</p>
      ) : null}
      {page.blocks.map((block, index) => (
        <Fragment key={index}>
          {block.heading ? <h2>{block.heading}</h2> : null}
          <p>{render(block.content)}</p>
        </Fragment>
      ))}
      {page.signature ? (
        <div className="catalogue-signature">
          {page.signature.map((line, index) => (
            <p key={index}>{render(line)}</p>
          ))}
        </div>
      ) : null}
      <DocumentPageNumber page={page.pageNumber} total={page.pageCount} />
    </DocumentSheet>
  )
}

export function DocumentPages({
  mode,
  decisions,
  selectedId = null,
  onSelect = () => {},
}: {
  mode: DocumentMode
  decisions: Record<string, Decision>
  selectedId?: string | null
  onSelect?: (id: string) => void
}) {
  return (
    <>
      {demoPages.map((page) => (
        <Page
          key={page.id}
          page={page}
          mode={mode}
          decisions={decisions}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </>
  )
}
