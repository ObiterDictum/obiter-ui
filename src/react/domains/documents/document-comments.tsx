import type { ReactNode } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { cn } from '../../lib/cn'

export interface CommentReply {
  id: string
  author: string
  time: string
  body: ReactNode
}

export interface CommentRepliesProps {
  replies: readonly CommentReply[]
  className?: string
}

export function CommentReplies({ replies, className }: CommentRepliesProps) {
  if (replies.length === 0) return null
  return (
    <ul className={cn('ob-comment-replies', className)}>
      {replies.map((reply) => (
        <li key={reply.id} className="ob-comment-reply">
          <p className="ob-comment-reply__meta">
            <span className="ob-comment-reply__author">{reply.author}</span>
            <span aria-hidden="true"> · </span>
            <span>{reply.time}</span>
          </p>
          <div className="ob-comment-reply__body">{reply.body}</div>
        </li>
      ))}
    </ul>
  )
}

export interface CommentCardProps {
  author: string
  initials?: string
  time: string
  body: ReactNode
  anchor?: string
  resolved?: boolean
  active?: boolean
  imported?: boolean
  replies?: readonly CommentReply[]
  onResolve?: () => void
  onReply?: () => void
  className?: string
}

export function CommentCard({
  author,
  initials,
  time,
  body,
  anchor,
  resolved = false,
  active = false,
  imported = false,
  replies = [],
  onResolve,
  onReply,
  className,
}: CommentCardProps) {
  return (
    <article
      className={cn('ob-comment-card', className)}
      data-resolved={resolved}
      data-active={active}
      aria-label={`Comment by ${author}`}
    >
      <header className="ob-comment-card__head">
        <span className="ob-comment-avatar" aria-hidden="true">
          {initials ??
            author
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)}
        </span>
        <div className="ob-comment-card__meta">
          <p className="ob-comment-card__author">{author}</p>
          <p className="ob-comment-card__time">
            {time}
            {anchor ? ` · ${anchor}` : ''}
          </p>
        </div>
        <div className="ob-comment-card__badges">
          {imported ? <Badge tone="neutral">Imported from Word</Badge> : null}
          {resolved ? <Badge tone="success">Resolved</Badge> : null}
        </div>
      </header>
      <div className="ob-comment-card__body">{body}</div>
      <CommentReplies replies={replies} />
      {onResolve || onReply ? (
        <footer className="ob-comment-card__foot">
          {onReply ? (
            <Button variant="ghost" size="sm" onClick={onReply}>
              Reply
            </Button>
          ) : null}
          {onResolve ? (
            <Button variant="ghost" size="sm" onClick={onResolve}>
              {resolved ? 'Reopen' : 'Resolve'}
            </Button>
          ) : null}
        </footer>
      ) : null}
    </article>
  )
}

export interface ImportedCommentCardProps extends Omit<
  CommentCardProps,
  'imported'
> {}

export function ImportedCommentCard(props: ImportedCommentCardProps) {
  return <CommentCard {...props} imported />
}
