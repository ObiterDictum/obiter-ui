import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@obiter/ui/fonts.css'
import './catalogue.css'
import {
  ObiterMark,
  THEME_STORAGE_KEY,
  ThemeToggle,
  ToastProvider,
  Toaster,
  applyAppTheme,
} from '@obiter/ui'
import { ReviewWorkbench } from './compositions/documents/review-workbench'
import { DocumentsRedactionCatalogue } from './compositions/documents/documents-redaction'
import { ShellCatalogue } from './compositions/shell/shell'
import { AgentCatalogue } from './compositions/agent/agent'
import { SettingsCatalogue } from './compositions/settings/settings'
import { ResearchCatalogue } from './compositions/research'
import { TablesCatalogue } from './compositions/tables/tables'
import { OverlaysCatalogue } from './compositions/overlays/overlays'
import { ControlsCatalogue } from './compositions/controls/controls'
import { DesignStandardCatalogue } from './compositions/design-standard/design-standard'
import { ComponentsGallery, StandardsChecklist } from './primitives'

const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
applyAppTheme(saved === 'dark' || saved === 'system' ? saved : 'light')

function App() {
  return (
    <ToastProvider>
      <a className="catalogue-skip" href="#main">
        Skip to content
      </a>
      <header className="catalogue-topbar">
        <div className="catalogue-topbar__inner">
          <a className="catalogue-brand" href="#top">
            <ObiterMark title="" />
            <span>Obiter UI</span>
          </a>
          <nav className="catalogue-nav" aria-label="Catalogue sections">
            <a href="#workflow">Review workflow</a>
            <a href="#documents">Documents</a>
            <a href="#shell">Navigation and layout</a>
            <a href="#settings">Settings</a>
            <a href="#agent">Agent</a>
            <a href="#overlays">Overlays and toolbars</a>
            <a href="#search">Search and evidence</a>
            <a href="#tables">Tables and review grids</a>
            <a href="#controls">Controls and forms</a>
            <a href="#design-standard">Design standard</a>
            <a href="#components">Components</a>
            <a href="#standards">Standards</a>
          </nav>
          <div className="catalogue-topbar__end">
            <span className="catalogue-version">@obiter/ui 0.1.0</span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" className="catalogue-main">
        <section className="catalogue-hero" id="top">
          <p className="catalogue-eyebrow">Shared interface system</p>
          <h1>A calm, document-first interface for legal work.</h1>
          <p className="catalogue-hero__body">
            Shared tokens, accessible primitives and document-first review
            patterns. Synthetic examples only.
          </p>
        </section>

        <section className="catalogue-section" id="workflow">
          <div className="catalogue-section__head">
            <h2>Document review workflow</h2>
            <p>
              Open, redact in one click, review on the page and export. Switch
              states to inspect review, finished copy, loading, failed
              detection, unsupported files and an empty review.
            </p>
          </div>
          <ReviewWorkbench />
        </section>

        <section className="catalogue-section" id="documents">
          <div className="catalogue-section__head">
            <h2>Documents and redaction</h2>
            <p>
              Document-first redaction workspace on the standalone Redact
              layout, with run and version controls, model choice, finalised
              disclosure copy, document desk and PDF states. Synthetic documents
              and example details only.
            </p>
          </div>
          <DocumentsRedactionCatalogue />
        </section>

        <section className="catalogue-section" id="shell">
          <div className="catalogue-section__head">
            <h2>Navigation and layout</h2>
            <p>
              App-shell frame, sidebars, title bars, tabs, splits, contents
              panels, menus, command palette and shell states with invented data
              only.
            </p>
          </div>
          <ShellCatalogue />
        </section>

        <SettingsCatalogue />

        <AgentCatalogue />

        <section className="catalogue-section" id="overlays">
          <div className="catalogue-section__head">
            <h2>Overlays and toolbars</h2>
            <p>
              Dialogs, drawers, menus, popovers, tooltips, toasts, command bars
              and floating toolbars with synthetic data only. Open any trigger
              to inspect focus, dismissal and busy states.
            </p>
          </div>
          <OverlaysCatalogue />
        </section>

        <TablesCatalogue />

        <ControlsCatalogue />

        <section className="catalogue-section" id="design-standard">
          <div className="catalogue-section__head">
            <h2>Design standard and map primitives</h2>
            <p>
              Page layout, cards, status labels, filters, responsive tables and
              shared authority map pieces with invented data only.
            </p>
          </div>
          <DesignStandardCatalogue />
        </section>

        <ResearchCatalogue />

        <ComponentsGallery />
        <StandardsChecklist />
      </main>
      <footer className="catalogue-footer">
        <div className="catalogue-footer__inner">
          <p>Obiter UI · Elastic License 2.0 · synthetic fixtures only.</p>
          <p>
            Automated checks support this catalogue but do not by themselves
            establish WCAG 2.2 AA conformance.
          </p>
        </div>
      </footer>
      <Toaster />
    </ToastProvider>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Catalogue root element is missing')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
