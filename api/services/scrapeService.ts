/**
 * 抓取服务层：管理抓取任务队列与日志
 * 实际为本地数据模拟抓取流程，写入任务状态与日志
 */
import { EventEmitter } from 'events'
import { findGame, findMeme } from './dataService.js'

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

const tasks = new Map<string, ScrapeTask>()
const emitter = new EventEmitter()

function log(task: ScrapeTask, level: 'INFO' | 'WARN' | 'ERROR', msg: string) {
  const line = `[${new Date().toISOString()}] [${level}] ${msg}`
  task.log.push(line)
  emitter.emit('log', { taskId: task.id, line })
}

export function createTask(type: 'game' | 'meme', targetId: string): ScrapeTask {
  const target =
    type === 'game' ? findGame(targetId)?.name : findMeme(targetId)?.name
  const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  const task: ScrapeTask = {
    id,
    type,
    targetId,
    target: target || targetId,
    status: 'pending',
    progress: 0,
    createdAt: Date.now(),
    log: [],
  }
  tasks.set(id, task)
  emitter.emit('update', task)
  scheduleRun(task)
  return task
}

function scheduleRun(task: ScrapeTask) {
  setTimeout(() => runTask(task), 200 + Math.random() * 300)
}

async function runTask(task: ScrapeTask) {
  task.status = 'running'
  log(task, 'INFO', `开始抓取 ${task.target}`)
  emitter.emit('update', task)

  const steps = [
    `连接数据源 ${task.type === 'game' ? 'game-db' : 'meme-db'}`,
    `认证 token`,
    `拉取 ${task.target} 元数据`,
    `解析字段`,
    `下载媒体资源`,
    `写入本地缓存`,
    `校验完整性`,
  ]

  for (let i = 0; i < steps.length; i++) {
    if (task.status !== 'running') return
    log(task, 'INFO', steps[i])
    task.progress = Math.round(((i + 1) / steps.length) * 100)
    emitter.emit('update', task)
    await new Promise((r) => setTimeout(r, 220 + Math.random() * 280))
  }

  task.status = 'done'
  task.finishedAt = Date.now()
  log(task, 'INFO', `抓取完成 ✓ 共写入 ${Math.floor(Math.random() * 50 + 20)} 条记录`)
  emitter.emit('update', task)
}

export function listTasks(): ScrapeTask[] {
  return Array.from(tasks.values()).slice(-30).reverse()
}

export function getTask(id: string): ScrapeTask | undefined {
  return tasks.get(id)
}

export function onTaskUpdate(cb: (task: ScrapeTask) => void): () => void {
  emitter.on('update', cb)
  return () => emitter.off('update', cb)
}

export function onTaskLog(cb: (payload: { taskId: string; line: string }) => void): () => void {
  emitter.on('log', cb)
  return () => emitter.off('log', cb)
}
