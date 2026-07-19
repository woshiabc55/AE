import { Router } from 'express'
import { createTask, listTasks, getTask, onTaskUpdate, onTaskLog } from '../services/scrapeService.js'

const router = Router()

router.get('/tasks', (_req, res) => {
  res.json({ success: true, data: listTasks() })
})

router.get('/tasks/:id', (req, res) => {
  const task = getTask(req.params.id)
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found' })
    return
  }
  res.json({ success: true, data: task })
})

router.post('/', (req, res) => {
  const { type, targetId } = req.body || {}
  if (!type || !['game', 'meme'].includes(type)) {
    res.status(400).json({ success: false, error: 'Invalid type' })
    return
  }
  if (!targetId || typeof targetId !== 'string') {
    res.status(400).json({ success: false, error: 'targetId is required' })
    return
  }
  const task = createTask(type, targetId)
  res.json({ success: true, data: task })
})

// SSE 实时推送任务状态与日志
router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')

  const send = (event: string, data: unknown) => {
    res.write(`event: ${event}\n`)
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  send('init', { tasks: listTasks() })

  const offUpdate = onTaskUpdate((task) => send('update', task))
  const offLog = onTaskLog((payload) => send('log', payload))

  req.on('close', () => {
    offUpdate()
    offLog()
  })
})

export default router
