import { useState, type ReactNode } from 'react'
import {
  MatterArtefactsTab,
  RedactTab,
  VerifyTab,
  type WordAddinVerifyFinding,
} from '@obiter/ui/research'
import { AuthorityMapComposition } from './authority-map'
import { CaseLawComposition } from './case-law'
import { LegislationActComposition } from './legislation-act'
import { LegislationProvisionComposition } from './legislation-provision'
import { SearchComposition } from './search'
import { VerifyComposition } from './verify'

function WordAddinTabsComposition() {
  const [verifyRan, setVerifyRan] = useState(false)
  const [spans, setSpans] = useState(false)
  const findings: WordAddinVerifyFinding[] = [
    {
      citation: '[2026] EWHC 114 (Synthetic)',
      status: 'verified',
      summary: 'Citation matches a stored synthetic judgment.',
    },
    {
      citation: '[2026] EWHC 999 (Synthetic)',
      status: 'uncertain',
      summary: 'Review the source: no stored judgment matches this citation.',
    },
  ]
  return (
    <div className="ob-research-addin-demo">
      <div className="ob-research-addin-demo__card">
        <p className="ob-research-addin-demo__title">Verify tab</p>
        <VerifyTab
          matterId="m-1042"
          findings={verifyRan ? findings : []}
          onVerify={() => setVerifyRan(true)}
          onJumpToCitation={() => undefined}
        />
      </div>
      <div className="ob-research-addin-demo__card">
        <p className="ob-research-addin-demo__title">Redact tab</p>
        <RedactTab
          matterId="m-1042"
          spans={
            spans
              ? [
                  {
                    label: 'Person name',
                    text: 'Alex Morgan',
                    replacement: '[REDACTED]',
                  },
                ]
              : []
          }
          onDetect={() => setSpans(true)}
          onApplyRedaction={() => undefined}
          onJumpToSpan={() => undefined}
        />
      </div>
      <div className="ob-research-addin-demo__card">
        <p className="ob-research-addin-demo__title">Matter artefacts tab</p>
        <MatterArtefactsTab
          documents={[
            {
              id: 'doc-statement-of-case',
              name: 'Statement of case — draft.docx',
              logicalKey: 'statement-of-case',
              currentVersion: {
                versionNumber: 3,
                filename: 'Statement of case — draft.docx',
              },
            },
            {
              id: 'doc-bundle',
              logicalKey: 'hearing-bundle',
            },
          ]}
        />
      </div>
    </div>
  )
}

function Panel({
  title,
  description,
  children,
  id,
}: {
  title: string
  description: string
  children: ReactNode
  id?: string
}) {
  return (
    <article className="ob-research-section-panel" id={id}>
      <div className="ob-research-section-panel__head">
        <h3 className="ob-research-section-panel__title">{title}</h3>
        <p className="ob-research-section-panel__note">{description}</p>
      </div>
      {children}
    </article>
  )
}

export function ResearchCatalogue() {
  return (
    <section className="catalogue-section ob-research-catalogue" id="search">
      <div className="catalogue-section__head">
        <h2>Search, citations and evidence</h2>
        <p>
          Search chrome, facets, result list and preview, judgment and
          legislation readers, authority map, citation verification states,
          evidence cards and empty or error states. Synthetic UK legal data
          only.
        </p>
      </div>
      <div className="ob-research-catalogue__list">
        <Panel
          id="search-results"
          title="Legal search"
          description="Controlled search bar, result list, facets, preview, keyboard shortcuts and empty, loading or error feedback."
        >
          <SearchComposition />
        </Panel>
        <Panel
          id="search-case-law"
          title="Case law reader"
          description="Judgment front page, paragraph tools, in-case search, citation links, licence notices and paragraph preview dialog."
        >
          <CaseLawComposition />
        </Panel>
        <Panel
          id="search-legislation"
          title="Legislation act reader"
          description="Contents sidebar, provision body, withholding and repeal states, historical wording and official source links."
        >
          <LegislationActComposition />
        </Panel>
        <Panel
          id="legislation-provision"
          title="Legislation provision"
          description="Provision wording, subsections, amendment history and source metadata."
        >
          <LegislationProvisionComposition />
        </Panel>
        <Panel
          id="search-authority-map"
          title="Authority map"
          description="Concept, test and authority catalogue with a synthetic verified-connection graph."
        >
          <AuthorityMapComposition />
        </Panel>
        <Panel
          id="verification"
          title="Verification and evidence"
          description="Verification dock, filterable findings, citation verdict pills, marker layer, evidence panel and dismiss dialog."
        >
          <VerifyComposition />
        </Panel>
        <Panel
          id="word-addin-tabs"
          title="Word add-in tabs"
          description="Verify, Redact and matter artefacts tab panels with empty, running and populated states."
        >
          <WordAddinTabsComposition />
        </Panel>
      </div>
    </section>
  )
}

export {
  AuthorityMapComposition,
  CaseLawComposition,
  LegislationActComposition,
  LegislationProvisionComposition,
  SearchComposition,
  VerifyComposition,
}
