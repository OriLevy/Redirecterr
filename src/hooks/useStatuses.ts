import { useState, useEffect } from 'react'
import type { Shortcut } from '../types'

export function useStatuses(shortcuts: Shortcut[]): Record<string, boolean | null> {
  const [statuses, setStatuses] = useState<Record<string, boolean | null>>({})
  const key = shortcuts.map((s) => s.id).join(',')

  useEffect(() => {
    if (shortcuts.length === 0) return
    const initial: Record<string, boolean | null> = {}
    shortcuts.forEach((s) => { initial[s.id] = null })
    setStatuses(initial)

    shortcuts.forEach(async (s) => {
      try {
        const res = await fetch(`/api/ping?url=${encodeURIComponent(s.url)}`)
        const data = await res.json()
        setStatuses((prev) => ({ ...prev, [s.id]: data.reachable }))
      } catch {
        setStatuses((prev) => ({ ...prev, [s.id]: false }))
      }
    })
  }, [key])

  return statuses
}
