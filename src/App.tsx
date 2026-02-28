import { useState } from 'react'
import { ShortcutGrid } from './components/ShortcutGrid'
import { SettingsPanel } from './components/SettingsPanel'
import { WidgetsRow } from './components/WidgetsRow'
import { useShortcuts } from './hooks/useShortcuts'
import { useStatuses } from './hooks/useStatuses'

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { shortcuts, loading, addShortcut, deleteShortcut, reorderShortcuts } = useShortcuts()
  const statuses = useStatuses(shortcuts)

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background gradient bloom */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(139,92,246,0.15) 0%, rgba(20,184,166,0.08) 50%, transparent 100%)'
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-semibold text-white tracking-tight">
              Redirect
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
                err
              </span>
            </h1>
            <p className="text-white/30 text-sm mt-0.5">Your homeserver, one click away</p>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50
              hover:bg-white/10 hover:text-white transition-all duration-200"
            aria-label="Open settings"
          >
            ⚙
          </button>
        </header>

        <WidgetsRow />

        {loading ? (
          <div className="flex justify-center mt-24">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
          </div>
        ) : (
          <ShortcutGrid shortcuts={shortcuts} statuses={statuses} onDelete={deleteShortcut} />
        )}
      </div>

      <SettingsPanel
        open={settingsOpen}
        shortcuts={shortcuts}
        onClose={() => setSettingsOpen(false)}
        onAdd={addShortcut}
        onDelete={deleteShortcut}
        onReorder={reorderShortcuts}
      />
    </div>
  )
}
