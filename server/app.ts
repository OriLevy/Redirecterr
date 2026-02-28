import { Hono } from 'hono'
import { cors } from 'hono/cors'
import os from 'os'
import { readConfig, writeConfig } from './config'

// --- Module-level CPU tracking (starts once when the server module loads) ---
function getCpuTotals() {
  const cpus = os.cpus()
  let idle = 0, total = 0
  for (const cpu of cpus) {
    for (const [type, val] of Object.entries(cpu.times)) {
      total += val
      if (type === 'idle') idle += val
    }
  }
  return { idle, total }
}

let prevCpu = getCpuTotals()
let cpuPercent = 0

setInterval(() => {
  const curr = getCpuTotals()
  const idleDiff  = curr.idle  - prevCpu.idle
  const totalDiff = curr.total - prevCpu.total
  cpuPercent = totalDiff > 0 ? Math.round((1 - idleDiff / totalDiff) * 100) : 0
  prevCpu = curr
}, 2000)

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

    let faviconUrl = `${origin}/favicon.ico`

    try {
      let htmlRes = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        headers: { Accept: 'text/html' },
      })

      // Some services (Sonarr, Radarr) return an empty body at the root with a Basic Auth
      // challenge but serve a full HTML page at /login — try that as a fallback.
      if (!htmlRes.headers.get('content-type')?.includes('text/html')) {
        const loginRes = await fetch(`${origin}/login`, {
          signal: AbortSignal.timeout(5000),
          headers: { Accept: 'text/html' },
        })
        if (loginRes.headers.get('content-type')?.includes('text/html')) {
          htmlRes = loginRes
        }
      }

      // Use the post-redirect URL to correctly resolve relative hrefs
      // (e.g. Jellyfin redirects / → /web/, so relative paths are relative to /web/)
      const finalUrl = htmlRes.url || url
      const finalOrigin = new URL(finalUrl).origin
      const basePath = finalUrl.substring(0, finalUrl.lastIndexOf('/') + 1)

      const html = await htmlRes.text()

      // Collapse whitespace inside each <link> tag so multi-line tags become one line.
      // [\s\S]*? matches any character including newlines (non-greedy, stops at first >).
      const normalizedHtml = html.replace(/<link\b[\s\S]*?>/gi, (tag) => tag.replace(/\s+/g, ' '))

      // Find the first icon link tag, then extract its href
      const iconTagMatch =
        normalizedHtml.match(/<link [^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/i) ||
        normalizedHtml.match(/<link [^>]*href=["'][^"']+["'][^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/i)

      if (iconTagMatch) {
        const hrefMatch = iconTagMatch[0].match(/href=["']([^"']+)["']/)
        if (hrefMatch) {
          const href = hrefMatch[1]
          if (href.startsWith('http://') || href.startsWith('https://')) {
            faviconUrl = href
          } else if (href.startsWith('/')) {
            faviconUrl = `${finalOrigin}${href}`
          } else {
            // Relative path — resolve against the final page URL's directory
            faviconUrl = `${basePath}${href}`
          }
        }
      } else {
        faviconUrl = `${finalOrigin}/favicon.ico`
      }
    } catch {
      // HTML fetch failed; fall through to /favicon.ico
    }

    // Redirect the browser to the favicon URL rather than proxying the bytes.
    // This lets the browser include its own session cookies / Basic Auth credentials,
    // so services that require authentication (Sonarr, Radarr, etc.) serve the icon correctly.
    //
    // Apply the same localhost→hostname resolution the frontend does: when the client is
    // accessing remotely, rewrite localhost in the redirect so the browser reaches the
    // server host rather than its own localhost.
    const requestHost = c.req.header('host') ?? ''
    const clientHostname = requestHost.split(':')[0]
    let resolvedFaviconUrl = faviconUrl
    if (clientHostname && clientHostname !== 'localhost' && clientHostname !== '127.0.0.1') {
      resolvedFaviconUrl = faviconUrl.replace(
        /^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?/,
        `$1${clientHostname}$3`,
      )
    }

    return c.redirect(resolvedFaviconUrl, 302)
  })

  app.get('/api/system', (c) => {
    const totalMem      = os.totalmem()
    const freeMem       = os.freemem()
    const uptimeSeconds = os.uptime()
    const bootTime      = new Date(Date.now() - uptimeSeconds * 1000).toISOString()

    let diskUsed = 0, diskTotal = 0
    try {
      const proc   = Bun.spawnSync(['df', '-B1', '/'])
      const output = new TextDecoder().decode(proc.stdout)
      const parts  = output.trim().split('\n')[1].trim().split(/\s+/)
      diskTotal = parseInt(parts[1], 10)
      diskUsed  = parseInt(parts[2], 10)
    } catch {
      // leave as 0 on non-Linux (macOS dev) or if df is unavailable
    }

    return c.json({
      cpu:    cpuPercent,
      memory: { used: totalMem - freeMem, total: totalMem },
      disk:   { used: diskUsed, total: diskTotal },
      uptime: uptimeSeconds,
      bootTime,
    })
  })

  return app
}
