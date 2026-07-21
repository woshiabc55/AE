import { Coins, Droplet, Gem, Trophy, Hammer, Download } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'

export default function ResourceBar() {
  const village = useGameStore((s) => s.village)
  const buildings = useGameStore((s) => s.buildings)
  const user = useGameStore((s) => s.user)
  const collectAll = useGameStore((s) => s.collectAll)
  if (!village) return null

  const busy = buildings.filter((b) => b.state !== 'completed').length
  const free = village.builder_huts - busy

  return (
    <div className="pointer-events-auto flex flex-wrap items-center gap-2">
      <div className="hud-chip"><Coins size={16} className="text-gold" /><span>{village.gold.toLocaleString()}</span></div>
      <div className="hud-chip"><Droplet size={16} className="text-elixir" /><span>{village.elixir.toLocaleString()}</span></div>
      <div className="hud-chip"><Gem size={16} className="text-gem" /><span>{village.gems}</span></div>
      <div className="hud-chip"><Trophy size={16} className="text-trophy" /><span>{user?.trophies ?? 0}</span></div>
      <div className="hud-chip" title="建筑工人"><Hammer size={16} className={free > 0 ? 'text-grass-light' : 'text-red-400'} /><span>{free}/{village.builder_huts}</span></div>
      <button className="btn-gold !px-3 !py-1.5 text-xs" onClick={collectAll} title="收集所有资源建筑产出">
        <Download size={14} /> 收集
      </button>
    </div>
  )
}
