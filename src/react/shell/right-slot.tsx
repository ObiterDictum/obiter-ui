import type { ReactNode } from 'react'
import { Tabs, TabsList, TabsTrigger } from '../primitives/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { cn } from '../lib/cn'
import type { ShellIconComponent } from './types'

export type RightSlotTabId = 'agent' | 'comments' | 'checks' | 'history'

export interface RightSlotTab {
  id: RightSlotTabId
  label: string
  icon: ShellIconComponent
  content: ReactNode
}

export interface RightSlotProps {
  tabs: readonly RightSlotTab[]
  tab: RightSlotTabId
  onTabChange: (tab: RightSlotTabId) => void
  panelLabel?: string
  className?: string
}

export function RightSlot({
  tabs,
  tab,
  onTabChange,
  panelLabel,
  className,
}: RightSlotProps) {
  const active = tabs.find((item) => item.id === tab) ?? tabs[0]
  if (!active) return null
  return (
    <aside
      aria-label={panelLabel ?? `${active.label} panel`}
      className={cn('ob-shell-right-slot', className)}
    >
      <Tabs
        value={active.id}
        onValueChange={(value) => {
          const next = tabs.find((item) => item.id === value)
          if (next) onTabChange(next.id)
        }}
        className="ob-shell-right-slot__tabs-root"
      >
        {tabs.length > 1 ? (
          <div className="ob-shell-right-slot__head">
            <TabsList
              aria-label="Panel tabs"
              className="ob-tabs__list ob-shell-right-slot__tabs"
            >
              {tabs.map((item) =>
                item.id === active.id ? (
                  <RightSlotTabTrigger key={item.id} tab={item} open />
                ) : (
                  <Tooltip key={item.id}>
                    <TooltipTrigger
                      render={<RightSlotTabTrigger tab={item} open={false} />}
                    />
                    <TooltipContent side="bottom">{item.label}</TooltipContent>
                  </Tooltip>
                ),
              )}
            </TabsList>
          </div>
        ) : null}
        <div className="ob-shell-right-slot__body">{active.content}</div>
      </Tabs>
    </aside>
  )
}

function RightSlotTabTrigger({
  tab,
  open,
  ...props
}: {
  tab: RightSlotTab
  open: boolean
  value?: string
  className?: string
}) {
  const Icon = tab.icon
  return (
    <TabsTrigger
      {...props}
      value={tab.id}
      className={cn(
        'ob-shell-right-slot__trigger',
        open ? 'is-open' : 'is-collapsed',
      )}
    >
      <Icon
        size={14}
        className="ob-shell-right-slot__trigger-icon"
        aria-hidden
      />
      <span className={open ? 'ob-shell-right-slot__trigger-label' : 'ob-sr'}>
        {tab.label}
      </span>
    </TabsTrigger>
  )
}
