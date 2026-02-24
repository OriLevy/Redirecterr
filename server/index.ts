import { createApp } from './app'
import { serveStatic } from 'hono/bun'

const app = createApp()

app.use('/*', serveStatic({ root: './dist' }))
app.get('/*', serveStatic({ path: './dist/index.html' }))

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch
}
