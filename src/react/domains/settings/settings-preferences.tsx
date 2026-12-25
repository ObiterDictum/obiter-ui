import { useState } from 'react'
import { Moon, Sun } from '../../icons'
import { Button } from '../../primitives/button'
import { SegmentedControl } from '../../primitives/segmented-control'
import type { ShellLayout } from '../../shell/types'
import type { ThemeChoice } from '../../theme'
import { SectionHeading } from './settings-fields'

export type PreferredEditor = 'obiter' | 'word' | 'scribo'

const THEME_OPTIONS = [
  {
    value: 'light' as const,
    label: 'Light (default)',
    icon: <Sun size={12} aria-hidden />,
  },
  {
    value: 'dark' as const,
    label: 'Dark',
    icon: <Moon size={12} aria-hidden />,
  },
  { value: 'system' as const, label: 'Match system' },
]

const LAYOUT_OPTIONS = [
  { value: 'sidebar' as const, label: 'Sidebar' },
  { value: 'tabs' as const, label: 'Tabs' },
  { value: 'clean' as const, label: 'Clean' },
]

const EDITOR_OPTIONS = [
  { value: 'obiter' as const, label: 'Obiter Editor' },
  { value: 'word' as const, label: 'Microsoft Word' },
  { value: 'scribo' as const, label: 'Scribo (preview)' },
]

const TOGGLE_OPTIONS = [
  { value: 'off' as const, label: 'Off' },
  { value: 'on' as const, label: 'On' },
]

export interface PreferencesSectionProps {
  active?: boolean
  themeChoice?: ThemeChoice
  onThemeChange?: (choice: ThemeChoice) => void
  layout?: ShellLayout
  onLayoutChange?: (layout: ShellLayout) => void
  preferredEditor?: PreferredEditor
  onPreferredEditorChange?: (editor: PreferredEditor) => void
  passiveTimeTrail?: boolean
  onPassiveTimeTrailChange?: (enabled: boolean) => void
  clientExportPack?: boolean
  onClientExportPackChange?: (enabled: boolean) => void
  onShowWelcomeGuide?: () => void
}

