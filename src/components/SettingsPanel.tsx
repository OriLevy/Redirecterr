import { useState } from 'react'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Shortcut } from '../types'

interface SettingsPanelProps {
  open: boolean
  shortcuts: Shortcut[]
  onClose: () => void
  onAdd: (fields: { name: string; url: string }) => void
  onDelete: (id: string) => void
  onReorder: (shortcuts: Shortcut[]) => void
}

function SortableItem({ shortcut, onDelete }: { shortcut: Shortcut; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: shortcut.id })
  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5 border border-white/10"
    >
      <button
        {...attributes}
        {...listeners}
        className="text-white/30 hover:text-white/60 cursor-grab active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        ⠿
      </button>
      <span className="flex-1 text-sm text-white/70 truncate">{shortcut.name}</span>
      <span className="text-xs text-white/30 truncate max-w-[120px]">{shortcut.url}</span>
      <button
        onClick={() => onDelete(shortcut.id)}
        aria-label={`Delete ${shortcut.name}`}
        className="text-white/30 hover:text-red-400 transition-colors text-xs ml-1"
      >
        ✕
      </button>
    </div>
  )
}

export function SettingsPanel({ open, shortcuts, onClose, onAdd, onDelete, onReorder }: SettingsPanelProps) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIdx = shortcuts.findIndex((s) => s.id === active.id)
      const newIdx = shortcuts.findIndex((s) => s.id === over.id)
      onReorder(arrayMove(shortcuts, oldIdx, newIdx))
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !url.trim()) return
    onAdd({ name: name.trim(), url: url.trim() })
    setName('')
    setUrl('')
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={onClose} />
      <aside className="fixed right-0 top-0 h-full w-80 bg-[#0d1117]/95 border-l border-white/10
        backdrop-blur-xl z-50 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-white font-semibold">Settings</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white" aria-label="Close settings">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          <section>
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Add Shortcut</h3>
            <form onSubmit={handleSubmit} className="space-y-2">
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10
                  text-white text-sm placeholder-white/30 focus:outline-none focus:border-purple-500/50"
              />
              <input
                type="url"
                placeholder="http://..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10
                  text-white text-sm placeholder-white/30 focus:outline-none focus:border-purple-500/50"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-gradient-to-r from-purple-600 to-teal-500
                  text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Add
              </button>
            </form>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Shortcuts</h3>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={shortcuts.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {shortcuts.map((s) => (
                    <SortableItem key={s.id} shortcut={s} onDelete={onDelete} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            {shortcuts.length === 0 && (
              <p className="text-white/30 text-sm text-center py-4">No shortcuts yet</p>
            )}
          </section>
        </div>
      </aside>
    </>
  )
}
