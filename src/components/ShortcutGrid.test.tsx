import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ShortcutGrid } from './ShortcutGrid'

const shortcuts = [
  { id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 },
  { id: '2', name: 'Sonarr',   url: 'http://localhost:8989', order: 1 }
]

describe('ShortcutGrid', () => {
  it('renders a card for each shortcut', () => {
    render(<ShortcutGrid shortcuts={shortcuts} statuses={{ '1': true, '2': null }} onDelete={vi.fn()} />)
    expect(screen.getByText('Jellyfin')).toBeInTheDocument()
    expect(screen.getByText('Sonarr')).toBeInTheDocument()
  })

  it('renders empty state when no shortcuts', () => {
    render(<ShortcutGrid shortcuts={[]} statuses={{}} onDelete={vi.fn()} />)
    expect(screen.getByText(/no shortcuts/i)).toBeInTheDocument()
  })
})
