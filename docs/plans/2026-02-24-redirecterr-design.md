# Redirecterr Design

**Date:** 2026-02-24
**Status:** Approved

## Overview

Redirecterr is a self-hosted homepage app for a Jellyfin/Sonarr/Radarr/Jackett homeserver stack. It displays a grid of shortcut cards that link to services running on local ports, accessible via Tailnet. No database — configuration is stored in a local `config.json` file on disk.

## Stack

- **Runtime:** Bun
- **Backend:** Hono (REST API + static file serving)
- **Frontend:** React + Vite + TypeScript
- **Styling:** Tailwind CSS
- **Drag-to-reorder:** dnd-kit

## Architecture

Single monorepo. One `bun start` runs everything on port 3000.

```
redirecterr/
├── src/                        # React + Vite frontend
│   ├── components/
│   │   ├── ShortcutGrid.tsx    # Responsive CSS grid of cards
│   │   ├── ShortcutCard.tsx    # Individual service card
│   │   ├── StatusDot.tsx       # Reachability indicator
│   │   └── SettingsPanel.tsx   # Slide-in settings drawer
│   ├── App.tsx
│   └── main.tsx
├── server/
│   └── index.ts                # Hono entrypoint — API + static serving
├── dist/                       # Vite build output (gitignored)
├── config.json                 # Persisted shortcuts (source of truth)
├── package.json
└── vite.config.ts
```

**Dev:** `bun run dev` — Vite dev server proxies `/api/*` to Hono.
**Prod:** `bun run build` compiles SPA to `dist/`, then `bun run start` serves both from Hono on port 3000.

## Data Model

`config.json`:

```json
{
  "shortcuts": [
    {
      "id": "uuid-v4",
      "name": "Jellyfin",
      "url": "http://homeserver:8096",
      "order": 0
    }
  ]
}
```

Fields:
- `id` — UUID, generated on creation
- `name` — display name
- `url` — full URL to the service
- `order` — integer for display ordering

## API

All endpoints read/write `config.json` synchronously.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/shortcuts` | Return all shortcuts sorted by `order` |
| POST | `/api/shortcuts` | Create a shortcut (generates id, appends to end) |
| PUT | `/api/shortcuts/:id` | Update name, url, and/or order |
| DELETE | `/api/shortcuts/:id` | Remove a shortcut |

## UI

### Visual Design

- **Background:** `#0d1117` with a radial gradient bloom (purple → teal) in the center
- **Cards:** `rgba(255,255,255,0.05)` glass panel, `backdrop-blur-md`, 1px semi-transparent border
- **Card hover:** Lifts with `translateY(-4px)` and a soft purple glow (`box-shadow`)
- **Grid:** CSS grid, `auto-fill`, `minmax(180px, 1fr)`, responsive
- **Font:** Inter

### Card Anatomy

- **Icon:** Favicon fetched from `<url>/favicon.ico`. Fallback: first letter of service name in a gradient circle
- **Name:** Service display name, center-aligned
- **Status dot:** Small circle top-right corner — green pulsing if reachable (HEAD request succeeds), red if not

### Settings Panel

- Gear icon button fixed top-right of the page
- Slides in from the right as an overlay panel
- Contains:
  - "Add shortcut" form: Name field + URL field + Add button
  - List of existing shortcuts with drag handles (dnd-kit) for reordering
  - Delete button per shortcut
- Changes immediately persist to `config.json` via API calls

### Status Checks

Client-side only. On page load, each card fires a `fetch` HEAD request to its URL with a short timeout (3s). Success → green dot. Error/timeout → red dot. No server-side proxying needed since the client is on the same Tailnet.

## Deployment

Run as a systemd service or add to docker-compose alongside other services:

```yaml
redirecterr:
  build: .
  ports:
    - "3000:3000"
  volumes:
    - ./config.json:/app/config.json
  restart: unless-stopped
```
