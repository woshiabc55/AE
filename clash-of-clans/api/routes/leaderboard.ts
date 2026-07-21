import { Router, type Response } from 'express'
import { AuthRequest, authRequired } from '../middleware/auth.js'
import { wrap } from './auth.js'
import { query } from '../db.js'

const router = Router()

router.get('/', async (req: AuthRequest, res: Response) => {
  await wrap(req, res, async () => {
    const limit = Math.min(Number(req.query.limit) || 50, 100)
    const entries = await query(
      `SELECT u.id, u.username, u.trophies, v.town_hall_level AS "thLevel",
        ROW_NUMBER() OVER (ORDER BY u.trophies DESC, u.id ASC) AS rank
       FROM users u JOIN villages v ON v.user_id=u.id
       ORDER BY u.trophies DESC, u.id ASC LIMIT $1`,
      [limit],
    )
    return { entries }
  })
})

router.use(authRequired)

router.get('/rank', async (req: AuthRequest, res: Response) => {
  await wrap(req, res, async () => {
    const rows = await query(
      `SELECT rank FROM (
        SELECT id, ROW_NUMBER() OVER (ORDER BY trophies DESC, id ASC) AS rank FROM users
      ) t WHERE id=$1`,
      [req.userId!],
    )
    return { rank: rows[0]?.rank ?? null }
  })
})

export default router
