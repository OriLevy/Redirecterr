import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { SettingsPanel } from './SettingsPanel'

const shortcuts = [{ id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }]
const noop = vi.fn()

describe('SettingsPanel', () => {
  it('renders heading when open', () => {
    render(<SettingsPanel open={true} shortcuts={shortcuts} onClose={noop} onAdd={noop} onDelete={noop} onReorder={noop} />)
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    render(<SettingsPanel open={false} shortcuts={shortcuts} onClose={noop} onAdd={noop} onDelete={noop} onReorder={noop} />)
    expect(screen.queryByText('Settings')).not.toBeInTheDocument()
  })

  it('calls onAdd with name and url on submit', () => {
    const onAdd = vi.fn()
    render(<SettingsPanel open={true} shortcuts={[]} onClose={noop} onAdd={onAdd} onDelete={noop} onReorder={noop} />)
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Sonarr' } })
    fireEvent.change(screen.getByPlaceholderText('http://...'), { target: { value: 'http://localhost:8989' } })
    fireEvent.click(screen.getByText('Add'))
    expect(onAdd).toHaveBeenCalledWith({ name: 'Sonarr', url: 'http://localhost:8989' })
  })

  it('calls onDelete when delete button clicked', () => {
    const onDelete = vi.fn()
    render(<SettingsPanel open={true} shortcuts={shortcuts} onClose={noop} onAdd={noop} onDelete={onDelete} onReorder={noop} />)
    fireEvent.click(screen.getByLabelText('Delete Jellyfin'))
    expect(onDelete).toHaveBeenCalledWith('1')
  })
})
