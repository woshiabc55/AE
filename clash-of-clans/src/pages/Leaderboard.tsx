import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/store/useGameStore'
import { api, type LeaderEntry } from '@/lib/api'
import TopNav from '@/components/hud/TopNav'
import Toasts from '@/components/hud/Toasts'
import { Trophy, Crown, Medal, Loader2, RefreshCw } from 'lucide-react'

export default function Leaderboard() {
  const nav = useNavigate()
  const token = useGameStore((s) => s.token)
  const authLoading = useGameStore((s) => s.authLoading)
  const user = useGameStore((s) => s.user)
  const setError = useGameStore((s) => s.setError)

  const [entries, setEntries] = useState<LeaderEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !token) nav('/login', { replace: true })
  }, [authLoading, token, nav])

  const load = async () => {
    setLoading(true)
    try {
      const r = await api.leaderboard(50)
      setEntries(r.entries)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (token) load() }, [token])

  if (authLoading || !token) {
    return <div className="flex h-full items-center justify-center text-parchment/60">加载中…</div>
  }

  return (
    <div className="relative h-full w-full overflow-y-auto bg-gradient-to-b from-[#1c2b14] to-[#0f1a0a]">
      {/* 顶部 HUD */}
      <div className="pointer-events-none sticky top-0 z-20 p-3">
        <div className="flex items-start justify-end gap-2">
          <TopNav />
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 pb-8">
        {/* 标题 */}
        <div className="mb-6 text-center">
          <div className="mb-3 flex h-20 w-20 mx-auto items-center justify-center rounded-full bg-gradient-to-b from-trophy to-wood shadow-wood border-2 border-wood-dark">
            <Trophy size={40} className="text-wood-dark" />
          </div>
          <h1 className="font-display text-3xl font-bold text-gold">排行榜</h1>
          <p className="text-parchment/60 text-sm mt-1">奖杯最多者称霸天下</p>
        </div>

        {/* 刷新 */}
        <div className="mb-3 flex justify-end">
          <button onClick={load} className="btn-ghost !px-3 !py-1.5 text-xs">
            <RefreshCw size={14} /> 刷新
          </button>
        </div>

        {/* 列表 */}
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gold" /></div>
        ) : entries.length === 0 ? (
          <p className="text-center text-parchment/50 py-12">暂无数据</p>
        ) : (
          <div className="space-y-1.5">
            {entries.map((e) => {
              const isMe = user?.id === e.id
              const rank = e.rank
              return (
                <div key={e.id}
                  className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 transition-all
                    ${isMe ? 'border-gold bg-gold/10' : 'border-wood-dark/50 bg-black/30'}
                    ${rank <= 3 ? 'shadow-panel' : ''}`}>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold">
                    {rank === 1 ? <Crown size={24} className="text-gold" /> :
                     rank === 2 ? <Medal size={22} className="text-gray-300" /> :
                     rank === 3 ? <Medal size={22} className="text-orange-400" /> :
                     <span className="text-parchment/60">{rank}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`font-display font-bold truncate ${isMe ? 'text-gold' : 'text-parchment'}`}>
                      {e.username}{isMe && ' (你)'}
                    </p>
                    <p className="text-xs text-parchment/50">大本营 Lv{e.thLevel}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Trophy size={18} className="text-trophy" />
                    <span className="font-display text-lg font-bold text-trophy">{e.trophies}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Toasts />
    </div>
  )
}
