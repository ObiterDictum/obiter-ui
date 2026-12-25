import type { Ref } from 'react'
import { MagnifyingGlass } from '../icons/shell'
import { KeyboardHint } from '../primitives/keyboard-hint'
import { cn } from '../lib/cn'
import { formatShortcut, useIsMacPlatform } from './shell-shortcuts'
import { usePaletteActionsOptional } from './command-palette'

export interface PaletteTriggerProps {
  variant: 'sidebar' | 'title-bar'
  onOpen?: (trigger: HTMLElement | null) => void
  isMac?: boolean
  className?: string
  triggerRef?: Ref<HTMLButtonElement>
}

export function PaletteTrigger({
  variant,
  onOpen,
  isMac,
  className,
  triggerRef,
}: PaletteTriggerProps) {
  const detected = useIsMacPlatform()
  const palette = usePaletteActionsOptional()
  const mac = isMac ?? detected
  const shortcut = formatShortcut(['primary', 'K'], mac)
  return (
    <button
      type="button"
      ref={triggerRef}
      onClick={(event) => {
        const trigger = event.currentTarget
        if (onOpen) {
          onOpen(trigger)
          return
        }
        palette?.open(trigger)
      }}
      className={cn(
        'ob-shell-palette-trigger',
        `ob-shell-palette-trigger--${variant}`,
        className,
      )}
    >
      <MagnifyingGlass
        size={16}
        className="ob-shell-palette-trigger__icon"
        aria-hidden
      />
      <span className="ob-shell-palette-trigger__label">Search Obiter</span>
      <KeyboardHint className="ob-shell-palette-trigger__shortcut">
        {shortcut}
      </KeyboardHint>
    </button>
  )
}
