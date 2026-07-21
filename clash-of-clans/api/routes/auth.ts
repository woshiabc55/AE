import { Router, type Response } from 'express'
import { AuthRequest, authRequired } from '../middleware/auth.js'
import * as authService from '../services/authService.js'
import { HttpError } from '../services/villageService.js'

const router = Router()

async function wrap(req: AuthRequest, res: Response, fn: () => Promise<any>) {
  try {
    const data = await fn()
    res.json({ success: true, data })
  } catch (e) {
    if (e instanceof HttpError) res.status(e.status).json({ success: false, error: e.message })
    else {
      console.error(e)
      res.status(500).json({ success: false, error: '服务器内部错误' })
    }
  }
}

router.post('/register', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => authService.register(req.body.username, req.body.password)),
)

router.post('/login', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => authService.login(req.body.username, req.body.password)),
)

router.get('/me', authRequired, (req: AuthRequest, res: Response) =>
  wrap(req, res, () => authService.getPublicUser(req.userId!)),
)

export default router
export { wrap }
