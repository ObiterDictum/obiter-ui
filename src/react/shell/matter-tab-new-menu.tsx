import { useRef, useState, type KeyboardEvent } from 'react'
import {
  CaretDown,
  FileText,
  PencilSimple,
  Plus,
  ShieldCheck,
  Upload,
} from '../icons'
import { KeyboardHint } from '../primitives/keyboard-hint'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../primitives/menu'
import { cn } from '../lib/cn'

export interface MatterNewItemMenuProps {
  activeDocumentName?: string | null
  busy?: boolean
  onNewDocument?: () => void
  onUploadDocuments?: () => void
  onVerify?: () => void
  onRedact?: () => void
  onAction?: (action: 'blank' | 'upload' | 'verify' | 'redact') => void
  className?: string
}

export function MatterNewItemMenu({
  activeDocumentName,
  busy = false,
  onNewDocument,
  onUploadDocuments,
  onVerify,
  onRedact,
  onAction,
  className,
}: MatterNewItemMenuProps) {
  const [open, setOpen] = useState(false)
  const actionsRef = useRef({
    n: () => {
      onNewDocument?.()
      onAction?.('blank')
    },
    u: () => {
      onUploadDocuments?.()
      onAction?.('upload')
    },
    v: () => {
      onVerify?.()
      onAction?.('verify')
    },
    d: () => {
      onRedact?.()
      onAction?.('redact')
    },
  })
  actionsRef.current = {
    n: () => {
      onNewDocument?.()
      onAction?.('blank')
    },
    u: () => {
      onUploadDocuments?.()
      onAction?.('upload')
    },
    v: () => {
      onVerify?.()
      onAction?.('verify')
    },
    d: () => {
      onRedact?.()
      onAction?.('redact')
    },
  }

  function runAccelerator(event: KeyboardEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const key = event.key.toLowerCase()
    if (key !== 'n' && key !== 'u' && key !== 'v' && key !== 'd') return
    event.preventDefault()
    event.stopPropagation()
    setOpen(false)
    actionsRef.current[key]()
  }

  function runItem(action: () => void) {
    setOpen(false)
    action()
  }

  const verifyDisabled = !activeDocumentName || busy
  const redactDisabled = !activeDocumentName || busy

  return (
    <Menu open={open} onOpenChange={setOpen}>
      <MenuTrigger
        render={
          <button
            type="button"
            aria-label="New in this matter"
            className={cn('ob-shell-new-item__trigger', className)}
          >
            <Plus size={15} aria-hidden />
            <CaretDown size={10} aria-hidden />
          </button>
        }
      />
      <MenuContent
        aria-label="New in this matter"
        onKeyDownCapture={runAccelerator}
      >
        <MenuItem onClick={() => runItem(actionsRef.current.n)}>
          <FileText size={15} aria-hidden className="ob-shell-menu-icon" />
          <span className="ob-shell-menu-grow">Blank document</span>
          <KeyboardHint>N</KeyboardHint>
        </MenuItem>
        <MenuItem onClick={() => runItem(actionsRef.current.u)}>
          <Upload size={15} aria-hidden className="ob-shell-menu-icon" />
          <span className="ob-shell-menu-grow">Upload documents</span>
          <KeyboardHint>U</KeyboardHint>
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          disabled={verifyDisabled}
          onClick={() => runItem(actionsRef.current.v)}
        >
          <ShieldCheck size={15} aria-hidden className="ob-shell-menu-icon" />
          <span className="ob-shell-menu-grow">
            {activeDocumentName
              ? `Verify ${activeDocumentName}`
              : 'Verify a document'}
          </span>
          <KeyboardHint>V</KeyboardHint>
        </MenuItem>
        <MenuItem
          disabled={redactDisabled}
          onClick={() => runItem(actionsRef.current.d)}
        >
          <PencilSimple size={15} aria-hidden className="ob-shell-menu-icon" />
          <span className="ob-shell-menu-grow">
            {activeDocumentName
              ? `Redact ${activeDocumentName}`
              : 'Redact a document'}
          </span>
          <KeyboardHint>D</KeyboardHint>
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
