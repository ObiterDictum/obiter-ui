import type { ReactNode } from 'react'
import { Button } from '../../primitives/button'
import { cn } from '../../lib/cn'

export type WordAddinTabId =
  'agent' | 'changes' | 'verify' | 'redact' | 'matter'

export const WORD_ADDIN_TABS: readonly {
  id: WordAddinTabId
  label: string
}[] = [
  { id: 'agent', label: 'Agent' },
  { id: 'changes', label: 'Changes' },
  { id: 'verify', label: 'Verify' },
  { id: 'redact', label: 'Redact' },
  { id: 'matter', label: 'Matter' },
]

export interface WordAddinShellViewProps {
  status?: 'loading' | 'unauthenticated' | 'error' | 'ready'
  error?: string | null
  organisationName?: string
  matterName?: string
  activeTab?: WordAddinTabId
  onTabChange?: (tab: WordAddinTabId) => void
  onRetry?: () => void
  children?: ReactNode
  className?: string
}

export function WordAddinShellView({
  status = 'ready',
  error = null,
  organisationName = 'Your organisation',
  matterName = 'Current matter',
  activeTab = 'agent',
  onTabChange,
  onRetry,
  children,
  className,
}: WordAddinShellViewProps) {
  if (status === 'loading') {
    return (
      <div className={cn('ob-word-shell', className)}>
        <main className="ob-word-shell__state" role="status">
          Connecting to Obiter…
        </main>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className={cn('ob-word-shell', className)}>
        <main className="ob-word-shell__state">
          <h1 className="ob-word-shell__title">Sign in to Obiter</h1>
          <p className="ob-word-shell__copy">
            Sign in to your Obiter account in this browser session to use Agent,
            Verify, Redact, and Matter artefacts inside Microsoft Word.
          </p>
          <Button size="sm" onClick={onRetry}>
            Check session again
          </Button>
        </main>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={cn('ob-word-shell', className)}>
        <main className="ob-word-shell__state">
          <h1 className="ob-word-shell__title">Unable to connect</h1>
          <p role="alert" className="ob-word-shell__error">
            {error ?? 'Could not load Obiter session.'}
          </p>
          <Button size="sm" variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        </main>
      </div>
    )
  }

  return (
    <div className={cn('ob-word-shell', className)}>
      <header className="ob-word-shell__header">
        <div className="ob-word-shell__workspace">
          <span className="ob-word-shell__brand">Obiter for Word</span>
          <span className="ob-word-shell__org">{organisationName}</span>
        </div>
        <span className="ob-word-shell__matter">{matterName}</span>
      </header>
      <nav aria-label="Obiter Word sections" className="ob-word-shell__tabs">
        {WORD_ADDIN_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            className={cn(
              'ob-word-shell__tab',
              activeTab === tab.id && 'is-active',
            )}
            onClick={() => onTabChange?.(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <main className="ob-word-shell__body">{children}</main>
    </div>
  )
}

export function WordAddinTabPanel({
  tab,
  title,
  children,
}: {
  tab: WordAddinTabId
  title: string
  children?: ReactNode
}) {
  return (
    <section aria-label={title} data-word-tab={tab} className="ob-word-panel">
      <h2 className="ob-word-panel__title">{title}</h2>
      {children}
    </section>
  )
}
