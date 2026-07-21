import { Router, type Response } from 'express'
import { AuthRequest, authRequired } from '../middleware/auth.js'
import { wrap } from './auth.js'
import * as villageService from '../services/villageService.js'

const router = Router()

router.use(authRequired)

router.get('/', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => villageService.getVillageState(req.userId!)),
)

router.post('/build', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => villageService.buildBuilding(req.userId!, req.body.type, req.body.x, req.body.y)),
)

router.post('/upgrade', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => villageService.upgradeBuilding(req.userId!, req.body.buildingId)),
)

router.post('/move', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => villageService.moveBuilding(req.userId!, req.body.buildingId, req.body.x, req.body.y)),
)

router.post('/collect', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => villageService.collectAll(req.userId!)),
)

router.post('/collect/:id', (req: AuthRequest, res: Response) =>
  wrap(req, res, () => villageService.collectBuilding(req.userId!, Number(req.params.id))),
)

export default router
