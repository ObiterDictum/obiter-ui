import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogTitle,
} from '../primitives/dialog'

export interface WelcomeStep {
  id: string
  title: string
  art?: ReactNode
  body: ReactNode
}

export interface WelcomeGuideDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  steps: readonly WelcomeStep[]
  initialStep?: number
  onMarkSeen?: () => void
  onFinish?: () => void
}

export function WelcomeGuideDialog({
  open,
  onOpenChange,
  steps,
  initialStep = 0,
  onMarkSeen,
  onFinish,
}: WelcomeGuideDialogProps) {
  const [at, setAt] = useState(() =>
    Math.min(Math.max(initialStep, 0), Math.max(steps.length - 1, 0)),
  )
  const primaryRef = useRef<HTMLButtonElement>(null)
  if (steps.length === 0) return null
  const step = steps[Math.min(at, steps.length - 1)]
  if (!step) return null
  const last = at === steps.length - 1

  function go(index: number) {
    setAt(Math.min(Math.max(index, 0), steps.length - 1))
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowRight') go(at + 1)
    else if (event.key === 'ArrowLeft') go(at - 1)
    else return
    event.preventDefault()
  }

  function close() {
    onMarkSeen?.()
    setAt(initialStep)
    onOpenChange(false)
  }

  function finish() {
    close()
    onFinish?.()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close()
      }}
    >
      <DialogContent
        size="md"
        initialFocus={primaryRef}
        className="ob-welcome-dialog"
      >
        <div className="ob-welcome" onKeyDown={onKeyDown}>
          <DialogCloseButton />
          <div className="ob-welcome__body">
            {step.art ? (
              <div aria-hidden="true" className="ob-welcome__art">
                {step.art}
              </div>
            ) : null}
            <div aria-live="polite" className="ob-welcome__heading">
              <p className="ob-welcome__count">
                Step {at + 1} of {steps.length}
              </p>
              <DialogTitle className="ob-welcome__title">
                {step.title}
              </DialogTitle>
            </div>
            <div className="ob-welcome__content">{step.body}</div>
          </div>
          <div className="ob-welcome__foot">
            <ol aria-label="Guide steps" className="ob-welcome__steps">
              {steps.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-label={`Step ${index + 1}: ${item.title}`}
                    aria-current={index === at ? 'step' : undefined}
                    onClick={() => go(index)}
                    className="ob-welcome__step"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'ob-welcome__dot',
                        index === at && 'is-active',
                      )}
                    />
                  </button>
                </li>
              ))}
            </ol>
            <div className="ob-welcome__actions">
              {last ? null : (
                <Button variant="ghost" onClick={close}>
                  Skip
                </Button>
              )}
              {at > 0 ? (
                <Button variant="secondary" onClick={() => go(at - 1)}>
                  Back
                </Button>
              ) : null}
              <Button
                ref={primaryRef}
                onClick={last ? finish : () => go(at + 1)}
              >
                {last ? 'Get started' : 'Next'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
