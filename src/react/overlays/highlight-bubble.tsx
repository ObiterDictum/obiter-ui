import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type RefObject,
} from 'react'
import {
  BookOpen,
  CalendarBlank,
  Check,
  CopySimple,
  Feather,
  X,
} from '../icons'
import { cn } from '../lib/cn'
import { Button } from '../primitives/button'
import { errorMessage } from './utils'

const MIN_SELECTION_LENGTH = 8
const EDGE_PADDING = 16
const TOP_THRESHOLD = 72
const BUBBLE_OFFSET = 10

export interface HighlightSelectionRect {
  top: number
  bottom: number
  left: number
  width: number
}

export interface HighlightSelection {
  text: string
  rect?: HighlightSelectionRect
}

export interface HighlightLogDatePayload {
  eventDate: string
  title: string
  excerpt: string
  documentName: string
}

export interface HighlightBubbleProps {
  containerRef?: RefObject<HTMLElement | null>
  documentName: string
  showPlaybook?: boolean
  onAskAgent?: (prompt: string, excerpt: string) => void
  onCheckPlaybook?: (prompt: string, excerpt: string) => void
  onLogDate?: (payload: HighlightLogDatePayload) => Promise<void> | void
  onCopyCitation?: (citation: string) => void
  selection?: HighlightSelection | null
  onDismiss?: () => void
  inline?: boolean
  className?: string
}

type CapturedSelection = Required<Pick<HighlightSelection, 'text'>> & {
  rect: HighlightSelectionRect
}

function elementOf(node: Node | null): Element | null {
  if (!node) return null
  return node instanceof Element ? node : node.parentElement
}

function isExcludedTarget(element: Element | null): boolean {
  if (!element) return true
  return Boolean(
    element.closest('input, textarea, select, [role="toolbar"], aside'),
  )
}

function readSelection(
  container: HTMLElement | null,
  bubble: HTMLElement | null,
): CapturedSelection | null {
  if (!container || typeof window === 'undefined') return null
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null
  }
  const text = selection.toString().replace(/\s+/g, ' ').trim()
  if (text.length < MIN_SELECTION_LENGTH) return null

  const range = selection.getRangeAt(0)
  const anchorEl = elementOf(selection.anchorNode)
  const focusEl = elementOf(selection.focusNode)
  const ancestorEl = elementOf(range.commonAncestorContainer)

  if (
    bubble &&
    (bubble.contains(anchorEl) ||
      bubble.contains(focusEl) ||
      bubble.contains(ancestorEl))
  ) {
    return null
  }

  const scope =
    container.querySelector<HTMLElement>('[data-document-desk]') ?? container

  if (
    !anchorEl ||
    !focusEl ||
    !scope.contains(anchorEl) ||
    !scope.contains(focusEl) ||
    isExcludedTarget(anchorEl) ||
    isExcludedTarget(focusEl)
  ) {
    return null
  }

  const domRect = range.getBoundingClientRect()
  const rect =
    domRect.width === 0 && domRect.height === 0 && range.getClientRects()[0]
      ? range.getClientRects()[0]
      : domRect

  return {
    text,
    rect: {
      top: rect.top,
      bottom: rect.bottom,
      left: rect.left,
      width: rect.width,
    },
  }
}

