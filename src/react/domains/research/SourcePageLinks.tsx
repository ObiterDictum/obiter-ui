import { buttonClassName } from '../../primitives/button'
import { ArrowUpRight } from '../../icons'

export interface SourcePageLinksProps {
  sourceUrl: string
  backHref?: string
  backLabel?: string
}

export function SourcePageLinks({
  sourceUrl,
  backHref = '#search',
  backLabel = 'Back to search',
}: SourcePageLinksProps) {
  return (
    <>
      <a
        className={buttonClassName({ variant: 'secondary', size: 'md' })}
        href={sourceUrl}
        target="_blank"
        rel="noreferrer noopener"
      >
        Open original
        <ArrowUpRight aria-hidden size={14} />
      </a>
      <a
        className={buttonClassName({ variant: 'ghost', size: 'md' })}
        href={backHref}
      >
        {backLabel}
      </a>
    </>
  )
}
