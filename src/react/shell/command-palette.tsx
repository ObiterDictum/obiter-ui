import { createContext, useContext, type ReactNode } from 'react'

export interface CommandPaletteActions {
  open: (trigger?: HTMLElement | null) => void
  feedback: () => void
  welcomeGuide: () => void
}

const CommandPaletteContext = createContext<CommandPaletteActions | null>(null)

export function CommandPaletteProvider({
  actions,
  children,
}: {
  actions: CommandPaletteActions
  children: ReactNode
}) {
  return (
    <CommandPaletteContext.Provider value={actions}>
      {children}
    </CommandPaletteContext.Provider>
  )
}

export function usePaletteActionsOptional(): CommandPaletteActions | null {
  return useContext(CommandPaletteContext)
}

export function usePaletteActions(): CommandPaletteActions {
  const context = useContext(CommandPaletteContext)
  if (!context) {
    throw new Error('This control needs a CommandPaletteProvider')
  }
  return context
}

export function useCommandPalette(): CommandPaletteActions['open'] {
  return usePaletteActions().open
}
