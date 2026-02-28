export interface Shortcut {
  id: string
  name: string
  url: string
  order: number
}

export interface SystemStats {
  cpu: number
  memory: { used: number; total: number }  // bytes
  disk:   { used: number; total: number }  // bytes
  uptime: number                           // seconds
  bootTime: string                         // ISO string
}
