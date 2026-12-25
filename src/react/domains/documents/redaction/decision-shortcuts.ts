import { useEffect, useRef } from 'react'
import type { SpanDecision } from './types'

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]',
    ),
  )
}

export function useDecisionShortcuts(
  enabled: boolean,
  decide: (decision: SpanDecision) => void,
) {
  const decideRef = useRef(decide)
  decideRef.current = decide

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isTypingTarget(event.target)
      )
        return
      if (
        typeof document !== 'undefined' &&
        document.querySelector(
          'dialog[open], [role="dialog"]:not([data-closed]), [role="alertdialog"]:not([data-closed]), [role="menu"]:not([data-closed])',
        )
      )
        return
      const target = event.target instanceof Element ? event.target : null
      if (target) {
        if (
          target.closest('[contenteditable]:not([contenteditable="false" i])')
        )
          return
        const option = target.closest('[data-span-id], [role="option"]')
        if (
          option &&
          !option.matches('[aria-selected="true"], [aria-pressed="true"]')
        )
          return
        if (
          !option &&
          ['enter'].includes(event.key.toLowerCase()) &&
          target.closest(
            'button, a[href], [role="button"], [role="tab"], [role="combobox"]',
          )
        )
          return
      }
      const key = event.key.toLowerCase()
      const decision =
        key === 'enter'
          ? 'accept'
          : key === 'r'
            ? 'reject'
            : key === 'p'
              ? 'pseudonymise'
              : null
      if (!decision) return
      event.preventDefault()
      decideRef.current(decision)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled])
}
