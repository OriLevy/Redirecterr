interface StatusDotProps {
  reachable: boolean | null
}

export function StatusDot({ reachable }: StatusDotProps) {
  const colorClass =
    reachable === null ? 'bg-gray-500' : reachable ? 'bg-green-400' : 'bg-red-400'
  const pulseClass = reachable === true ? 'animate-pulse' : ''

  return (
    <span
      data-testid="status-dot"
      className={`inline-block w-2 h-2 rounded-full ${colorClass} ${pulseClass}`}
    />
  )
}
