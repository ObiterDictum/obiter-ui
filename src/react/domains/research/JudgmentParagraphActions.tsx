import { useState } from 'react'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../../primitives/menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../../primitives/tooltip'
import { cn } from '../../lib/cn'
import { formatJudgmentCitation } from './judgment-helpers'

export type JudgmentCopyKind = 'quote' | 'citation' | 'link'

export interface JudgmentParagraphActionsProps {
  number: number
  text: string
  name: string
  citation: string | null
  page?: number
  paragraphHref?: string
  onCopy?: (kind: JudgmentCopyKind, value: string) => void
  className?: string
}

export function JudgmentParagraphActions({
  number,
  text,
  name,
  citation,
  page,
  paragraphHref,
  onCopy,
  className,
}: JudgmentParagraphActionsProps) {
  const [status, setStatus] = useState<string | null>(null)
  async function copy(kind: JudgmentCopyKind) {
    const formatted = formatJudgmentCitation(
      name,
      citation,
      number,
      number,
      page,
    ).text
    const fallback = `#para-${number}`
    const link = paragraphHref
      ? new URL(
          paragraphHref,
          typeof window === 'undefined'
            ? 'https://example.invalid'
            : window.location.href,
        ).href
      : typeof window === 'undefined'
        ? fallback
        : `${window.location.href.split('#')[0]}#para-${number}`
    const value =
      kind === 'link'
        ? link
        : kind === 'quote'
          ? `${text}\n${formatted}`
          : formatted
    try {
      if (onCopy) onCopy(kind, value)
      else await navigator.clipboard.writeText(value)
      setStatus('Copied')
    } catch {
      setStatus('Could not copy')
    }
  }
  return (
    <Menu>
      <Tooltip>
        <TooltipTrigger
          render={<MenuTrigger />}
          aria-label={`Paragraph ${number} actions`}
          className={cn('ob-research-gutter-button', className)}
        >
          <span>{number}</span>
        </TooltipTrigger>
        <TooltipContent>Paragraph actions</TooltipContent>
      </Tooltip>
      <MenuContent align="start">
        <MenuItem onClick={() => void copy('quote')}>
          Copy with citation
        </MenuItem>
        <MenuItem onClick={() => void copy('citation')}>Copy citation</MenuItem>
        <MenuItem onClick={() => void copy('link')}>Copy link</MenuItem>
      </MenuContent>
      <span role="status" aria-live="polite" className="ob-sr">
        {status}
      </span>
    </Menu>
  )
}
