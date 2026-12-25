import { createContext, useContext } from 'react'
import { SidebarSimple } from '../../icons/shell'
import { KeyboardHint } from '../../primitives/keyboard-hint'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../../primitives/tooltip'

export interface AgentPanelPrompt {
  id: number
  text: string
}

export interface AgentPanelContextValue {
  open: boolean
  toggle: () => void
  openWithPrompt?: (prompt: string) => void
  pendingPrompt?: AgentPanelPrompt | null
  consumePendingPrompt?: (id: number) => void
}

export const AgentPanelContext = createContext<AgentPanelContextValue | null>(
  null,
)

export function useAgentPanel() {
  return useContext(AgentPanelContext)
}

export interface AgentPanelToggleProps {
  controlsId?: string
  shortcutLabel?: string
  className?: string
}

export function AgentPanelToggle({
  controlsId = 'app-shell-right-slot',
  shortcutLabel = 'Ctrl J',
  className,
}: AgentPanelToggleProps) {
  const panel = useAgentPanel()
  if (!panel) return null
  const label = panel.open ? 'Hide agent panel' : 'Show agent panel'
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            aria-expanded={panel.open}
            aria-controls={controlsId}
            onClick={panel.toggle}
            className={
              className
                ? `ob-agent-panel-toggle ${className}`
                : 'ob-agent-panel-toggle'
            }
          >
            <SidebarSimple size={16} aria-hidden="true" />
          </button>
        }
      />
      <TooltipContent>
        <span className="ob-agent-panel-toggle__tip">
          {label}
          <KeyboardHint>{shortcutLabel}</KeyboardHint>
        </span>
      </TooltipContent>
    </Tooltip>
  )
}
