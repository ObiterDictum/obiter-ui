import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import { ThemeToggle, setAppTheme } from '../react'
import { Check, BookOpen } from '../react/icons'
import * as shellIcons from '../react/icons/shell'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('icons and theme guards', () => {
  it('hides decorative icons and exposes a title when alt is provided', () => {
    const { container, rerender } = render(<Check size={16} />)
    const icon = container.querySelector('svg')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(icon?.querySelector('title')).toBeNull()

    rerender(<Check size={16} alt="Verified" />)
    const labelled = container.querySelector('svg')
    expect(labelled?.getAttribute('aria-hidden')).toBeNull()
    expect(labelled?.querySelector('title')?.textContent).toBe('Verified')
    expect(BookOpen).toBeDefined()
  })

  it('includes the restored shell icon exports', () => {
    expect(shellIcons.BookOpen).toBe(BookOpen)
    expect(shellIcons.ShareNetwork).toBeDefined()
  })

  it('applies a theme even when storage is unavailable', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    expect(() => setAppTheme('dark')).not.toThrow()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('reads a theme toggle without storage', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    render(<ThemeToggle />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    )
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
