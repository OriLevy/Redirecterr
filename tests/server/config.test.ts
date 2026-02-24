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
