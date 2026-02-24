# Redirecterr Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a self-hosted homepage app (Bun + Hono + React + Vite) that displays a grid of service shortcut cards with live status indicators and an in-app settings panel for managing shortcuts.

**Architecture:** Single monorepo — Hono serves both a REST API (CRUD over config.json) and the Vite-built React SPA. In dev, Vite proxies /api/* to Hono. In prod, a single `bun run start` serves everything on port 3000.

**Tech Stack:** Bun, Hono, React 18, Vite 5, TypeScript, Tailwind CSS 3, dnd-kit, Vitest, @testing-library/react

---

### Task 1: Project scaffolding

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `src/index.css`
- Create: `src/main.tsx`
- Create: `src/App.tsx` (stub)
- Create: `src/test-setup.ts`
- Create: `server/index.ts` (stub)
- Create: `config.json`
- Create: `.gitignore`

**Step 1: Install dependencies**

```bash
bun add hono react react-dom @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
bun add -d vite @vitejs/plugin-react typescript tailwindcss autoprefixer postcss concurrently vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @types/react @types/react-dom
```

**Step 2: Create `package.json`**

```json
{
  "name": "redirecterr",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "concurrently \"vite\" \"bun run server/index.ts\"",
    "build": "vite build",
    "start": "bun run server/index.ts",
    "test": "bun test tests/server",
    "test:ui": "vitest run"
  }
}
```

**Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 4: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "server/**/*.ts"]
}
```

**Step 5: Create `vite.config.ts`**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts']
  }
})
```

**Step 6: Create `tailwind.config.js`**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
```

**Step 7: Create `postcss.config.js`**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
}
```

**Step 8: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redirecterr</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 9: Create `src/test-setup.ts`**

```typescript
import '@testing-library/jest-dom'
```

**Step 10: Create `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0d1117;
  color: #e6edf3;
  min-height: 100vh;
  font-family: 'Inter', system-ui, sans-serif;
}
```

**Step 11: Create `src/main.tsx`**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

**Step 12: Create `src/App.tsx` (stub)**

```tsx
export default function App() {
  return <div>Redirecterr</div>
}
```

**Step 13: Create `config.json`**

```json
{
  "shortcuts": [
    { "id": "1", "name": "Jellyfin", "url": "http://localhost:8096", "order": 0 },
    { "id": "2", "name": "Sonarr",   "url": "http://localhost:8989", "order": 1 },
    { "id": "3", "name": "Radarr",   "url": "http://localhost:7878", "order": 2 },
    { "id": "4", "name": "Jackett",  "url": "http://localhost:9117", "order": 3 }
  ]
}
```

**Step 14: Create `.gitignore`**

```
node_modules/
dist/
.env
```

**Step 15: Create stub `server/index.ts`**

```typescript
console.log('Server starting...')
```

**Step 16: Commit**

```bash
git add -A
git commit -m "chore: scaffold Bun + Hono + React + Vite project"
```

---

### Task 2: Config utilities (TDD)

**Files:**
- Create: `server/config.ts`
- Create: `tests/server/config.test.ts`

**Step 1: Write failing tests**

Create `tests/server/config.test.ts`:

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'bun:test'
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs'
import { readConfig, writeConfig } from '../../server/config'

const TEST_PATH = '/tmp/redirecterr-test-config.json'

describe('readConfig', () => {
  beforeEach(() => {
    writeFileSync(TEST_PATH, JSON.stringify({
      shortcuts: [{ id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }]
    }))
  })
  afterEach(() => { if (existsSync(TEST_PATH)) unlinkSync(TEST_PATH) })

  it('returns shortcuts from file', () => {
    const config = readConfig(TEST_PATH)
    expect(config.shortcuts).toHaveLength(1)
    expect(config.shortcuts[0].name).toBe('Jellyfin')
  })

  it('returns empty shortcuts if file does not exist', () => {
    unlinkSync(TEST_PATH)
    const config = readConfig(TEST_PATH)
    expect(config.shortcuts).toHaveLength(0)
  })
})