export function PreferencesSection({
  active = true,
  themeChoice = 'light',
  onThemeChange,
  layout = 'sidebar',
  onLayoutChange,
  preferredEditor = 'obiter',
  onPreferredEditorChange,
  passiveTimeTrail = false,
  onPassiveTimeTrailChange,
  clientExportPack = false,
  onClientExportPackChange,
  onShowWelcomeGuide,
}: PreferencesSectionProps) {
  const [localTheme, setLocalTheme] = useState<ThemeChoice>(themeChoice)
  const [localLayout, setLocalLayout] = useState<ShellLayout>(layout)
  const [localEditor, setLocalEditor] =
    useState<PreferredEditor>(preferredEditor)
  const [localTimeTrail, setLocalTimeTrail] = useState(passiveTimeTrail)
  const [localExportPack, setLocalExportPack] = useState(clientExportPack)

  const theme = onThemeChange ? themeChoice : localTheme
  const currentLayout = onLayoutChange ? layout : localLayout
  const editor = onPreferredEditorChange ? preferredEditor : localEditor
  const timeTrail = onPassiveTimeTrailChange ? passiveTimeTrail : localTimeTrail
  const exportPack = onClientExportPackChange
    ? clientExportPack
    : localExportPack

  return (
    <section
      hidden={!active}
      aria-label="Preferences"
      className="ob-settings-section"
    >
      <div className="ob-settings-block">
        <SectionHeading
          id="settings-appearance-heading"
          level="h2"
          title="Appearance"
          description="Changes apply immediately and are kept on this device."
        />

        <div className="ob-settings-preference">
          <div className="ob-settings-preference__copy">
            <p className="ob-settings-item">Theme</p>
            <p className="ob-settings-help">
              Light is the default. Dark suits a dim room, and Match system
              follows the setting on this computer.
            </p>
          </div>
          <SegmentedControl<ThemeChoice>
            label="Theme"
            value={theme}
            options={THEME_OPTIONS}
            onValueChange={(value) => {
              setLocalTheme(value)
              onThemeChange?.(value)
            }}
          />
        </div>

        <div className="ob-settings-preference">
          <div className="ob-settings-preference__copy">
            <p className="ob-settings-item">Layout</p>
            <p className="ob-settings-help">
              Sidebar keeps the module list beside the page, Tabs moves it into
              the title bar, and Clean hides it behind the Obiter mark.
            </p>
          </div>
          <SegmentedControl<ShellLayout>
            label="Layout"
            value={currentLayout}
            options={LAYOUT_OPTIONS}
            onValueChange={(value) => {
              setLocalLayout(value)
              onLayoutChange?.(value)
            }}
          />
        </div>
      </div>

      <div className="ob-settings-block ob-settings-divider">
        <div className="ob-settings-preference">
          <div className="ob-settings-preference__copy">
            <p className="ob-settings-item">Preferred editor</p>
            <p className="ob-settings-help">
              Choose whether Word documents open in Obiter’s built-in editor,
              the embedded Word editor (with Desktop “Open in Word” round-trip
              available when Microsoft Word is installed) or the Scribo editor
              preview. Saves are ingested as new immutable document versions.
            </p>
          </div>
          <SegmentedControl<PreferredEditor>
            label="Preferred editor"
            value={editor}
            options={EDITOR_OPTIONS}
            onValueChange={(value) => {
              setLocalEditor(value)
              onPreferredEditorChange?.(value)
            }}
          />
        </div>
      </div>

      <div className="ob-settings-block ob-settings-divider">
        <SectionHeading
          id="settings-matter-tools-heading"
          level="h2"
          title="Optional matter tools"
          description="Turn these on only if they fit your practice. Both are off by default and apply on this device."
        />

        <div className="ob-settings-preference">
          <div className="ob-settings-preference__copy">
            <p className="ob-settings-item">Passive time trail</p>
            <p className="ob-settings-help">
              Drafts editable daily billable narratives on each matter from your
              own activity (edits, redactions, verifications, searches) with
              copy and CSV export. Nothing is billed or submitted automatically.
            </p>
          </div>
          <SegmentedControl<'off' | 'on'>
            label="Passive time trail"
            value={timeTrail ? 'on' : 'off'}
            options={TOGGLE_OPTIONS}
            onValueChange={(next) => {
              const nextValue = next === 'on'
              setLocalTimeTrail(nextValue)
              onPassiveTimeTrailChange?.(nextValue)
            }}
          />
        </div>

        <div className="ob-settings-preference">
          <div className="ob-settings-preference__copy">
            <p className="ob-settings-item">Client &amp; court export pack</p>
            <p className="ob-settings-help">
              Shows a one-click tamper-evident bundle export on matters
              combining clean document hashes, the redaction audit schedule,
              citation verification report, and an Ed25519-signed manifest.
            </p>
          </div>
          <SegmentedControl<'off' | 'on'>
            label="Client and court export pack"
            value={exportPack ? 'on' : 'off'}
            options={TOGGLE_OPTIONS}
            onValueChange={(next) => {
              const nextValue = next === 'on'
              setLocalExportPack(nextValue)
              onClientExportPackChange?.(nextValue)
            }}
          />
        </div>
      </div>

      <div className="ob-settings-block ob-settings-divider">
        <div className="ob-settings-preference">
          <div className="ob-settings-preference__copy">
            <p className="ob-settings-item">Welcome guide</p>
            <p className="ob-settings-help">
              A short tour of matters, Search, Redact, Verify, the agent and how
              your data is handled.
            </p>
          </div>
          <Button variant="secondary" onClick={onShowWelcomeGuide}>
            Show welcome guide
          </Button>
        </div>
      </div>
    </section>
  )
}
