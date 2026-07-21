/**
 * Express 应用 —— 部落冲突式 3D 策略游戏后端
 */
import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

import authRoutes from './routes/auth.js'
import villageRoutes from './routes/village.js'
import troopsRoutes from './routes/troops.js'
import attackRoutes from './routes/attack.js'
import leaderboardRoutes from './routes/leaderboard.js'

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/village', villageRoutes)
app.use('/api/troops', troopsRoutes)
app.use('/api/attack', attackRoutes)
app.use('/api/leaderboard', leaderboardRoutes)

app.use('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'ok' })
})

// 生产环境：托管前端构建产物（dist/）
const distDir = path.resolve(process.cwd(), 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  // SPA 回退：所有非 /api 请求返回 index.html
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

// error handler
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error)
  res.status(500).json({ success: false, error: '服务器内部错误' })
})

// 404（仅开发模式下未托管前端时触发）
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API 不存在' })
})

export default app
