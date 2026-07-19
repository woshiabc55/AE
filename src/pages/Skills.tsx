import { useEffect, useState } from 'react'
import { Filter, Zap, Loader2 } from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { SkillCard } from '@/components/cards/SkillCard'
import { NeonButton } from '@/components/common/NeonButton'
import { api } from '@/api/client'
import type { Skill, CliName } from '@/types'
import { cn } from '@/lib/utils'

const filters: { label: string; value: CliName | 'all'; color: string }[] = [
  { label: '全部', value: 'all', color: 'text-zinc-300' },
  { label: 'qwen', value: 'qwen', color: 'text-neon-green' },
  { label: 'qoder', value: 'qoder', color: 'text-neon-cyan' },
  { label: 'trae', value: 'trae', color: 'text-neon-violet' },
]

export function Skills() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [filter, setFilter] = useState<CliName | 'all'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .listSkills()
      .then(setSkills)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? skills : skills.filter((s) => s.cli === filter)

  const stats = {
    qwen: skills.filter((s) => s.cli === 'qwen').length,
    qoder: skills.filter((s) => s.cli === 'qoder').length,
    trae: skills.filter((s) => s.cli === 'trae').length,
    total: skills.reduce((sum, s) => sum + s.calls, 0),
  }

  return (
    <PageShell
      title="技能广场"
      subtitle={`${skills.length} 张技能卡片 · 总调用 ${stats.total.toLocaleString()} 次`}
    >
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <div className="inline-flex items-center gap-2 text-xs text-zinc-400 mr-2">
          <Filter className="w-3.5 h-3.5" />
          <span>按 CLI 筛选</span>
        </div>
        {filters.map((f) => (
          <NeonButton
            key={f.value}
            size="sm"
            variant={filter === f.value ? 'green' : 'ghost'}
            onClick={() => setFilter(f.value)}
            className={cn(filter === f.value ? '' : 'opacity-70')}
          >
            <span className={filter === f.value ? '' : f.color}>{f.label}</span>
            {f.value !== 'all' && (
              <span className="ml-1 text-[10px] opacity-70">({stats[f.value as CliName]})</span>
            )}
          </NeonButton>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl p-4 h-48 animate-pulse"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((s, i) => (
            <SkillCard key={s.id} skill={s} index={i} />
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20">
          <Zap className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-500">暂无此分类技能</p>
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
