import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ShortcutCard } from './ShortcutCard'

const shortcut = { id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }

describe('ShortcutCard', () => {
  it('renders the service name', () => {
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    expect(screen.getByText('Jellyfin')).toBeInTheDocument()
  })

  it('renders a link to the service URL', () => {
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', 'http://localhost:8096')
  })

  it('replaces localhost with current hostname when accessed remotely', () => {
    Object.defineProperty(window, 'location', {
      value: { hostname: 'homelab' },
      writable: true
    })
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', 'http://homelab:8096')
  })

  it('shows fallback initial avatar when icon fails', () => {
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    // The img is present; trigger error to show fallback
    const img = screen.getByRole('img')
    fireEvent.error(img)
    expect(screen.getByText('J')).toBeInTheDocument()
  })
})
