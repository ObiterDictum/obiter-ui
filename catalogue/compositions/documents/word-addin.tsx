import { useState } from 'react'
import {
  WordAddinShellView,
  WordAddinTabPanel,
  type WordAddinTabId,
} from '@obiter/ui/settings'

const TAB_COPY: Record<WordAddinTabId, { title: string; copy: string }> = {
  agent: {
    title: 'Agent',
    copy: 'Ask Heilbron about the selected clause; suggested edits become tracked changes in Word after review.',
  },
  changes: {
    title: 'Changes',
    copy: 'Review tracked changes inserted by Obiter before accepting them in Microsoft Word.',
  },
  verify: {
    title: 'Verify',
    copy: 'Check citations and quotations in the current document against stored UK sources.',
  },
  redact: {
    title: 'Redact',
    copy: 'Detect and review candidate personal details before exporting a redacted copy.',
  },
  matter: {
    title: 'Matter',
    copy: 'Saved sources and matter artefacts stay with the matter this document belongs to.',
  },
}

export function WordAddinComposition() {
  const [tab, setTab] = useState<WordAddinTabId>('agent')
  const active = TAB_COPY[tab]
  return (
    <WordAddinShellView activeTab={tab} onTabChange={setTab}>
      <WordAddinTabPanel tab={tab} title={active.title}>
        <p className="ob-settings-muted">{active.copy}</p>
      </WordAddinTabPanel>
    </WordAddinShellView>
  )
}
