import { useState, useEffect } from 'react'
import type { SystemStats } from '../types'

export function useSystemStats(): { stats: SystemStats | null; loading: boolean } {
  const [stats, setStats]     = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function fetchStats() {
      try {
        const res  = await fetch('/api/system')
        const data = await res.json() as SystemStats
        if (!cancelled) {
          setStats(data)
          setLoading(false)
        }
      } catch {
        if (!cancelled) setLoading(false)
      }
    }

    fetchStats()
    const id = setInterval(fetchStats, 10_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  return { stats, loading }
}
