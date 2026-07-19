/**
 * 数据服务层：负责读取本地 JSON 数据文件
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.resolve(__dirname, '../data')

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
  cli: 'qwen' | 'qoder' | 'trae'
  icon: string
  color: string
  desc: string
  command: string
  calls: number
}

function readJson<T>(file: string): T[] {
  const fp = path.join(DATA_DIR, file)
  const raw = fs.readFileSync(fp, 'utf-8')
  return JSON.parse(raw) as T[]
}

export function getGames(): Game[] {
  return readJson<Game>('games.json')
}

export function getMemes(): Meme[] {
  return readJson<Meme>('memes.json')
}

export function getSkills(): Skill[] {
  return readJson<Skill>('skills.json')
}

export function findGame(id: string): Game | undefined {
  return getGames().find((g) => g.id === id)
}

export function findMeme(id: string): Meme | undefined {
  return getMemes().find((m) => m.id === id)
}

export function getCategories(): { games: string[]; memes: string[] } {
  const games = getGames()
  const memes = getMemes()
  const gameCats = Array.from(new Set(games.flatMap((g) => g.category))).sort()
  const memeEras = Array.from(new Set(memes.map((m) => m.era))).sort().reverse()
  return { games: gameCats, memes: memeEras }
}
