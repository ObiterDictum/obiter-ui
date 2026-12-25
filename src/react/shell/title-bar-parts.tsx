import type { ReactNode, Ref } from 'react'
import { CaretRight } from '../icons/shell'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { cn } from '../lib/cn'
import { PaletteTrigger } from './palette-trigger'
import type { Crumb } from './types'

export const iconButtonClass = 'ob-shell-title-icon'
export const titleIconClass = 'ob-shell-title-icon ob-shell-title-icon--current'

export function TitleButton({
  label,
  onClick,
  buttonRef,
  children,
  className,
}: {
  label: string
  onClick: () => void
  buttonRef?: Ref<HTMLButtonElement>
  children: ReactNode
  className?: string
}) {
  const button = (
    <button
      type="button"
      ref={buttonRef}
      aria-label={label}
      onClick={onClick}
      className={cn(iconButtonClass, className)}
    >
      {children}
    </button>
  )
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

function CrumbSeparator() {
  return (
    <CaretRight
      size={12}
      aria-hidden
      className="ob-shell-breadcrumb__separator"
    />
  )
}

export function BreadcrumbNav({
  trail,
  orgName,
  homeHref = '#home',
  onHome,
  lastCrumbSlot,
  className,
  label = 'Breadcrumb',
}: {
  trail: readonly Crumb[]
  orgName?: string | null
  homeHref?: string
  onHome?: () => void
  lastCrumbSlot?: ReactNode
  className?: string
  label?: string
}) {
  return (
    <nav aria-label={label} className={cn('ob-shell-breadcrumb', className)}>
      {orgName ? (
        <>
          <a
            href={homeHref}
            onClick={onHome}
            className="ob-shell-breadcrumb__link ob-shell-breadcrumb__org"
          >
            {orgName}
          </a>
          <CrumbSeparator />
        </>
      ) : null}
      {trail.map((crumb, index) => {
        const last = index === trail.length - 1
        return (
          <span
            key={`${crumb.label}-${index}`}
            className="ob-shell-breadcrumb__item"
          >
            {index > 0 ? <CrumbSeparator /> : null}
            {last && lastCrumbSlot ? (
              lastCrumbSlot
            ) : crumb.href || crumb.onClick ? (
              <a
                href={crumb.href ?? '#'}
                onClick={crumb.onClick}
                className="ob-shell-breadcrumb__link"
              >
                {crumb.label}
              </a>
            ) : (
              <span className="ob-shell-breadcrumb__current">
                {crumb.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

export function TitleBarActions({
  showSearch = true,
  updateNotice,
  onOpenPalette,
  isMac,
}: {
  showSearch?: boolean
  updateNotice?: ReactNode
  onOpenPalette?: (trigger: HTMLElement | null) => void
  isMac?: boolean
}) {
  return (
    <>
      {updateNotice}
      {showSearch ? (
        <PaletteTrigger
          variant="title-bar"
          onOpen={onOpenPalette}
          isMac={isMac}
        />
      ) : null}
    </>
  )
}
