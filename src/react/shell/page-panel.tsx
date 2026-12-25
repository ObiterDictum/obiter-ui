import { createContext, useContext, type ReactNode, type Ref } from 'react'
import { SidebarSimple } from '../icons/shell'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { cn } from '../lib/cn'
import { ShortcutHint } from './shell-shortcuts'

export interface PagePanel {
  name: string
  expanded: boolean
  controls: string
  toggle: () => void
  buttonRef?: Ref<HTMLButtonElement>
}

const PagePanelContext = createContext<PagePanel | null>(null)

export function PagePanelProvider({
  panel,
  children,
}: {
  panel: PagePanel | null
  children: ReactNode
}) {
  return (
    <PagePanelContext.Provider value={panel}>
      {children}
    </PagePanelContext.Provider>
  )
}

export function usePagePanel(): PagePanel | null {
  return useContext(PagePanelContext)
}

export function PagePanelToggle({
  site = 'page',
  className,
}: {
  site?: 'page' | 'panel'
  className?: string
}) {
  const panel = useContext(PagePanelContext)
  if (!panel) return null
  if ((site === 'panel') !== panel.expanded) return null
  const label = panel.expanded ? `Hide ${panel.name}` : `Show ${panel.name}`
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            ref={panel.buttonRef}
            aria-label={label}
            aria-controls={panel.controls}
            aria-expanded={panel.expanded}
            onClick={panel.toggle}
            className={cn('ob-shell-panel-toggle', className)}
          >
            <SidebarSimple size={16} aria-hidden />
          </button>
        }
      />
      <TooltipContent side="bottom">
        <span className="ob-shell-tooltip-line">
          {label}
          <ShortcutHint command="toggle-nav" />
        </span>
      </TooltipContent>
    </Tooltip>
  )
}
