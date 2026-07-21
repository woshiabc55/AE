import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '@/store/useGameStore'
import { api, type Profile as ProfileData } from '@/lib/api'
import TopNav from '@/components/hud/TopNav'
import Toasts from '@/components/hud/Toasts'
import { User, Trophy, Swords, Shield, Star, Coins, Droplet, Loader2, RefreshCw, Crown, Target } from 'lucide-react'

export default function Profile() {
  const nav = useNavigate()
  const token = useGameStore((s) => s.token)
  const authLoading = useGameStore((s) => s.authLoading)
  const setError = useGameStore((s) => s.setError)

  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !token) nav('/login', { replace: true })
  }, [authLoading, token, nav])

  const load = async () => {
    setLoading(true)
    try {
      const r = await api.profile()
      setData(r)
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

  const u = data?.user
  const v = data?.village

  return (
    <div className="relative h-full w-full overflow-y-auto bg-gradient-to-b from-[#1c2b14] to-[#0f1a0a]">
      <div className="pointer-events-none sticky top-0 z-20 p-3">
        <div className="flex items-start justify-end gap-2">
          <TopNav />
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 pb-8">
        {/* 标题 */}
        <div className="mb-6 text-center">
          <div className="mb-3 flex h-20 w-20 mx-auto items-center justify-center rounded-full bg-gradient-to-b from-wood to-wood-dark shadow-wood border-2 border-wood-dark">
            <User size={40} className="text-parchment" />
          </div>
          <h1 className="font-display text-3xl font-bold text-gold">{u?.username ?? '玩家'}</h1>
          <p className="text-parchment/60 text-sm mt-1">个人战绩</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-gold" /></div>
        ) : !data ? (
          <p className="text-center text-parchment/50 py-12">加载失败</p>
        ) : (
          <>
            {/* 奖杯与统计 */}
            <div className="mb-4 panel p-4">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Trophy size={28} className="text-trophy" />
                <span className="font-display text-4xl font-bold text-trophy">{u.trophies}</span>
                <span className="text-parchment/50 text-sm">奖杯</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <StatCard icon={<Swords size={16} className="text-grass-light" />} label="进攻胜" value={v.attacks_won} />
                <StatCard icon={<Shield size={16} className="text-red-400" />} label="进攻负" value={v.attacks_lost} />
                <StatCard icon={<Shield size={16} className="text-grass-light" />} label="防御胜" value={v.defenses_won} />
                <StatCard icon={<Swords size={16} className="text-red-400" />} label="防御负" value={v.defenses_lost} />
              </div>
            </div>

            {/* 资源与大本营 */}
            <div className="mb-4 grid grid-cols-2 gap-2">
              <div className="panel p-3 flex items-center gap-2">
                <Crown size={20} className="text-gold" />
                <div>
                  <p className="text-xs text-parchment/60">大本营</p>
                  <p className="font-display font-bold text-parchment">Lv{v.town_hall_level}</p>
                </div>
              </div>
              <div className="panel p-3 flex items-center gap-2">
                <Target size={20} className="text-trophy" />
                <div>
                  <p className="text-xs text-parchment/60">最佳摧毁</p>
                  <p className="font-display font-bold text-parchment">{v.best_destruction}%</p>
                </div>
              </div>
              <div className="panel p-3 flex items-center gap-2">
                <Coins size={20} className="text-gold" />
                <div>
                  <p className="text-xs text-parchment/60">金币</p>
                  <p className="font-display font-bold text-gold">{v.gold.toLocaleString()}</p>
                </div>
              </div>
              <div className="panel p-3 flex items-center gap-2">
                <Droplet size={20} className="text-elixir" />
                <div>
                  <p className="text-xs text-parchment/60">圣水</p>
                  <p className="font-display font-bold text-elixir">{v.elixir.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* 最近战斗 */}
            <div className="panel p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold text-gold">最近战斗</h2>
                <button onClick={load} className="btn-ghost !px-2 !py-1 text-xs">
                  <RefreshCw size={12} /> 刷新
                </button>
              </div>
              {data.recent.length === 0 ? (
                <p className="text-center text-parchment/50 py-6 text-sm">还没有战斗记录，去进攻吧！</p>
              ) : (
                <div className="space-y-2">
                  {data.recent.map((r, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg bg-black/30 border border-wood-dark/40 px-3 py-2.5">
                      <div className="flex items-center gap-0.5 shrink-0">
                        {[0, 1, 2].map((s) => (
                          <Star key={s} size={14}
                            className={r.stars > s ? 'text-gold fill-gold' : 'text-wood-dark/50'}
                            fill={r.stars > s ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-parchment truncate">进攻 {r.target}</p>
                        <p className="text-xs text-parchment/50">{fmtDate(r.created_at)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-semibold text-parchment/70">摧毁 {r.destruction}%</p>
                        <p className={`text-xs font-bold ${r.trophy_delta >= 0 ? 'text-grass-light' : 'text-red-400'}`}>
                          {r.trophy_delta >= 0 ? '+' : ''}{r.trophy_delta}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <Toasts />
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-black/30 border border-wood-dark/40 px-3 py-2">
      {icon}
      <span className="text-xs text-parchment/60">{label}</span>
      <span className="ml-auto font-display font-bold text-parchment">{value}</span>
    </div>
  )
}

function fmtDate(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diff = (now.getTime() - d.getTime()) / 1000
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
