import { createPortal } from 'react-dom'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { X } from '../icons/shell'
import { cn } from '../lib/cn'

export type ToastTone = 'info' | 'success' | 'warning' | 'danger'

export interface ToastInput {
  title: ReactNode
  description?: ReactNode
  tone?: ToastTone
  timeout?: number
}

interface ToastRecord {
  id: string
  title: ReactNode
  description?: ReactNode
  tone: ToastTone
  timeout: number
}

interface ToastContextValue {
  toasts: ToastRecord[]
  toast: (input: ToastInput) => string
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)
const DEFAULT_TIMEOUT = 5000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((record) => record.id !== id))
  }, [])

  const toast = useCallback((input: ToastInput) => {
    counter.current += 1
    const id = `toast-${counter.current}`
    setToasts((current) => [
      ...current,
      {
        id,
        title: input.title,
        description: input.description,
        tone: input.tone ?? 'info',
        timeout: input.timeout ?? DEFAULT_TIMEOUT,
      },
    ])
    return id
  }, [])

  const value = useMemo(
    () => ({ toasts, toast, dismiss }),
    [toasts, toast, dismiss],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

export interface UseToastReturn {
  toast: (input: ToastInput) => string
  dismiss: (id: string) => void
}

export function useToast(): UseToastReturn {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within <ToastProvider>.')
  }
  return { toast: context.toast, dismiss: context.dismiss }
}

export function Toaster() {
  const context = useContext(ToastContext)
  if (
    !context ||
    context.toasts.length === 0 ||
    typeof document === 'undefined'
  ) {
    return null
  }
  return createPortal(
    <div className="ob-toast-region" role="region" aria-label="Notifications">
      {context.toasts.map((record) => (
        <ToastItem
          key={record.id}
          record={record}
          onDismiss={context.dismiss}
        />
      ))}
    </div>,
    document.body,
  )
}

function ToastItem({
  record,
  onDismiss,
}: {
  record: ToastRecord
  onDismiss: (id: string) => void
}) {
  const isDanger = record.tone === 'danger'
  useEffect(() => {
    if (record.timeout <= 0) return
    const timer = window.setTimeout(() => onDismiss(record.id), record.timeout)
    return () => window.clearTimeout(timer)
  }, [record.id, record.timeout, onDismiss])
  return (
    <div
      role={isDanger ? 'alert' : 'status'}
      aria-live={isDanger ? 'assertive' : 'polite'}
      className={cn('ob-toast', `is-${record.tone}`)}
    >
      <span aria-hidden="true" className="ob-toast__dot" />
      <div className="ob-toast__main">
        <p className="ob-toast__title">{record.title}</p>
        {record.description ? (
          <p className="ob-toast__description">{record.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(record.id)}
        className="ob-toast__close"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
