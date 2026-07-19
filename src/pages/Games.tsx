import { useEffect, useMemo, useState } from 'react'
import { Filter, Gamepad2, Loader2, Search } from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { GameCard } from '@/components/cards/GameCard'
import { NeonButton } from '@/components/common/NeonButton'
import { api } from '@/api/client'
import type { Game } from '@/types'
import { cn } from '@/lib/utils'

export function Games() {
  const [games, setGames] = useState<Game[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [category, setCategory] = useState<string>('all')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.listGames(), api.listGameCategories()])
      .then(([g, c]) => {
        setGames(g)
        setCategories(c)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    let list = games
    if (category !== 'all') list = list.filter((g) => g.category.includes(category))
    if (q) {
      const kw = q.toLowerCase()
      list = list.filter(
        (g) =>
          g.name.toLowerCase().includes(kw) ||
          (g.alias || '').toLowerCase().includes(kw) ||
          g.tags.some((t) => t.toLowerCase().includes(kw)),
      )
    }
    return [...list].sort((a, b) => b.hot - a.hot)
  }, [games, category, q])

  return (
    <PageShell
      title="热门游戏库"
      subtitle={`${games.length} 款游戏 · 按热度排序`}
      onSearch={setQ}
    >
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <div className="inline-flex items-center gap-2 text-xs text-zinc-400 mr-2">
          <Filter className="w-3.5 h-3.5" />
          <span>分类</span>
        </div>
        <NeonButton
          size="sm"
          variant={category === 'all' ? 'cyan' : 'ghost'}
          onClick={() => setCategory('all')}
        >
          全部
        </NeonButton>
        {categories.map((c) => (
          <NeonButton
            key={c}
            size="sm"
            variant={category === c ? 'cyan' : 'ghost'}
            onClick={() => setCategory(c)}
            className={cn(category === c ? '' : 'opacity-70')}
          >
            {c}
          </NeonButton>
        ))}
      </div>

      {q && (
        <div className="mb-3 text-xs text-zinc-500 inline-flex items-center gap-1">
          <Search className="w-3 h-3" />
          搜索 "<span className="text-neon-cyan">{q}</span>" · 命中 {filtered.length} 条
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl h-72 animate-pulse"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((g, i) => (
            <GameCard key={g.id} game={g} index={i} />
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20">
          <Gamepad2 className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-500">未找到匹配游戏</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-4 text-xs text-zinc-500 inline-flex items-center gap-2">
          <Loader2 className="w-3 h-3 animate-spin" /> 加载中…
        </div>
      )}
    </PageShell>
  )
}
