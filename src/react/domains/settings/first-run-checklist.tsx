import { CheckCircle } from '../../icons'
import { Button } from '../../primitives/button'
import type { UserRole } from './types'

export type FirstRunAudience = 'admin' | 'member'

export type FirstRunStepId =
  'invite' | 'matter' | 'upload' | 'verify' | 'search'

export interface FirstRunSignals {
  hasInviteOrSecondMember: boolean
  hasMatter: boolean
  hasDocument: boolean
  hasVerificationRun: boolean
  hasRedactionRun: boolean
  hasRecentSearch: boolean
}

export interface FirstRunStep {
  id: FirstRunStepId
  title: string
  description: string
  done: boolean
}

export function firstRunAudience(
  role: UserRole | null | undefined,
): FirstRunAudience {
  return role === 'owner' || role === 'admin' ? 'admin' : 'member'
}

export function firstRunSteps(
  audience: FirstRunAudience,
  signals: FirstRunSignals,
): FirstRunStep[] {
  if (audience === 'admin') {
    return [
      {
        id: 'invite',
        title: 'Invite a colleague',
        description:
          'Add someone from your organisation so matters and reviews can be shared.',
        done: signals.hasInviteOrSecondMember,
      },
      {
        id: 'matter',
        title: 'Create a matter',
        description:
          'A matter holds one client instruction: its documents, its checks and the sources you rely on.',
        done: signals.hasMatter,
      },
      {
        id: 'upload',
        title: 'Upload a document',
        description:
          'Word, PDF or text. Every save becomes a stored version you can compare.',
        done: signals.hasDocument,
      },
      {
        id: 'verify',
        title: 'Run Verify on a document',
        description:
          'Verify checks a document’s citations and quotations against stored UK sources.',
        done: signals.hasVerificationRun,
      },
    ]
  }

  return [
    {
      id: 'matter',
      title: 'Create or open a matter',
      description:
        'A matter holds one client instruction: its documents, its checks and the sources you rely on.',
      done: signals.hasMatter,
    },
    {
      id: 'upload',
      title: 'Upload a document',
      description:
        'Word, PDF or text. Every save becomes a stored version you can compare.',
      done: signals.hasDocument,
    },
    {
      id: 'search',
      title: 'Try a search',
      description:
        'Search UK case law and legislation, then keep a source with the matter it belongs to.',
      done: signals.hasRecentSearch,
    },
    {
      id: 'verify',
      title: 'Run Verify or Redact on a document',
      description:
        'Both start from a document. Verify reads it for citations; Redact finds the personal details in it.',
      done: signals.hasVerificationRun || signals.hasRedactionRun,
    },
  ]
}

export function firstRunProgress(steps: readonly FirstRunStep[]) {
  return {
    done: steps.filter((step) => step.done).length,
    total: steps.length,
  }
}

export function firstRunComplete(steps: readonly FirstRunStep[]) {
  return steps.length > 0 && steps.every((step) => step.done)
}

const STEP_ACTIONS: Record<FirstRunStepId, string> = {
  invite: 'Invite in Settings',
  matter: 'New matter',
  upload: 'Choose a matter',
  verify: 'Run Verify',
  search: 'Open Search',
}

export interface FirstRunChecklistProps {
  steps: readonly FirstRunStep[]
  onDismiss?: () => void
  onAction?: (stepId: FirstRunStepId) => void
}

export function FirstRunChecklist({
  steps,
  onDismiss,
  onAction,
}: FirstRunChecklistProps) {
  const { done, total } = firstRunProgress(steps)
  const remaining = steps.filter((step) => !step.done)
  const completed = steps.filter((step) => step.done)

  return (
    <section aria-labelledby="first-run" className="ob-home-checklist">
      <div className="ob-home-section-head">
        <h2 id="first-run" className="ob-home-section-title">
          Getting started
        </h2>
        <span className="ob-settings-caption ob-settings-tabular">
          {done} of {total} done
        </span>
      </div>

      <div className="ob-home-checklist__card">
        <ol role="list" className="ob-home-checklist__list">
          {remaining.map((step) => (
            <li key={step.id} className="ob-home-checklist__item">
              <span aria-hidden className="ob-home-checklist__check" />
              <div className="ob-home-checklist__copy">
                <h3 className="ob-home-checklist__title">{step.title}</h3>
                <p className="ob-settings-muted">{step.description}</p>
              </div>
              <div className="ob-home-checklist__action">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onAction?.(step.id)}
                >
                  {STEP_ACTIONS[step.id]}
                </Button>
              </div>
            </li>
          ))}
        </ol>
        {completed.length > 0 ? (
          <p className="ob-home-checklist__completed">
            <CheckCircle
              size={18}
              aria-hidden
              className="ob-settings-success-icon"
            />
            <span>
              <span className="ob-sr">Done: </span>
              {completed.map((step) => step.title).join(' · ')}
            </span>
          </p>
        ) : null}
        <div className="ob-home-checklist__foot">
          <span className="ob-settings-caption">
            Steps tick from the work already stored here.
          </span>
          <Button variant="ghost" size="sm" onClick={onDismiss}>
            Hide checklist
          </Button>
        </div>
      </div>
    </section>
  )
}
