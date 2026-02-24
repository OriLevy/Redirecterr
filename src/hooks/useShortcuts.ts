import { useState, useEffect, useCallback } from 'react'
import type { Shortcut } from '../types'

export function useShortcuts() {
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([])
  const [loading, setLoading] = useState(true)

  const fetchShortcuts = useCallback(async () => {
    const res = await fetch('/api/shortcuts')
    const data = await res.json()
    setShortcuts(data.shortcuts)
    setLoading(false)
  }, [])

  useEffect(() => { fetchShortcuts() }, [fetchShortcuts])

  const addShortcut = async (fields: { name: string; url: string }) => {
    await fetch('/api/shortcuts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields)
    })
    await fetchShortcuts()
  }

  const deleteShortcut = async (id: string) => {
    await fetch(`/api/shortcuts/${id}`, { method: 'DELETE' })
    await fetchShortcuts()
  }

  const reorderShortcuts = async (reordered: Shortcut[]) => {
    setShortcuts(reordered)
    await Promise.all(
      reordered.map((s, idx) =>
        fetch(`/api/shortcuts/${s.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...s, order: idx })
        })
      )
    )
  }

  return { shortcuts, loading, addShortcut, deleteShortcut, reorderShortcuts }
}
