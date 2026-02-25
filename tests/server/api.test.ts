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

describe('GET /api/favicon', () => {
  it('returns 400 when url is missing', async () => {
    const app = createApp(TEST_PATH)
    const res = await app.request('/api/favicon')
    expect(res.status).toBe(400)
  })

  it('returns 400 for an invalid url', async () => {
    const app = createApp(TEST_PATH)
    const res = await app.request('/api/favicon?url=not-a-url')
    expect(res.status).toBe(400)
  })

  it('redirects to a fallback favicon URL when service is unreachable', async () => {
    const app = createApp(TEST_PATH)
    const res = await app.request('/api/favicon?url=http://localhost:19999')
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toContain('favicon.ico')
  })
})
