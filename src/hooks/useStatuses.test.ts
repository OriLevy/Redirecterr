import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useStatuses } from './useStatuses'

const mockFetch = vi.fn()
global.fetch = mockFetch

const shortcuts = [{ id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }]

describe('useStatuses', () => {
  beforeEach(() => mockFetch.mockReset())

  it('sets status true when ping returns reachable', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ reachable: true }) })
    const { result } = renderHook(() => useStatuses(shortcuts))
    await waitFor(() => expect(result.current['1']).toBe(true))
  })

  it('sets status false when ping returns not reachable', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ reachable: false }) })
    const { result } = renderHook(() => useStatuses(shortcuts))
    await waitFor(() => expect(result.current['1']).toBe(false))
  })
})
