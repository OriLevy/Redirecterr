import { useState, useEffect } from 'react'
import { useSystemStats } from '../hooks/useSystemStats'

// ── Helpers ────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  return (bytes / 1024 ** 3).toFixed(1)
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (d >= 1) return `${d}d ${h}h`
  if (h >= 1) return `${h}h ${m}m`
  return `${m}m ${s}s`
}

function formatBootTime(iso: string): string {
  const d = new Date(iso)
  return (
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
    ' ' +
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  )
}

function barColor(pct: number): string {
  if (pct >= 90) return '#f87171'
  if (pct >= 70) return '#facc15'
  return '#2dd4bf'
}

// ── Mini progress strip ────────────────────────────────────────────────────

function MiniBar({ pct }: { pct: number }) {
  const clamped = Math.min(100, Math.max(0, pct))
  return (
    <div className="h-px w-full rounded-full mt-auto mb-[10px]" style={{ background: 'rgba(255,255,255,0.06)' }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${clamped}%`, backgroundColor: barColor(pct), opacity: 0.65 }}
      />
    </div>
  )
}

// ── Stat block ────────────────────────────────────────────────────────────
// A single column inside the strip: label → value → optional sub → optional bar

interface StatBlockProps {
  label: string
  value: string
  sub?: string
  pct?: number
}

function StatBlock({ label, value, sub, pct }: StatBlockProps) {
  return (
    <div
      className="font-instrument flex flex-col justify-start pt-[10px] px-5 min-w-0 flex-1"
      style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}
    >
      <span
        className="block text-[11px] uppercase tracking-[0.18em] mb-1.5"
        style={{ color: 'rgba(255,255,255,0.45)' }}
      >
        {label}
      </span>
      <span
        className="block text-sm leading-none truncate"
        style={{ color: 'rgba(45,212,191,0.75)', fontWeight: 400 }}
      >
        {value}
      </span>
      {sub && (
        <span
          className="block text-[10px] mt-0.5 truncate"
          style={{ color: 'rgba(255,255,255,0.25)' }}
        >
          {sub}
        </span>
      )}
      {pct !== undefined && <MiniBar pct={pct} />}
    </div>
  )
}

// ── Skeleton (loading) ─────────────────────────────────────────────────────

function SkeletonStats() {
  return (
    <div className="flex flex-1 items-center gap-6 px-5">
      {[96, 72, 88, 80].map((w, i) => (
        <div
          key={i}
          className="h-2.5 rounded-sm animate-pulse"
          style={{
            width: `${w}px`,
            background: 'rgba(255,255,255,0.05)',
            animationDelay: `${i * 80}ms`,
          }}
        />
      ))}
    </div>
  )
}

// ── Exported row ───────────────────────────────────────────────────────────

export function WidgetsRow() {
  const { stats, loading } = useSystemStats()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const cpuPct  = stats?.cpu ?? 0
  const memPct  = stats ? Math.round((stats.memory.used / stats.memory.total) * 100) : 0
  const diskPct = stats ? Math.round((stats.disk.used  / stats.disk.total)   * 100) : 0

  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  })
  const date = now.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  })

  return (
    <div
      className="flex items-stretch h-[76px] rounded-lg mb-8 overflow-hidden"
      style={{
        background: 'rgba(0,0,0,0.35)',
        border: '1px solid rgba(255,255,255,0.055)',
        boxShadow: [
          'inset 0 1px 0 rgba(45,212,191,0.12)',
          'inset 0 -1px 0 rgba(0,0,0,0.3)',
          '0 4px 24px rgba(0,0,0,0.25)',
        ].join(', '),
      }}
    >
      {/* Clock — left anchor, slightly tinted */}
      <div
        className="font-instrument flex flex-col justify-center px-5 shrink-0"
        style={{
          borderRight: '1px solid rgba(255,255,255,0.05)',
          background: 'rgba(45,212,191,0.04)',
          minWidth: '140px',
        }}
      >
        <span
          className="text-xl leading-none tabular-nums"
          style={{ color: 'rgba(255,255,255,0.78)', fontWeight: 300, letterSpacing: '-0.01em' }}
        >
          {time}
        </span>
        <span
          className="text-[9px] uppercase tracking-[0.18em] mt-1.5"
          style={{ color: 'rgba(255,255,255,0.22)' }}
        >
          {date}
        </span>
      </div>

      {/* System stats — fills remaining width */}
      {loading ? (
        <SkeletonStats />
      ) : (
        <>
          <StatBlock
            label="CPU"
            value={`${stats?.cpu ?? 0}%`}
            pct={cpuPct}
          />
          <StatBlock
            label="Memory"
            value={`${formatBytes(stats?.memory.used ?? 0)} GB`}
            sub={`of ${formatBytes(stats?.memory.total ?? 0)} GB`}
            pct={memPct}
          />
          <StatBlock
            label="Disk"
            value={`${formatBytes(stats?.disk.used ?? 0)} GB`}
            sub={`of ${formatBytes(stats?.disk.total ?? 0)} GB`}
            pct={diskPct}
          />
          <div
            className="font-instrument flex flex-col justify-start pt-[10px] px-5 shrink-0"
            style={{ borderRight: '1px solid rgba(255,255,255,0.05)', minWidth: '130px' }}
          >
            <span
              className="block text-[11px] uppercase tracking-[0.18em] mb-1.5"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              Uptime
            </span>
            <span
              className="block text-sm leading-none"
              style={{ color: 'rgba(45,212,191,0.75)', fontWeight: 400 }}
            >
              {formatUptime(stats?.uptime ?? 0)}
            </span>
          </div>
          <div
            className="font-instrument flex flex-col justify-start pt-[10px] px-5 shrink-0"
          >
            <span
              className="block text-[11px] uppercase tracking-[0.18em] mb-1.5"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              Last Boot
            </span>
            <span
              className="block text-sm leading-none"
              style={{ color: 'rgba(45,212,191,0.75)', fontWeight: 400 }}
            >
              {formatBootTime(stats?.bootTime ?? new Date().toISOString())}
            </span>
          </div>
        </>
      )}
    </div>
  )
}
