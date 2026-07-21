import { Router, type Response } from 'express'
import { AuthRequest, authRequired } from '../middleware/auth.js'
import { wrap } from './auth.js'
import * as troopService from '../services/troopService.js'

const router = Router()

router.use(authRequired)

router.get('/', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => troopService.listTroops(req.userId!)),
)

router.post('/train', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => troopService.trainTroops(req.userId!, req.body.troopType, req.body.count)),
)

export default router
