import { Moon, Sun } from './icons/shell'
import { IconButton } from './primitives/icon-button'
import { setAppTheme, useAppTheme } from './theme'

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useAppTheme()
  const next = theme === 'light' ? 'dark' : 'light'
  const label = `Switch to ${next} theme`
  return (
    <IconButton
      label={label}
      tooltip={label}
      icon={
        theme === 'light' ? (
          <Moon size={16} aria-hidden="true" />
        ) : (
          <Sun size={16} aria-hidden="true" />
        )
      }
      size="md"
      className={className}
      onClick={() => setAppTheme(next)}
    />
  )
}
