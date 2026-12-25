import {
  useCallback,
  type ComponentType,
  type DragEvent,
  type MouseEvent,
} from 'react'
import { FileText, House, PencilSimple, ShieldCheck, X } from '../icons'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../primitives/context-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { cn } from '../lib/cn'
import {
  DocumentTabSaveIndicator,
  SaveStateMark,
} from './document-tab-save-indicator'
import { formatShortcut } from './shell-shortcuts'
import type {
  AppPlatform,
  DocumentTabStatus,
  MatterTab,
  MatterTabKind,
} from './types'

type TabIconComponent = ComponentType<{
  size?: number
  className?: string
  'aria-hidden'?: boolean
}>

const TAB_ICONS = {
  overview: House,
  document: FileText,
  verify: ShieldCheck,
  redact: PencilSimple,
} satisfies Record<MatterTabKind, TabIconComponent>

export function TabIcon({
  kind,
  size = 13,
}: {
  kind: MatterTabKind
  size?: number
}) {
  const Icon = TAB_ICONS[kind]
  return <Icon size={size} aria-hidden className="ob-shell-tab__icon" />
}

export function tabAccessibleName(
  tab: MatterTab,
  status: DocumentTabStatus | null,
): string {
  const save = status?.save
  if (!save || save.indicator === 'none' || save.label === '') return tab.title
  return `${tab.title}, ${save.label}`
}

export interface MatterTabButtonProps {
  tab: MatterTab
  active: boolean
  platform?: AppPlatform
  status?: DocumentTabStatus | null
  isMac?: boolean
  onSelect?: (tab: MatterTab) => void
  onClose?: (tab: MatterTab) => void
  onPromote?: (id: string) => void
  onOpenToSide?: (id: string) => void
  onDelete?: (tab: MatterTab) => void
  onTabDrag?: (id: string | null) => void
}

export function MatterTabButton({
  tab,
  active,
  platform = 'web',
  status = null,
  isMac,
  onSelect,
  onClose,
  onPromote,
  onOpenToSide,
  onDelete,
  onTabDrag,
}: MatterTabButtonProps) {
  const pinned = tab.kind === 'overview'
  const labelButton = (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      aria-label={tabAccessibleName(tab, status)}
      onClick={() => onSelect?.(tab)}
      onDoubleClick={() => onPromote?.(tab.id)}
      className={cn(
        'ob-shell-tab__label',
        pinned && 'ob-shell-tab__label--pinned',
      )}
    >
      <TabIcon kind={tab.kind} />
      {pinned ? null : (
        <span
          className={cn(
            'ob-shell-tab__title',
            tab.preview && 'ob-shell-tab__title--preview',
          )}
        >
          {tab.title}
        </span>
      )}
    </button>
  )
  const keepInView = useCallback(
    (node: HTMLDivElement | null) => {
      if (!active || !node || typeof node.scrollIntoView !== 'function') return
      node.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    },
    [active],
  )
  const onDragStart = (event: DragEvent<HTMLDivElement>) => {
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', tab.id)
    }
    onTabDrag?.(tab.id)
  }
  const onAuxClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 1) return
    event.preventDefault()
    onClose?.(tab)
  }
  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={
          <div
            ref={keepInView}
            draggable
            onDragStart={onDragStart}
            onDragEnd={() => onTabDrag?.(null)}
            onAuxClick={onAuxClick}
            className={cn('ob-shell-tab', active && 'is-active')}
          >
            {pinned ? (
              <Tooltip>
                <TooltipTrigger render={labelButton} />
                <TooltipContent side="bottom">{tab.title}</TooltipContent>
              </Tooltip>
            ) : (
              labelButton
            )}
            <DocumentTabSaveIndicator state={status?.save ?? null} />
            {pinned ? null : (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-label={`Close ${tab.title}`}
                      onClick={() => onClose?.(tab)}
                      className="ob-shell-tab__close"
                    >
                      <X size={11} aria-hidden />
                    </button>
                  }
                />
                <TooltipContent side="bottom">
                  <span className="ob-shell-tooltip-line">
                    Close tab
                    {platform === 'desktop' ? (
                      <SaveShortcutHint isMac={isMac} />
                    ) : null}
                  </span>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        }
      />
      <ContextMenuContent aria-label={`${tab.title} tab actions`}>
        <ContextMenuItem
          disabled={tab.kind !== 'document' || !onOpenToSide}
          onClick={() => onOpenToSide?.(tab.id)}
        >
          Open to the side
        </ContextMenuItem>
        {pinned ? null : (
          <ContextMenuItem onClick={() => onClose?.(tab)}>
            Close tab
          </ContextMenuItem>
        )}
        {onDelete ? (
          <>
            <ContextMenuSeparator />
            <ContextMenuItem
              onClick={() => onDelete(tab)}
              className="ob-shell-menu-item--danger"
            >
              Delete document
            </ContextMenuItem>
          </>
        ) : null}
      </ContextMenuContent>
    </ContextMenu>
  )
}

function SaveShortcutHint({ isMac }: { isMac?: boolean }) {
  return (
    <span className="ob-shell-shortcut">
      <span className="ob-kbd">{formatShortcut(['primary', 'W'], isMac)}</span>
    </span>
  )
}

export function TabMenuSaveMark({
  status,
}: {
  status?: DocumentTabStatus | null
}) {
  return <SaveStateMark state={status?.save ?? null} />
}