function computePosition(rect: HighlightSelectionRect, expanded: boolean) {
  const viewportWidth = typeof window === 'undefined' ? 1280 : window.innerWidth
  const viewportHeight =
    typeof window === 'undefined' ? 800 : window.innerHeight
  const halfWidth = expanded ? 176 : 216
  const centerX = rect.left + rect.width / 2
  const minLeft = Math.min(halfWidth + EDGE_PADDING, viewportWidth / 2)
  const maxLeft = Math.max(
    viewportWidth - halfWidth - EDGE_PADDING,
    viewportWidth / 2,
  )
  const left = Math.min(Math.max(centerX, minLeft), maxLeft)
  const neededAbove = expanded ? 250 : TOP_THRESHOLD
  const placement =
    rect.top >= neededAbove || rect.bottom + neededAbove > viewportHeight
      ? ('above' as const)
      : ('below' as const)
  const top =
    placement === 'above'
      ? Math.max(EDGE_PADDING, rect.top - BUBBLE_OFFSET)
      : Math.min(viewportHeight - EDGE_PADDING, rect.bottom + BUBBLE_OFFSET)
  return { top, left, placement }
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export function HighlightBubble({
  containerRef,
  documentName,
  showPlaybook = false,
  onAskAgent,
  onCheckPlaybook,
  onLogDate,
  onCopyCitation,
  selection,
  onDismiss,
  inline = false,
  className,
}: HighlightBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const controlled = selection !== undefined
  const [capturedState, setCapturedState] = useState<CapturedSelection | null>(
    selection
      ? {
          text: selection.text,
          rect: selection.rect ?? {
            top: 160,
            bottom: 184,
            left: 320,
            width: 120,
          },
        }
      : null,
  )
  const [copied, setCopied] = useState(false)
  const [logFormOpen, setLogFormOpen] = useState(false)
  const [eventDate, setEventDate] = useState(todayIsoDate)
  const [eventTitle, setEventTitle] = useState('')
  const [logError, setLogError] = useState<string | null>(null)
  const [submittingLog, setSubmittingLog] = useState(false)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (controlled) return
    function syncSelection() {
      if (logFormOpen) return
      const next = readSelection(
        containerRef?.current ?? null,
        bubbleRef.current,
      )
      setCapturedState(next)
      if (!next) setCopied(false)
    }

    function handleMouseDown(event: MouseEvent) {
      if (
        bubbleRef.current &&
        event.target instanceof Node &&
        bubbleRef.current.contains(event.target)
      ) {
        return
      }
      if (logFormOpen) {
        setLogFormOpen(false)
        setCapturedState(null)
        setLogError(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setLogFormOpen(false)
      setCapturedState(null)
      setCopied(false)
      setLogError(null)
    }

    document.addEventListener('mouseup', syncSelection)
    document.addEventListener('keyup', syncSelection)
    document.addEventListener('selectionchange', syncSelection)
    document.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mouseup', syncSelection)
      document.removeEventListener('keyup', syncSelection)
      document.removeEventListener('selectionchange', syncSelection)
      document.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [containerRef, controlled, logFormOpen])

  useEffect(() => {
    if (!controlled) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setLogFormOpen(false)
      setCopied(false)
      setLogError(null)
      onDismiss?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [controlled, onDismiss])

  const captured = controlled
    ? selection
      ? {
          text: selection.text,
          rect: selection.rect ?? {
            top: 160,
            bottom: 184,
            left: 320,
            width: 120,
          },
        }
      : null
    : capturedState
  if (!captured) return null

  function dismiss() {
    if (!controlled) {
      setCapturedState(null)
      window.getSelection()?.removeAllRanges()
    }
    setLogFormOpen(false)
    setCopied(false)
    setLogError(null)
    onDismiss?.()
  }

  function handleAskAgent() {
    if (!captured) return
    const prompt = `Regarding "${captured.text}" in ${documentName}: `
    onAskAgent?.(prompt, captured.text)
    dismiss()
  }

  function handleCheckPlaybook() {
    if (!captured) return
    const prompt = `Check this clause from ${documentName} against our firm playbook: "${captured.text}"`
    onCheckPlaybook?.(prompt, captured.text)
    dismiss()
  }

  function handleCopyCitation() {
    if (!captured) return
    const citation = `"${captured.text}" — ${documentName}`
    if (onCopyCitation) {
      onCopyCitation(citation)
    } else {
      void navigator.clipboard?.writeText(citation).catch(() => undefined)
    }
    setCopied(true)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800)
  }

  function handleToggleLogForm() {
    setLogError(null)
    setEventDate(todayIsoDate())
    setEventTitle('')
    setLogFormOpen((open) => !open)
  }

  async function handleSubmitLogDate(event: FormEvent) {
    event.preventDefault()
    if (!captured || !eventDate.trim() || !eventTitle.trim()) return
    setLogError(null)
    setSubmittingLog(true)
    try {
      await onLogDate?.({
        eventDate: eventDate.trim(),
        title: eventTitle.trim(),
        excerpt: captured.text.slice(0, 1000),
        documentName,
      })
      dismiss()
    } catch (cause) {
      setLogError(errorMessage(cause, 'Could not save chronology event.'))
    } finally {
      setSubmittingLog(false)
    }
  }

  const position = inline ? null : computePosition(captured.rect, logFormOpen)
  const style: CSSProperties | undefined = position
    ? {
        position: 'fixed',
        top: position.top,
        left: position.left,
        transform:
          position.placement === 'above'
            ? 'translate(-50%, -100%)'
            : 'translate(-50%, 0)',
      }
    : undefined

  return (
    <div
      ref={bubbleRef}
      role="toolbar"
      aria-label="Selection actions"
      data-highlight-bubble
      style={style}
      className={cn('ob-highlight-bubble', inline && 'is-inline', className)}
    >
      <div className="ob-highlight-bubble__bar">
        <BubbleButton
          onClick={handleAskAgent}
          icon={<Feather size={14} aria-hidden="true" />}
          label="Ask Agent"
        />
        {showPlaybook ? (
          <>
            <BubbleDivider />
            <BubbleButton
              onClick={handleCheckPlaybook}
              icon={<BookOpen size={14} aria-hidden="true" />}
              label="Check Playbook"
            />
          </>
        ) : null}
        <BubbleDivider />
        <BubbleButton
          onClick={handleToggleLogForm}
          pressed={logFormOpen}
          icon={<CalendarBlank size={14} aria-hidden="true" />}
          label="Log date"
        />
        <BubbleDivider />
        <BubbleButton
          onClick={handleCopyCitation}
          icon={
            copied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <CopySimple size={14} aria-hidden="true" />
            )
          }
          label={copied ? 'Copied' : 'Copy citation'}
        />
      </div>

      {logFormOpen ? (
        <form
          aria-label="Log date to chronology"
          onSubmit={(event) => void handleSubmitLogDate(event)}
          className="ob-highlight-bubble__form"
        >
          <div className="ob-highlight-bubble__form-head">
            <span className="ob-highlight-bubble__form-title">
              Log to chronology · {documentName}
            </span>
            <button
              type="button"
              aria-label="Close log date form"
              onClick={() => setLogFormOpen(false)}
              className="ob-highlight-bubble__close"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
          <p className="ob-highlight-bubble__excerpt">“{captured.text}”</p>
          <div className="ob-highlight-bubble__fields">
            <input
              type="date"
              aria-label="Event date"
              value={eventDate}
              onChange={(event) => setEventDate(event.target.value)}
              required
              className="ob-overlay-input"
            />
            <input
              type="text"
              aria-label="Event title"
              placeholder="Event title"
              value={eventTitle}
              onChange={(event) => setEventTitle(event.target.value)}
              required
              className="ob-overlay-input"
            />
          </div>
          {logError ? (
            <p role="alert" className="ob-highlight-bubble__error">
              {logError}
            </p>
          ) : null}
          <div className="ob-highlight-bubble__form-actions">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setLogFormOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={submittingLog}
              disabled={
                submittingLog || !eventDate.trim() || !eventTitle.trim()
              }
            >
              {submittingLog ? 'Saving…' : 'Save event'}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  )
}

function BubbleButton({
  icon,
  label,
  onClick,
  pressed,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  pressed?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn('ob-highlight-bubble__button', pressed && 'is-pressed')}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

function BubbleDivider() {
  return <span aria-hidden="true" className="ob-highlight-bubble__divider" />
}
