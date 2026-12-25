import { ArrowClockwise } from '../icons'
import { Button } from '../primitives/button'
import { RequiredUpdateDialog } from './required-update-dialog'

export interface AppUpdateNoticeProps {
  ready: boolean
  platform?: 'web' | 'desktop'
  required?: boolean
  saving?: boolean
  saveFailed?: boolean
  onUpdate: () => void
  onClose?: () => void
}

export function AppUpdateNotice({
  ready,
  platform = 'web',
  required = false,
  saving = false,
  saveFailed = false,
  onUpdate,
  onClose,
}: AppUpdateNoticeProps) {
  if (!ready) return null
  const desktop = platform === 'desktop'
  if (required || saveFailed) {
    return (
      <RequiredUpdateDialog
        required={required}
        saving={saving}
        saveFailed={saveFailed}
        onUpdate={onUpdate}
        onClose={() => onClose?.()}
      />
    )
  }
  const label = desktop
    ? 'Update ready. Restart to update'
    : 'Update available. Reload to update'
  return (
    <Button
      size="sm"
      className="ob-update-notice"
      aria-label={label}
      disabled={saving}
      loading={saving}
      onClick={onUpdate}
      iconStart={<ArrowClockwise size={14} aria-hidden="true" />}
    >
      <span className="ob-update-notice__label">
        {saving
          ? 'Saving…'
          : desktop
            ? 'Restart to update'
            : 'Reload to update'}
      </span>
    </Button>
  )
}