describe('writeConfig', () => {
  afterEach(() => { if (existsSync(TEST_PATH)) unlinkSync(TEST_PATH) })

  it('persists data to file', () => {
    writeConfig({ shortcuts: [{ id: '2', name: 'Sonarr', url: 'http://localhost:8989', order: 0 }] }, TEST_PATH)
    const raw = JSON.parse(readFileSync(TEST_PATH, 'utf-8'))
    expect(raw.shortcuts[0].name).toBe('Sonarr')
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun test tests/server/config.test.ts
```
Expected: FAIL — "Cannot find module '../../server/config'"

**Step 3: Implement `server/config.ts`**

```typescript
import { readFileSync, writeFileSync, existsSync } from 'fs'

export interface Shortcut {
  id: string
  name: string
  url: string
  order: number
}

export interface Config {
  shortcuts: Shortcut[]
}

const DEFAULT_PATH = './config.json'

export function readConfig(path = DEFAULT_PATH): Config {
  if (!existsSync(path)) return { shortcuts: [] }
  return JSON.parse(readFileSync(path, 'utf-8')) as Config
}

export function writeConfig(config: Config, path = DEFAULT_PATH): void {
  writeFileSync(path, JSON.stringify(config, null, 2), 'utf-8')
}
```

**Step 4: Run test to verify it passes**

```bash
bun test tests/server/config.test.ts
```
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add server/config.ts tests/server/config.test.ts
git commit -m "feat: add config.json read/write utilities"
```

---

### Task 3: Hono API routes (TDD)

**Files:**
- Create: `server/app.ts`
- Create: `tests/server/api.test.ts`

**Step 1: Write failing tests**

Create `tests/server/api.test.ts`:

```typescript
import { describe, it, expect, afterEach } from 'bun:test'
import { existsSync, unlinkSync, writeFileSync } from 'fs'
import { createApp } from '../../server/app'

const TEST_PATH = '/tmp/redirecterr-api-test.json'

function freshApp() {
  writeFileSync(TEST_PATH, JSON.stringify({
    shortcuts: [{ id: 'abc', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }]
  }))
  return createApp(TEST_PATH)
}

afterEach(() => { if (existsSync(TEST_PATH)) unlinkSync(TEST_PATH) })

describe('GET /api/shortcuts', () => {
  it('returns shortcuts sorted by order', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.shortcuts[0].name).toBe('Jellyfin')
  })
})

describe('POST /api/shortcuts', () => {
  it('creates a shortcut and returns 201', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Sonarr', url: 'http://localhost:8989' })
    })
    expect(res.status).toBe(201)
    const body = await res.json()
    expect(body.name).toBe('Sonarr')
    expect(body.id).toBeDefined()
  })

  it('returns 400 if name or url is missing', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Sonarr' })
    })
    expect(res.status).toBe(400)
  })
})

describe('PUT /api/shortcuts/:id', () => {
  it('updates an existing shortcut', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts/abc', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Jellyfin Updated', url: 'http://localhost:8096', order: 0 })
    })
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.name).toBe('Jellyfin Updated')
  })

  it('returns 404 if not found', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts/notexist', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'X', url: 'http://x', order: 0 })
    })
    expect(res.status).toBe(404)
  })
})

describe('DELETE /api/shortcuts/:id', () => {
  it('deletes shortcut and returns 204', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts/abc', { method: 'DELETE' })
    expect(res.status).toBe(204)
    const listRes = await app.request('/api/shortcuts')
    const body = await listRes.json()
    expect(body.shortcuts).toHaveLength(0)
  })

  it('returns 404 if not found', async () => {
    const app = freshApp()
    const res = await app.request('/api/shortcuts/notexist', { method: 'DELETE' })
    expect(res.status).toBe(404)
  })
})

describe('GET /api/ping', () => {
  it('returns { reachable: boolean }', async () => {
    const app = createApp(TEST_PATH)
    const res = await app.request('/api/ping?url=http://localhost:3000')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(typeof body.reachable).toBe('boolean')
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun test tests/server/api.test.ts
```
Expected: FAIL — "Cannot find module '../../server/app'"

**Step 3: Implement `server/app.ts`**

```typescript
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { readConfig, writeConfig } from './config'

export function createApp(configPath?: string): Hono {
  const app = new Hono()
  app.use('*', cors())

  app.get('/api/shortcuts', (c) => {
    const config = readConfig(configPath)
    const sorted = [...config.shortcuts].sort((a, b) => a.order - b.order)
    return c.json({ shortcuts: sorted })
  })

  app.post('/api/shortcuts', async (c) => {
    const body = await c.req.json()
    if (!body.name || !body.url) {
      return c.json({ error: 'name and url are required' }, 400)
    }
    const config = readConfig(configPath)
    const shortcut = {
      id: crypto.randomUUID(),
      name: body.name as string,
      url: body.url as string,
      order: config.shortcuts.length
    }
    config.shortcuts.push(shortcut)
    writeConfig(config, configPath)
    return c.json(shortcut, 201)
  })

  app.put('/api/shortcuts/:id', async (c) => {
    const id = c.req.param('id')
    const body = await c.req.json()
    const config = readConfig(configPath)
    const idx = config.shortcuts.findIndex((s) => s.id === id)
    if (idx === -1) return c.json({ error: 'not found' }, 404)
    config.shortcuts[idx] = { ...config.shortcuts[idx], ...body, id }
    writeConfig(config, configPath)
    return c.json(config.shortcuts[idx])
  })

  app.delete('/api/shortcuts/:id', (c) => {
    const id = c.req.param('id')
    const config = readConfig(configPath)
    const idx = config.shortcuts.findIndex((s) => s.id === id)
    if (idx === -1) return c.json({ error: 'not found' }, 404)
    config.shortcuts.splice(idx, 1)
    writeConfig(config, configPath)
    return new Response(null, { status: 204 })
  })

  app.get('/api/ping', async (c) => {
    const url = c.req.query('url')
    if (!url) return c.json({ error: 'url is required' }, 400)
    try {
      await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(3000) })
      return c.json({ reachable: true })
    } catch {
      return c.json({ reachable: false })
    }
  })

  return app
}
```

**Step 4: Replace `server/index.ts` with full implementation**

```typescript
import { createApp } from './app'
import { serveStatic } from 'hono/bun'

const app = createApp()

app.use('/*', serveStatic({ root: './dist' }))
app.get('/*', serveStatic({ path: './dist/index.html' }))

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch
}
```

**Step 5: Run tests to verify they pass**

```bash
bun test tests/server/api.test.ts
```
Expected: PASS (7 tests)

**Step 6: Commit**

```bash
git add server/app.ts server/index.ts tests/server/api.test.ts
git commit -m "feat: add Hono REST API — shortcuts CRUD and /api/ping"
```

---

### Task 4: Shared frontend types

**Files:**
- Create: `src/types.ts`

**Step 1: Create `src/types.ts`**

```typescript
export interface Shortcut {
  id: string
  name: string
  url: string
  order: number
}
```

**Step 2: Commit**

```bash
git add src/types.ts
git commit -m "chore: add shared frontend types"
```

---

### Task 5: StatusDot component (TDD)

**Files:**
- Create: `src/components/StatusDot.tsx`
- Create: `src/components/StatusDot.test.tsx`

**Step 1: Write failing test**

Create `src/components/StatusDot.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { StatusDot } from './StatusDot'

describe('StatusDot', () => {
  it('shows green dot when reachable', () => {
    render(<StatusDot reachable={true} />)
    expect(screen.getByTestId('status-dot')).toHaveClass('bg-green-400')
  })

  it('shows red dot when not reachable', () => {
    render(<StatusDot reachable={false} />)
    expect(screen.getByTestId('status-dot')).toHaveClass('bg-red-400')
  })

  it('shows grey dot when status unknown (null)', () => {
    render(<StatusDot reachable={null} />)
    expect(screen.getByTestId('status-dot')).toHaveClass('bg-gray-500')
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun run test:ui -- StatusDot
```
Expected: FAIL — "Cannot find module './StatusDot'"

**Step 3: Implement `src/components/StatusDot.tsx`**

```tsx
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
```

**Step 4: Run test to verify it passes**

```bash
bun run test:ui -- StatusDot
```
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add src/components/StatusDot.tsx src/components/StatusDot.test.tsx
git commit -m "feat: add StatusDot component"
```

---

### Task 6: ShortcutCard component (TDD)

**Files:**
- Create: `src/components/ShortcutCard.tsx`
- Create: `src/components/ShortcutCard.test.tsx`

**Step 1: Write failing test**

Create `src/components/ShortcutCard.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ShortcutCard } from './ShortcutCard'

const shortcut = { id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }

describe('ShortcutCard', () => {
  it('renders the service name', () => {
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    expect(screen.getByText('Jellyfin')).toBeInTheDocument()
  })

  it('renders a link to the service URL', () => {
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', 'http://localhost:8096')
  })

  it('shows fallback initial avatar when icon fails', () => {
    render(<ShortcutCard shortcut={shortcut} reachable={null} onDelete={vi.fn()} />)
    // The img is present; trigger error to show fallback
    const img = screen.getByRole('img')
    img.dispatchEvent(new Event('error'))
    expect(screen.getByText('J')).toBeInTheDocument()
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun run test:ui -- ShortcutCard
```
Expected: FAIL — "Cannot find module './ShortcutCard'"

**Step 3: Implement `src/components/ShortcutCard.tsx`**

```tsx
import { useState } from 'react'
import { StatusDot } from './StatusDot'
import type { Shortcut } from '../types'

interface ShortcutCardProps {
  shortcut: Shortcut
  reachable: boolean | null
  onDelete: (id: string) => void
}

export function ShortcutCard({ shortcut, reachable, onDelete }: ShortcutCardProps) {
  const [iconFailed, setIconFailed] = useState(false)

  return (
    <a
      href={shortcut.url}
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
          src={`${shortcut.url}/favicon.ico`}
          alt={shortcut.name}
          className="w-12 h-12 object-contain"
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
```

**Step 4: Run test to verify it passes**

```bash
bun run test:ui -- ShortcutCard
```
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add src/components/ShortcutCard.tsx src/components/ShortcutCard.test.tsx
git commit -m "feat: add ShortcutCard component"
```

---

### Task 7: useShortcuts hook (TDD)

**Files:**
- Create: `src/hooks/useShortcuts.ts`
- Create: `src/hooks/useShortcuts.test.ts`

**Step 1: Write failing test**

Create `src/hooks/useShortcuts.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useShortcuts } from './useShortcuts'

const mockFetch = vi.fn()
global.fetch = mockFetch

const mockShortcuts = [
  { id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }
]

describe('useShortcuts', () => {
  beforeEach(() => mockFetch.mockReset())

  it('loads shortcuts on mount', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: mockShortcuts }) })
    const { result } = renderHook(() => useShortcuts())
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(1))
    expect(result.current.shortcuts[0].name).toBe('Jellyfin')
  })

  it('addShortcut POSTs and refreshes', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: mockShortcuts }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: '2', name: 'Sonarr', url: 'http://localhost:8989', order: 1 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: [...mockShortcuts, { id: '2', name: 'Sonarr', url: 'http://localhost:8989', order: 1 }] }) })

    const { result } = renderHook(() => useShortcuts())
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(1))
    await act(async () => { await result.current.addShortcut({ name: 'Sonarr', url: 'http://localhost:8989' }) })
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(2))
  })

  it('deleteShortcut DELETEs and refreshes', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: mockShortcuts }) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ shortcuts: [] }) })

    const { result } = renderHook(() => useShortcuts())
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(1))
    await act(async () => { await result.current.deleteShortcut('1') })
    await waitFor(() => expect(result.current.shortcuts).toHaveLength(0))
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun run test:ui -- useShortcuts
```
Expected: FAIL — "Cannot find module './useShortcuts'"

**Step 3: Implement `src/hooks/useShortcuts.ts`**

```typescript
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
```

**Step 4: Run test to verify it passes**

```bash
bun run test:ui -- useShortcuts
```
Expected: PASS (3 tests)

**Step 5: Commit**

```bash
git add src/hooks/useShortcuts.ts src/hooks/useShortcuts.test.ts
git commit -m "feat: add useShortcuts hook"
```

---

### Task 8: useStatuses hook (TDD)

**Files:**
- Create: `src/hooks/useStatuses.ts`
- Create: `src/hooks/useStatuses.test.ts`

**Step 1: Write failing test**

Create `src/hooks/useStatuses.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useStatuses } from './useStatuses'

const mockFetch = vi.fn()
global.fetch = mockFetch

const shortcuts = [{ id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }]

describe('useStatuses', () => {
  beforeEach(() => mockFetch.mockReset())

  it('sets status true when ping returns reachable', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ reachable: true }) })
    const { result } = renderHook(() => useStatuses(shortcuts))
    await waitFor(() => expect(result.current['1']).toBe(true))
  })

  it('sets status false when ping returns not reachable', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ reachable: false }) })
    const { result } = renderHook(() => useStatuses(shortcuts))
    await waitFor(() => expect(result.current['1']).toBe(false))
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun run test:ui -- useStatuses
```
Expected: FAIL — "Cannot find module './useStatuses'"

**Step 3: Implement `src/hooks/useStatuses.ts`**

```typescript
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
```

**Step 4: Run test to verify it passes**

```bash
bun run test:ui -- useStatuses
```
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add src/hooks/useStatuses.ts src/hooks/useStatuses.test.ts
git commit -m "feat: add useStatuses hook for server-side ping checks"
```

---

### Task 9: SettingsPanel component (TDD)

**Files:**
- Create: `src/components/SettingsPanel.tsx`
- Create: `src/components/SettingsPanel.test.tsx`

**Step 1: Write failing test**

Create `src/components/SettingsPanel.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { SettingsPanel } from './SettingsPanel'

const shortcuts = [{ id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 }]
const noop = vi.fn()

describe('SettingsPanel', () => {
  it('renders heading when open', () => {
    render(<SettingsPanel open={true} shortcuts={shortcuts} onClose={noop} onAdd={noop} onDelete={noop} onReorder={noop} />)
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    render(<SettingsPanel open={false} shortcuts={shortcuts} onClose={noop} onAdd={noop} onDelete={noop} onReorder={noop} />)
    expect(screen.queryByText('Settings')).not.toBeInTheDocument()
  })

  it('calls onAdd with name and url on submit', () => {
    const onAdd = vi.fn()
    render(<SettingsPanel open={true} shortcuts={[]} onClose={noop} onAdd={onAdd} onDelete={noop} onReorder={noop} />)
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Sonarr' } })
    fireEvent.change(screen.getByPlaceholderText('http://...'), { target: { value: 'http://localhost:8989' } })
    fireEvent.click(screen.getByText('Add'))
    expect(onAdd).toHaveBeenCalledWith({ name: 'Sonarr', url: 'http://localhost:8989' })
  })

  it('calls onDelete when delete button clicked', () => {
    const onDelete = vi.fn()
    render(<SettingsPanel open={true} shortcuts={shortcuts} onClose={noop} onAdd={noop} onDelete={onDelete} onReorder={noop} />)
    fireEvent.click(screen.getByLabelText('Delete Jellyfin'))
    expect(onDelete).toHaveBeenCalledWith('1')
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun run test:ui -- SettingsPanel
```
Expected: FAIL — "Cannot find module './SettingsPanel'"

**Step 3: Implement `src/components/SettingsPanel.tsx`**

```tsx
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
```

**Step 4: Run test to verify it passes**

```bash
bun run test:ui -- SettingsPanel
```
Expected: PASS (4 tests)

**Step 5: Commit**

```bash
git add src/components/SettingsPanel.tsx src/components/SettingsPanel.test.tsx
git commit -m "feat: add SettingsPanel with drag-to-reorder"
```

---

### Task 10: ShortcutGrid component (TDD)

**Files:**
- Create: `src/components/ShortcutGrid.tsx`
- Create: `src/components/ShortcutGrid.test.tsx`

**Step 1: Write failing test**

Create `src/components/ShortcutGrid.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ShortcutGrid } from './ShortcutGrid'

const shortcuts = [
  { id: '1', name: 'Jellyfin', url: 'http://localhost:8096', order: 0 },
  { id: '2', name: 'Sonarr',   url: 'http://localhost:8989', order: 1 }
]

describe('ShortcutGrid', () => {
  it('renders a card for each shortcut', () => {
    render(<ShortcutGrid shortcuts={shortcuts} statuses={{ '1': true, '2': null }} onDelete={vi.fn()} />)
    expect(screen.getByText('Jellyfin')).toBeInTheDocument()
    expect(screen.getByText('Sonarr')).toBeInTheDocument()
  })

  it('renders empty state when no shortcuts', () => {
    render(<ShortcutGrid shortcuts={[]} statuses={{}} onDelete={vi.fn()} />)
    expect(screen.getByText(/no shortcuts/i)).toBeInTheDocument()
  })
})
```

**Step 2: Run test to verify it fails**

```bash
bun run test:ui -- ShortcutGrid
```
Expected: FAIL — "Cannot find module './ShortcutGrid'"

**Step 3: Implement `src/components/ShortcutGrid.tsx`**

```tsx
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
```

**Step 4: Run test to verify it passes**

```bash
bun run test:ui -- ShortcutGrid
```
Expected: PASS (2 tests)

**Step 5: Commit**

```bash
git add src/components/ShortcutGrid.tsx src/components/ShortcutGrid.test.tsx
git commit -m "feat: add ShortcutGrid component"
```

---

### Task 11: Wire App.tsx

**Files:**
- Modify: `src/App.tsx`

**Step 1: Replace `src/App.tsx`**

```tsx
import { useState } from 'react'
import { ShortcutGrid } from './components/ShortcutGrid'
import { SettingsPanel } from './components/SettingsPanel'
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
```

**Step 2: Run all tests**

```bash
bun test tests/server && bun run test:ui
```
Expected: All tests PASS

**Step 3: Commit**

```bash
git add src/App.tsx
git commit -m "feat: wire all components into App.tsx"
```

---

### Task 12: Dev smoke test

**Step 1: Start the dev server**

```bash
bun run dev
```

Expected output:
```
[0] VITE v5.x.x  ready in XXX ms
[0]   ➜  Local: http://localhost:5173/
[1] Listening on http://localhost:3000
```

**Step 2: Verify in browser at `http://localhost:5173`**

- Dark background with gradient bloom renders
- "Redirecterr" heading with purple/teal gradient on "err"
- Four default service cards (Jellyfin, Sonarr, Radarr, Jackett) appear
- Status dots visible (red if services aren't running — expected)
- Gear icon opens the settings panel
- Add a shortcut via the form → it appears in the grid
- Delete a shortcut → it disappears
- Drag to reorder works in the settings panel

**Step 3: Verify config.json is updated after changes**

```bash
cat /Users/orilevy/Developer/Redirecterr/config.json
```

Expected: Reflects the current shortcut list.

---

### Task 13: Production build + Dockerfile

**Files:**
- Create: `Dockerfile`
- Create: `.dockerignore`

**Step 1: Run prod build**

```bash
bun run build
```
Expected: `dist/` folder created.

**Step 2: Test prod server**

```bash
bun run start
```
Open `http://localhost:3000` — app loads fully.

**Step 3: Create `Dockerfile`**

```dockerfile
FROM oven/bun:1-alpine AS builder
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1-alpine
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile --production
COPY server/ ./server/
COPY --from=builder /app/dist ./dist
COPY config.json ./
ENV PORT=3000
EXPOSE 3000
CMD ["bun", "run", "server/index.ts"]
```

**Step 4: Create `.dockerignore`**

```
node_modules
dist
.git
docs
tests
```

**Step 5: Commit**

```bash
git add Dockerfile .dockerignore
git commit -m "feat: add Dockerfile for production deployment"
```
