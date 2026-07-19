export type CliName = 'qwen' | 'qoder' | 'trae'

export interface Game {
  id: string
  name: string
  alias?: string
  category: string[]
  cover: string
  hot: number
  desc: string
  platform: string[]
  tags: string[]
}

export interface Meme {
  id: string
  name: string
  meaning: string
  origin: string
  era: string
  hot: number
  example: string
  emoji: string
}

export interface Skill {
  id: string
  name: string
  cli: CliName
  icon: string
  color: 'green' | 'cyan' | 'violet' | 'pink' | 'orange'
  desc: string
  command: string
  calls: number
}

export interface CliStatus {
  installed: boolean
  status: 'ready' | 'running' | 'offline'
}

export interface CliStatusMap {
  qwen: CliStatus
  qoder: CliStatus
  trae: CliStatus
}

export interface ScrapeTask {
  id: string
  type: 'game' | 'meme'
  targetId: string
  target: string
  status: 'pending' | 'running' | 'done' | 'failed'
  progress: number
  createdAt: number
  finishedAt?: number
  log: string[]
}

export interface TerminalLine {
  id: string
  text: string
  type: 'cmd' | 'out' | 'err' | 'info'
}
