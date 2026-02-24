import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useShortcuts } from './useShortcuts'

const mockFetch = vi.fn()
global.fetch = mockFetch

const mockShortcuts = [
  { id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }
]

describe('useShortcuts', () => {
  beforeEach(() => mockFetch.mockReset())

  it('loads shortcuts on mount', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: mockShortcuts }) })
    const { result } = renderHook(() => useShortcuts())
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(1))
    expect(result.current.shortcuts[0].name).toBe('Jellyfin')
  })

  it('addShortcut POSTs and refreshes', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: mockShortcuts }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: '2', name: 'Sonarr', url: 'http://localhost:8989', order: 1 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: [...mockShortcuts, { id: '2', name: 'Sonarr', url: 'http://localhost:8989', order: 1 }] }) })

    const { result } = renderHook(() => useShortcuts())
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(1))
    await act(async () => { await result.current.addShortcut({ name: 'Sonarr', url: 'http://localhost:8989' }) })
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(2))
  })

  it('deleteShortcut DELETEs and refreshes', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: mockShortcuts }) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: [] }) })

    const { result } = renderHook(() => useShortcuts())
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(1))
    await act(async () => { await result.current.deleteShortcut('1') })
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(0))
  })
})
