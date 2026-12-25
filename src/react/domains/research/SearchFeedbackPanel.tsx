import { Button } from '../../primitives/button'
import { Card, CardBody } from '../../primitives/card'
import { cn } from '../../lib/cn'

export interface SearchFeedbackPanelProps {
  action?: {
    label: string
    onClick: () => void
  }
  searchLinks?: Array<{ label: string; href: string }>
  body: string
  eyebrow: string
  title: string
  tone?: 'neutral' | 'warning' | 'error'
  className?: string
}

export function SearchFeedbackPanel({
  action,
  searchLinks = [],
  body,
  eyebrow,
  title,
  tone = 'neutral',
  className,
}: SearchFeedbackPanelProps) {
  return (
    <Card
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('ob-research-feedback', className)}
    >
      <CardBody className="ob-research-feedback__body">
        <p className="ob-research-feedback__eyebrow">{eyebrow}</p>
        <h2 className="ob-research-feedback__title">{title}</h2>
        <p className="ob-research-feedback__text">{body}</p>
        {action ? (
          <div className="ob-research-feedback__action">
            <Button variant="secondary" size="sm" onClick={action.onClick}>
              {action.label}
            </Button>
          </div>
        ) : null}
        {searchLinks.length > 0 ? (
          <div className="ob-research-feedback__links">
            <p className="ob-research-feedback__links-title">
              Search the public sources
            </p>
            {searchLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="ob-research-feedback__link"
              >
                {link.label}
              </a>
            ))}
          </div>
        ) : null}
      </CardBody>
    </Card>
  )
}
