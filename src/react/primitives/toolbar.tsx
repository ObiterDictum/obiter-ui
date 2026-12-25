import {
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '../lib/cn'

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  label: string
  orientation?: 'horizontal' | 'vertical'
}

const focusableSelector = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function toolbarControls(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(focusableSelector),
  ).filter(
    (element) =>
      !element.hasAttribute('disabled') &&
      element.getAttribute('aria-disabled') !== 'true' &&
      element.closest('[hidden]') === null &&
      !element.closest('[data-toolbar-skip]'),
  )
}

function isTextEntry(element: HTMLElement): boolean {
  if (element.isContentEditable) return true
  if (element instanceof HTMLTextAreaElement) return true
  if (element instanceof HTMLSelectElement) return true
  if (element instanceof HTMLInputElement) {
    return !['checkbox', 'radio', 'button', 'submit', 'reset'].includes(
      element.type,
    )
  }
  return (
    element.getAttribute('role') === 'combobox' ||
    element.getAttribute('role') === 'textbox'
  )
}

export function Toolbar({
  label,
  orientation = 'horizontal',
  className,
  children,
  onKeyDown,
  ...props
}: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null)
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !ref.current
    ) {
      return
    }
    const target = event.target
    if (!(target instanceof HTMLElement) || isTextEntry(target)) return
    const controls = toolbarControls(ref.current)
    if (controls.length === 0) return
    const current = controls.findIndex(
      (control) => control === target || control.contains(target),
    )
    const previousKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight'
    let next = current
    if (event.key === nextKey) next = (current + 1) % controls.length
    else if (event.key === previousKey)
      next = (current <= 0 ? controls.length : current) - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = controls.length - 1
    else return
    event.preventDefault()
    controls[next]?.focus()
  }
  return (
    <div
      {...props}
      ref={ref}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      className={cn('ob-toolbar', `ob-toolbar--${orientation}`, className)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  )
}

export function ToolbarGroup({
  label,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return (
    <div
      {...props}
      role={label ? 'group' : undefined}
      aria-label={label}
      className={cn('ob-toolbar-group', className)}
    >
      {children}
    </div>
  )
}

export function ToolbarDivider({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('ob-toolbar-divider', className)} />
  )
}

export function ToolbarSpacer({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('ob-toolbar-spacer', className)} />
  )
}

export function ToolbarItem({ children }: { children: ReactNode }) {
  return <div className="ob-toolbar-item">{children}</div>
}
