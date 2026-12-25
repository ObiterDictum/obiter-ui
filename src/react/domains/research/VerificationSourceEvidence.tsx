import { cn } from '../../lib/cn'
import { verificationWordDiff, type DiffWord } from './verification-diff'
import type {
  VerificationEvidencePassage,
  VerificationFindingView,
} from './types'

function HighlightedWords({
  words,
  start = 0,
  end = Infinity,
}: {
  words: DiffWord[]
  start?: number
  end?: number
}) {
  let offset = 0
  return words.map((word, index) => {
    const from = offset
    offset += word.text.length
    const text = word.text.slice(
      Math.max(0, start - from),
      Math.max(0, end - from),
    )
    if (!text) return null
    return word.changed ? (
      <mark key={index} className="ob-research-evidence__diff-mark">
        {text}
      </mark>
    ) : (
      text
    )
  })
}

export interface VerificationSourceEvidenceProps {
  finding: VerificationFindingView
  passages?: readonly VerificationEvidencePassage[]
  state?: 'loading' | 'error' | 'ready'
  errorMessage?: string | null
  onRetry?: () => void
  className?: string
}

export function VerificationSourceEvidence({
  finding,
  passages = [],
  state = 'ready',
  errorMessage,
  onRetry,
  className,
}: VerificationSourceEvidenceProps) {
  if (state === 'loading') {
    return (
      <p role="status" className="ob-research-evidence__state">
        Loading the checked source passage…
      </p>
    )
  }
  if (state === 'error') {
    return (
      <div
        role="alert"
        className="ob-research-evidence__state ob-research-evidence__state--error"
      >
        <p>
          {errorMessage ??
            'The checked source passage could not be loaded. Please try opening the evidence again.'}
        </p>
        {onRetry ? (
          <button
            type="button"
            className="ob-research-linkbutton"
            onClick={onRetry}
          >
            Retry
          </button>
        ) : null}
      </div>
    )
  }
  const byId = new Map(passages.map((passage) => [passage.evidenceId, passage]))
  const resolved = finding.evidence.map((item) => byId.get(item.id))
  const source = resolved.map((passage) => passage?.text ?? '').join('\n\n')
  const complete = resolved.length > 0 && resolved.every(Boolean)
  let sourceOffset = 0
  const diff =
    finding.type === 'quote_fidelity' && complete
      ? verificationWordDiff(finding.excerpt, source)
      : null
  return (
    <div className={cn('ob-research-evidence', className)}>
      {finding.type === 'quote_fidelity' && complete ? (
        <div className="ob-research-evidence__block">
          <p className="ob-research-evidence__label">Draft quotation</p>
          <p className="ob-research-evidence__text">
            {diff ? <HighlightedWords words={diff.draft} /> : finding.excerpt}
          </p>
        </div>
      ) : null}
      {finding.evidence.map((item, index) => {
        const passage = resolved[index]
        const start = sourceOffset
        sourceOffset += (passage?.text.length ?? 0) + 2
        return (
          <div key={item.id} className="ob-research-evidence__block">
            <p className="ob-research-evidence__label">
              {finding.authorityLabel} · {item.label}
            </p>
            {passage ? (
              <p className="ob-research-evidence__text">
                {diff ? (
                  <HighlightedWords
                    words={diff.source}
                    start={start}
                    end={start + passage.text.length}
                  />
                ) : (
                  passage.text
                )}
              </p>
            ) : (
              <p className="ob-research-evidence__text ob-research-evidence__text--muted">
                The checked source passage is unavailable for this evidence. Run
                verification again to preserve the source text.
              </p>
            )}
          </div>
        )
      })}
      {diff ? (
        <p className="ob-research-evidence__note">
          Underlined highlights show differing words in the draft quotation and
          the closest source passage.
        </p>
      ) : null}
      {finding.type === 'quote_fidelity' && complete && !diff ? (
        <p className="ob-research-evidence__note">
          Word highlighting is unavailable for these long excerpts.
        </p>
      ) : null}
      {finding.evidence.length === 0 ? (
        <p className="ob-research-evidence__note">
          No source evidence attached.
        </p>
      ) : null}
    </div>
  )
}
