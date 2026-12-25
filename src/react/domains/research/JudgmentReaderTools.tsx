import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import {
  copyJudgmentSelection,
  readJudgmentSelection,
  type JudgmentSelection,
} from './judgment-selection'
import { formatJudgmentCitation, judgmentTarget } from './judgment-helpers'

export interface JudgmentReaderToolsProps {
  children: ReactNode
  name: string
  citation: string | null
  searchControl?: ReactNode
  clearSearch?: () => void
  revealTarget?: (id: string) => boolean
  onCopyQuote?: (
    selection: JudgmentSelection,
    formatted: { text: string; html: string },
  ) => void
}

export function JudgmentReaderTools({
  children,
  name,
  citation,
  searchControl,
  clearSearch,
  revealTarget,
  onCopyQuote,
}: JudgmentReaderToolsProps) {
  const root = useRef<HTMLDivElement>(null)
  const [number, setNumber] = useState('')
  const [error, setError] = useState('')
  const [quote, setQuote] = useState<JudgmentSelection | null>(null)
  const [status, setStatus] = useState('')
  const [jump, setJump] = useState<{
    id: string
    value: string
    writeHash: boolean
  } | null>(null)

  function go(id: string | null, value: string) {
    if (!id) {
      setError(
        `No ${value.startsWith('p.') ? 'page' : 'paragraph'} ${value.replace(/^p\.\s*/, '')}`,
      )
      return false
    }
    const paragraph = root.current?.querySelector<HTMLElement>(`[id="${id}"]`)
    if (!paragraph) {
      setError(
        `No ${value.startsWith('p.') ? 'page' : 'paragraph'} ${value.replace(/^p\.\s*/, '')}`,
      )
      return false
    }
    setError('')
    paragraph.scrollIntoView?.({ block: 'center' })
    paragraph.focus?.({ preventScroll: true })
    paragraph.animate?.(
      [
        { backgroundColor: 'var(--obiter-brand-soft)' },
        { backgroundColor: 'transparent' },
      ],
      { duration: 1600 },
    )
    return true
  }

  useEffect(() => {
    if (!jump) return
    if (
      go(jump.id, jump.value) &&
      jump.writeHash &&
      typeof window !== 'undefined'
    ) {
      window.history.replaceState(window.history.state, '', `#${jump.id}`)
    }
  }, [jump])

  useEffect(() => {
    function handleHash() {
      const match = /^#((para|page|opinion)-(\d+))$/.exec(window.location.hash)
      if (!match) return
      const [, id, kind, targetNumber] = match
      const value =
        kind === 'page' ? `p. ${targetNumber}` : (targetNumber ?? '')
      if (revealTarget?.(id)) {
        setJump({ id: id ?? '', value, writeHash: false })
      } else if (kind !== 'opinion') {
        go(id ?? null, value)
      }
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [revealTarget])

  useEffect(() => {
    function read() {
      if (root.current) setQuote(readJudgmentSelection(root.current))
    }
    document.addEventListener('selectionchange', read)
    window.addEventListener('scroll', read, true)
    return () => {
      document.removeEventListener('selectionchange', read)
      window.removeEventListener('scroll', read, true)
    }
  }, [])

  async function copy() {
    if (!quote) return
    try {
      if (onCopyQuote) {
        const formatted = formatJudgmentCitation(
          name,
          citation,
          quote.first,
          quote.last,
          quote.page,
        )
        onCopyQuote(quote, formatted)
      } else {
        await copyJudgmentSelection(name, citation, quote)
      }
      setStatus('Copied')
      setQuote(null)
    } catch {
      setStatus('Could not copy')
    }
  }

  return (
    <div
      ref={root}
      className="ob-research-reader-tools"
      onCopy={(event) => {
        const clipboard = event.clipboardData
        const selection = window.getSelection()
        if (!selection?.rangeCount || !root.current) return
        const range = selection.getRangeAt(0)
        if (
          !Array.from(
            root.current.querySelectorAll('[data-judgment-note]'),
          ).some((note) => range.intersectsNode(note))
        ) {
          return
        }
        event.preventDefault()
        const selected = readJudgmentSelection(root.current)
        if (selected) clipboard.setData('text/plain', selected.text)
      }}
    >
      <div className="ob-research-reader-tools__bar">
        {searchControl}
        <form
          className="ob-research-reader-tools__jump"
          onSubmit={(event) => {
            event.preventDefault()
            clearSearch?.()
            const id = judgmentTarget(number)
            if (!id) {
              go(null, number)
              return
            }
            revealTarget?.(id)
            setJump({ id, value: number, writeHash: true })
          }}
        >
          <label
            htmlFor="judgment-paragraph"
            className="ob-research-reader-tools__label"
          >
            Go to ¶
          </label>
          <Input
            id="judgment-paragraph"
            aria-label="Go to paragraph"
            type="text"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            className="ob-research-reader-tools__input"
          />
          <span
            role="status"
            aria-live="polite"
            className="ob-research-reader-tools__status"
          >
            {error}
          </span>
        </form>
      </div>
      {children}
      <span role="status" aria-live="polite" className="ob-sr">
        {status}
      </span>
      {quote ? (
        <div
          className="ob-research-quote-toolbar"
          style={{ left: quote.left, top: quote.top }}
          onMouseDown={(event) => event.preventDefault()}
        >
          <Button onClick={() => void copy()}>Copy quote with citation</Button>
        </div>
      ) : null}
    </div>
  )
}
