import { Router } from 'express'
import { runCli, getCliStatus, getSession, type CliName } from '../services/cliService.js'

const router = Router()

router.get('/status', (_req, res) => {
  res.json({ success: true, data: getCliStatus() })
})

router.post('/run', (req, res) => {
  const { cli, command } = req.body || {}
  if (!cli || !['qwen', 'qoder', 'trae'].includes(cli)) {
    res.status(400).json({ success: false, error: 'Invalid cli name' })
    return
  }
  if (!command || typeof command !== 'string') {
    res.status(400).json({ success: false, error: 'command is required' })
    return
  }
  const session = runCli(cli as CliName, command)
  res.json({
    success: true,
    data: {
      sessionId: session.id,
      cli: session.cli,
      command: session.command,
      status: session.status,
    },
  })
})

// SSE 流式输出
router.get('/stream/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId)
  if (!session) {
    res.status(404).json({ success: false, error: 'Session not found' })
    return
  }
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')

  const send = (event: string, data: unknown) => {
    res.write(`event: ${event}\n`)
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  // 先把已积累的输出发出
  send('history', { lines: session.output })

  const onData = (text: string) => send('data', { text })
  const onEnd = (payload: { code: number; status: string }) => {
    send('end', payload)
    res.end()
  }

  session.emitter.on('data', onData)
  session.emitter.on('end', onEnd)

  req.on('close', () => {
    session.emitter.off('data', onData)
    session.emitter.off('end', onEnd)
  })
})

export default router
