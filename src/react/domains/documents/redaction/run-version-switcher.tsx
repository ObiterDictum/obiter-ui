import { Select } from '../../../primitives/select'
import { StatusDot } from '../../../primitives/status-dot'
import { runStatusCopy } from './run-row'
import { formatDate } from './span-copy'
import type { RunSummary } from './types'

export interface RunVersionSwitcherProps {
  runs: readonly RunSummary[]
  value: string
  onChange: (runId: string) => void
  label?: string
  className?: string
}

export function RunVersionSwitcher({
  runs,
  value,
  onChange,
  label = 'Run and version',
  className,
}: RunVersionSwitcherProps) {
  const current = runs.find((run) => run.id === value)
  return (
    <div
      className={
        className ? `rd-version-switcher ${className}` : 'rd-version-switcher'
      }
    >
      <Select
        label={label}
        size="compact"
        value={value}
        onValueChange={(next) => {
          if (next) onChange(next)
        }}
        options={runs.map((run) => ({
          value: run.id,
          label: `${run.sourceFilename} · ${runStatusCopy[run.status].label}${
            run.documentVersion ? ` · v${String(run.documentVersion)}` : ''
          }`,
        }))}
      />
      {current ? (
        <p className="rd-version-switcher__meta">
          <StatusDot tone={runStatusCopy[current.status].tone}>
            {runStatusCopy[current.status].label}
          </StatusDot>
          <span>
            {current.reviewedCount} of {current.totalSpans} decided ·{' '}
            {formatDate(current.createdAt)}
          </span>
        </p>
      ) : null}
    </div>
  )
}
