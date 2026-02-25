import { useState } from 'react'
import { StatusDot } from './StatusDot'
import type { Shortcut } from '../types'

interface ShortcutCardProps {
  shortcut: Shortcut
  reachable: boolean | null
  onDelete: (id: string) => void
}

function resolveUrl(url: string): string {
  const hostname = window.location.hostname
  if (hostname === 'localhost' || hostname === '127.0.0.1') return url
  return url.replace(/^(https?:\/\/)localhost(:\d+)?/, `$1${hostname}$2`)
}

export function ShortcutCard({ shortcut, reachable, onDelete }: ShortcutCardProps) {
  const [iconFailed, setIconFailed] = useState(false)
  const resolvedUrl = resolveUrl(shortcut.url)

  return (
    <a
      href={resolvedUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col items-center justify-center gap-3 p-6 rounded-2xl
        bg-white/5 border border-white/10 backdrop-blur-md
        hover:bg-white/10 hover:border-purple-500/50
        hover:shadow-[0_0_24px_rgba(139,92,246,0.3)]
        transition-all duration-300 hover:-translate-y-1 no-underline"
    >
      <div className="absolute top-3 right-3">
        <StatusDot reachable={reachable} />
      </div>

      <button
        onClick={(e) => { e.preventDefault(); onDelete(shortcut.id) }}
        className="absolute top-3 left-3 opacity-0 group-hover:opacity-100
          transition-opacity text-white/40 hover:text-red-400 text-xs"
        aria-label="Delete shortcut"
      >
        ✕
      </button>

      {!iconFailed ? (
        <img
          src={`/api/favicon?url=${encodeURIComponent(shortcut.url)}`}
          alt={shortcut.name}
          className="w-12 h-12 object-contain rounded-xl"
          onError={() => setIconFailed(true)}
        />
      ) : (
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-teal-400
          flex items-center justify-center text-white text-xl font-semibold">
          {shortcut.name[0]}
        </div>
      )}

      <span className="text-white/80 text-sm font-medium text-center leading-tight">
        {shortcut.name}
      </span>
    </a>
  )
}
