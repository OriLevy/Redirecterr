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

  app.get('/api/favicon', async (c) => {
    const url = c.req.query('url')
    if (!url) return c.json({ error: 'url is required' }, 400)

    let origin: string
    try {
      origin = new URL(url).origin
    } catch {
      return c.json({ error: 'invalid url' }, 400)
    }

    // Try to discover the favicon URL from the page's HTML link tags
    let faviconUrl = `${origin}/favicon.ico`
    try {
      const htmlRes = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        headers: { Accept: 'text/html' },
      })
      const html = await htmlRes.text()

      // Match <link rel="icon">, <link rel="shortcut icon">, <link rel="apple-touch-icon">
      const iconMatch =
        html.match(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"'?#]+)/i) ||
        html.match(/<link[^>]+href=["']([^"'?#]+)["'][^>]+rel=["'][^"']*icon[^"']*["']/i)

      if (iconMatch) {
        const href = iconMatch[1]
        if (href.startsWith('http://') || href.startsWith('https://')) {
          faviconUrl = href
        } else if (href.startsWith('/')) {
          faviconUrl = `${origin}${href}`
        } else {
          faviconUrl = `${origin}/${href}`
        }
      }
    } catch {
      // HTML fetch failed; fall through and try /favicon.ico directly
    }

    try {
      const faviconRes = await fetch(faviconUrl, { signal: AbortSignal.timeout(3000) })
      if (!faviconRes.ok) return c.json({ error: 'favicon not found' }, 404)

      const contentType = faviconRes.headers.get('content-type') || 'image/x-icon'
      const buffer = await faviconRes.arrayBuffer()
      return new Response(buffer, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=86400',
        },
      })
    } catch {
      return c.json({ error: 'failed to fetch favicon' }, 500)
    }
  })

  return app
}
