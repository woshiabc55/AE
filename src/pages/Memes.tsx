import { useEffect, useMemo, useState } from 'react'
import { Filter, Flame, Loader2, Search, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import { PageShell } from '@/components/layout/PageShell'
import { MemeCard } from '@/components/cards/MemeCard'
import { NeonButton } from '@/components/common/NeonButton'
import { ProgressBar } from '@/components/common/ProgressBar'
import { GlowCard } from '@/components/common/GlowCard'
import { api } from '@/api/client'
import type { Meme } from '@/types'
import { cn } from '@/lib/utils'

export function Memes() {
  const [memes, setMemes] = useState<Meme[]>([])
  const [eras, setEras] = useState<string[]>([])
  const [era, setEra] = useState<string>('all')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.listMemes(), api.listMemeEras()])
      .then(([m, e]) => {
        setMemes(m)
        setEras(e)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    let list = memes
    if (era !== 'all') list = list.filter((m) => m.era === era)
    if (q) {
      const kw = q.toLowerCase()
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(kw) ||
          m.meaning.toLowerCase().includes(kw) ||
          m.origin.toLowerCase().includes(kw),
      )
    }
    return [...list].sort((a, b) => b.hot - a.hot)
  }, [memes, era, q])

  const top10 = [...memes].sort((a, b) => b.hot - a.hot).slice(0, 10)
  const maxHot = top10[0]?.hot || 100

  return (
    <PageShell
      title="热梗词典"
      subtitle={`${memes.length} 条网络热梗 · 含释义、出处、示例`}
      onSearch={setQ}
    >
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* 主网格 */}
        <div className="xl:col-span-3">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <div className="inline-flex items-center gap-2 text-xs text-zinc-400 mr-2">
              <Filter className="w-3.5 h-3.5" />
              <span>年代</span>
            </div>
            <NeonButton
              size="sm"
              variant={era === 'all' ? 'pink' : 'ghost'}
              onClick={() => setEra('all')}
            >
              全部
            </NeonButton>
            {eras.map((e) => (
              <NeonButton
                key={e}
                size="sm"
                variant={era === e ? 'pink' : 'ghost'}
                onClick={() => setEra(e)}
                className={cn(era === e ? '' : 'opacity-70')}
              >
                {e}
              </NeonButton>
            ))}
          </div>

          {q && (
            <div className="mb-3 text-xs text-zinc-500 inline-flex items-center gap-1">
              <Search className="w-3 h-3" />
              搜索 "<span className="text-neon-pink">{q}</span>" · 命中 {filtered.length} 条
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="glass-card rounded-2xl h-56 animate-pulse"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((m, i) => (
                <MemeCard key={m.id} meme={m} index={i} />
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-20">
              <Flame className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-500">未找到匹配热梗</p>
            </div>
          )}

          {loading && (
            <div className="text-center py-4 text-xs text-zinc-500 inline-flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" /> 加载中…
            </div>
          )}
        </div>

        {/* 热度榜 */}
        <div>
          <GlowCard glow="pink" className="sticky top-20">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-4 h-4 text-neon-yellow" />
              <h3 className="font-display font-bold text-zinc-100">热度榜 Top 10</h3>
            </div>
            <div className="space-y-2.5">
              {top10.map((m, i) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={cn(
                        'font-display font-bold text-sm w-5 text-center',
                        i === 0 && 'text-neon-yellow',
                        i === 1 && 'text-zinc-300',
                        i === 2 && 'text-neon-orange',
                        i > 2 && 'text-zinc-500',
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="text-base">{m.emoji}</span>
                    <span className="text-xs font-medium text-zinc-200 truncate flex-1">
                      {m.name}
                    </span>
                    <span className="text-[10px] font-mono text-neon-orange">{m.hot}</span>
                  </div>
                  <ProgressBar value={(m.hot / maxHot) * 100} color="pink" size="xs" />
                </motion.div>
              ))}
            </div>
          </GlowCard>
        </div>
      </div>
    </PageShell>
  )
}
