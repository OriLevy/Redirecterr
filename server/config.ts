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
