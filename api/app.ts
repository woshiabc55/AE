/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import gamesRoutes from './routes/games.js'
import memesRoutes from './routes/memes.js'
import skillsRoutes from './routes/skills.js'
import cliRoutes from './routes/cli.js'
import scrapeRoutes from './routes/scrape.js'

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/games', gamesRoutes)
app.use('/api/memes', memesRoutes)
app.use('/api/skills', skillsRoutes)
app.use('/api/cli', cliRoutes)
app.use('/api/scrape', scrapeRoutes)

app.use('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'ok' })
})

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error)
  res.status(500).json({ success: false, error: 'Server internal error' })
})

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API not found' })
})

export default app
