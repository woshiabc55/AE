import { Router } from 'express'
import { getGames, getCategories } from '../services/dataService.js'

const router = Router()

router.get('/', (req, res) => {
  const { category, q, platform, sort = 'hot' } = req.query
  let list = getGames()
  if (category && typeof category === 'string') {
    list = list.filter((g) => g.category.includes(category))
  }
  if (platform && typeof platform === 'string') {
    list = list.filter((g) => g.platform.includes(platform))
  }
  if (q && typeof q === 'string') {
    const kw = q.toLowerCase()
    list = list.filter(
      (g) =>
        g.name.toLowerCase().includes(kw) ||
        (g.alias || '').toLowerCase().includes(kw) ||
        g.tags.some((t) => t.toLowerCase().includes(kw)),
    )
  }
  list = [...list].sort((a, b) => (sort === 'hot' ? b.hot - a.hot : a.name.localeCompare(b.name)))
  res.json({ success: true, data: list, total: list.length })
})

router.get('/categories', (_req, res) => {
  res.json({ success: true, data: getCategories().games })
})

router.get('/:id', (req, res) => {
  const game = getGames().find((g) => g.id === req.params.id)
  if (!game) {
    res.status(404).json({ success: false, error: 'Game not found' })
    return
  }
  res.json({ success: true, data: game })
})

export default router
