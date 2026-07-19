import { Router } from 'express'
import { getSkills } from '../services/dataService.js'

const router = Router()

router.get('/', (req, res) => {
  const { cli } = req.query
  let list = getSkills()
  if (cli && typeof cli === 'string') {
    list = list.filter((s) => s.cli === cli)
  }
  list = [...list].sort((a, b) => b.calls - a.calls)
  res.json({ success: true, data: list, total: list.length })
})

router.get('/:id', (req, res) => {
  const skill = getSkills().find((s) => s.id === req.params.id)
  if (!skill) {
    res.status(404).json({ success: false, error: 'Skill not found' })
    return
  }
  res.json({ success: true, data: skill })
})

export default router
