import { ShortcutCard } from './ShortcutCard'
import type { Shortcut } from '../types'

interface ShortcutGridProps {
  shortcuts: Shortcut[]
  statuses: Record<string, boolean | null>
  onDelete: (id: string) => void
}

export function ShortcutGrid({ shortcuts, statuses, onDelete }: ShortcutGridProps) {
  if (shortcuts.length === 0) {
    return (
      <div className="text-center text-white/30 mt-24">
        <p className="text-lg">No shortcuts yet</p>
        <p className="text-sm mt-1">Open settings to add your first service</p>
      </div>
    )
  }

  return (
    <div
      className="grid gap-4"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}
    >
      {shortcuts.map((s) => (
        <ShortcutCard
          key={s.id}
          shortcut={s}
          reachable={statuses[s.id] ?? null}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
