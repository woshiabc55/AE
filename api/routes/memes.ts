import { Router } from 'express'
import { getMemes, getCategories } from '../services/dataService.js'

const router = Router()

router.get('/', (req, res) => {
  const { era, q, sort = 'hot' } = req.query
  let list = getMemes()
  if (era && typeof era === 'string') {
    list = list.filter((m) => m.era === era)
  }
  if (q && typeof q === 'string') {
    const kw = q.toLowerCase()
    list = list.filter(
      (m) =>
        m.name.toLowerCase().includes(kw) ||
        m.meaning.toLowerCase().includes(kw) ||
        m.origin.toLowerCase().includes(kw),
    )
  }
  list = [...list].sort((a, b) => (sort === 'hot' ? b.hot - a.hot : a.name.localeCompare(b.name)))
  res.json({ success: true, data: list, total: list.length })
})

router.get('/eras', (_req, res) => {
  res.json({ success: true, data: getCategories().memes })
})

router.get('/top', (req, res) => {
  const limit = Number(req.query.limit || 10)
  const list = [...getMemes()].sort((a, b) => b.hot - a.hot).slice(0, limit)
  res.json({ success: true, data: list })
})

router.get('/:id', (req, res) => {
  const meme = getMemes().find((m) => m.id === req.params.id)
  if (!meme) {
    res.status(404).json({ success: false, error: 'Meme not found' })
    return
  }
  res.json({ success: true, data: meme })
})

export default router
