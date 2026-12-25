import { KeyboardHint } from '../primitives/keyboard-hint'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { ModuleId, ShellCommand } from './types'

export type { ShellCommand } from './types'

const MODIFIER_LABELS = {
  mac: { primary: '⌘', shift: '⇧', alt: '⌥' },
  other: { primary: 'Ctrl', shift: 'Shift', alt: 'Alt' },
} as const

type Modifier = keyof (typeof MODIFIER_LABELS)['mac']

const COMMAND_KEYS = {
  'open-palette': ['primary', 'K'],
  'toggle-nav': ['primary', '\\'],
  'toggle-right-slot': ['primary', 'J'],
  'focus-mode': ['primary', '.'],
  'go-home': ['g', 'h'],
  'go-matters': ['g', 'm'],
  'go-verify': ['g', 'v'],
  'go-redact': ['g', 'r'],
  'go-playbooks': ['g', 'p'],
  'go-search': ['g', 's'],
  'go-map': ['g', 'l'],
  'go-agent': ['g', 'a'],
} satisfies Record<ShellCommand, readonly string[]>

const PRIMARY_KEYS = new Map<string, ShellCommand>([
  ['k', 'open-palette'],
  ['\\', 'toggle-nav'],
  ['j', 'toggle-right-slot'],
  ['.', 'focus-mode'],
])

const SEQUENCE_KEYS = new Map<string, ShellCommand>([
  ['h', 'go-home'],
  ['m', 'go-matters'],
  ['v', 'go-verify'],
  ['r', 'go-redact'],
  ['p', 'go-playbooks'],
  ['s', 'go-search'],
  ['l', 'go-map'],
  ['a', 'go-agent'],
])

const GO_KEY = 'g'
const SEQUENCE_WINDOW_MS = 800

function isModifier(key: string): key is Modifier {
  return key in MODIFIER_LABELS.mac
}

function navigatorPlatform(): string {
  if (typeof navigator === 'undefined') return ''
  return navigator.platform || navigator.userAgent
}

export function isMacPlatform(): boolean {
  return /mac|iphone|ipad|ipod/i.test(navigatorPlatform())
}

const subscribeToNothing = () => () => {}

export function useIsMacPlatform(): boolean {
  return useSyncExternalStore(subscribeToNothing, isMacPlatform, () => false)
}

export function modifierLabels(isMac = isMacPlatform()) {
  return isMac ? MODIFIER_LABELS.mac : MODIFIER_LABELS.other
}

export function shortcutLabels(
  keys: readonly string[],
  isMac = isMacPlatform(),
): string[] {
  const labels = modifierLabels(isMac)
  return keys.map((key) => (isModifier(key) ? labels[key] : key))
}

export function formatShortcut(
  keys: readonly string[],
  isMac = isMacPlatform(),
): string {
  return shortcutLabels(keys, isMac).join(isMac ? '' : '+')
}

export function isPrimaryModifier(
  event: { metaKey: boolean; ctrlKey: boolean },
  isMac = isMacPlatform(),
): boolean {
  return isMac ? event.metaKey : event.ctrlKey
}

export function moduleShortcut(module: ModuleId): ShellCommand {
  switch (module) {
    case 'home':
      return 'go-home'
    case 'matters':
      return 'go-matters'
    case 'search':
      return 'go-search'
    case 'map':
      return 'go-map'
    case 'verify':
      return 'go-verify'
    case 'agent':
      return 'go-agent'
    case 'redact':
      return 'go-redact'
    case 'playbooks':
      return 'go-playbooks'
    default: {
      const unhandled: never = module
      return unhandled
    }
  }
}

export function ShortcutHint({
  command,
  isMac,
  className,
}: {
  command: ShellCommand
  isMac?: boolean
  className?: string
}) {
  const detected = useIsMacPlatform()
  const labels = shortcutLabels(COMMAND_KEYS[command], isMac ?? detected)
  return (
    <span
      className={
        className ? `ob-shell-shortcut ${className}` : 'ob-shell-shortcut'
      }
    >
      {labels.map((part, index) => (
        <KeyboardHint key={`${part}-${index}`}>{part}</KeyboardHint>
      ))}
    </span>
  )
}

export interface ShellKeyEvent {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  isComposing?: boolean
  defaultPrevented: boolean
  target: EventTarget | null
}

export type ShellKeyMatch =
  { kind: 'command'; command: ShellCommand } | { kind: 'sequence-start' } | null

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target.closest('[data-paragraph-id]')) return true
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  )
}

export function matchShellKey(
  event: ShellKeyEvent,
  awaitingSequence: boolean,
  isMac = isMacPlatform(),
): ShellKeyMatch {
  if (event.defaultPrevented || event.isComposing || event.altKey) return null
  const key = event.key.toLowerCase()
  if (isPrimaryModifier(event, isMac)) {
    const command = PRIMARY_KEYS.get(key)
    return command ? { kind: 'command', command } : null
  }
  if (isTypingTarget(event.target)) return null
  if (awaitingSequence) {
    const command = SEQUENCE_KEYS.get(key)
    return command ? { kind: 'command', command } : null
  }
  return key === GO_KEY ? { kind: 'sequence-start' } : null
}

export type ShellShortcutHandlers = Partial<Record<ShellCommand, () => void>>

export function useShellShortcuts(
  handlers: ShellShortcutHandlers,
  options: { isMac?: boolean; enabled?: boolean } = {},
) {
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers
  const enabled = options.enabled ?? true
  const isMac = options.isMac

  useEffect(() => {
    if (!enabled) return
    let sequenceStartedAt = 0
    function onKeyDown(event: KeyboardEvent) {
      const awaitingSequence =
        sequenceStartedAt > 0 &&
        Date.now() - sequenceStartedAt <= SEQUENCE_WINDOW_MS
      const match = matchShellKey(event, awaitingSequence, isMac)
      if (!match) {
        if (awaitingSequence) sequenceStartedAt = 0
        return
      }
      if (match.kind === 'sequence-start') {
        sequenceStartedAt = Date.now()
        return
      }
      const run = handlersRef.current[match.command]
      sequenceStartedAt = 0
      if (!run) return
      event.preventDefault()
      run()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled, isMac])
}
