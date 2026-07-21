import { Router, type Response } from 'express'
import { AuthRequest, authRequired } from '../middleware/auth.js'
import { wrap } from './auth.js'
import * as attackService from '../services/attackService.js'

const router = Router()

router.use(authRequired)

router.post('/match', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => attackService.findMatch(req.userId!)),
)

router.post('/result', (req: AuthRequest, res: Response) =>
  wrap(req, res, () =>
    attackService.submitResult(
      req.userId!,
      req.body.targetId,
      req.body.stars,
      req.body.destruction,
      req.body.army || [],
    ),
  ),
)

router.get('/profile', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => attackService.getProfile(req.userId!)),
)

export default router
