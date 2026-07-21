import { useState } from 'react'
import { X, Coins, Droplet, Gem, Clock, Lock, Hammer } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import { BUILDINGS, buildingCost, buildSeconds, type BuildingCategory, type ResourceKind } from '@shared/gameData'

const CATEGORY_LABEL: Record<BuildingCategory, string> = {
  core: '核心',
  resource: '资源',
  defense: '防御',
  military: '军事',
  other: '其他',
}

function ResIcon({ kind, size = 14 }: { kind: ResourceKind; size?: number }) {
  if (kind === 'gold') return <Coins size={size} className="text-gold" />
  if (kind === 'elixir') return <Droplet size={size} className="text-elixir" />
  return <Gem size={size} className="text-gem" />
}

function fmtTime(sec: number): string {
  if (sec <= 0) return '即时'
  if (sec < 60) return `${sec}秒`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  if (m < 60) return s ? `${m}分${s}秒` : `${m}分`
  const h = Math.floor(m / 60)
  return `${h}时${m % 60}分`
}

export default function BuildMenu() {
  const village = useGameStore((s) => s.village)
  const buildings = useGameStore((s) => s.buildings)
  const setBuildMode = (type: string) => useGameStore.setState({ buildMode: { type } })
  const close = () => useGameStore.setState({ buildMode: null })
  const [cat, setCat] = useState<BuildingCategory>('defense')

  if (!village) return null
  const th = village.town_hall_level

  const countOf = (type: string) => buildings.filter((b) => b.type === type).length
  const canAfford = (type: string, level: number) => {
    const def = BUILDINGS[type]
    if (!def.costResource) return true
    const cost = buildingCost(def, level)
    if (def.costResource === 'gold') return village.gold >= cost
    if (def.costResource === 'elixir') return village.elixir >= cost
    return village.gems >= cost
  }

  const list = Object.values(BUILDINGS).filter((b) => b.category === cat && b.type !== 'townhall')

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm" onClick={close}>
      <div className="panel w-full max-w-3xl max-h-[80vh] flex flex-col animate-pop" onClick={(e) => e.stopPropagation()}>
        {/* 头部 */}
        <div className="flex items-center justify-between border-b-2 border-wood-dark/60 px-5 py-3">
          <h2 className="font-display text-xl font-bold text-gold flex items-center gap-2">
            <Hammer size={20} /> 商店 · 建造
          </h2>
          <button onClick={close} className="btn-ghost !p-2"><X size={18} /></button>
        </div>

        {/* 分类标签 */}
        <div className="flex gap-1 overflow-x-auto px-3 pt-3">
          {(['defense', 'resource', 'military', 'other'] as BuildingCategory[]).map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={`btn !px-3 !py-1.5 text-xs whitespace-nowrap ${cat === c ? 'btn-gold' : 'btn-ghost'}`}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>

        {/* 建筑列表 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 overflow-y-auto">
          {list.map((def) => {
            const cnt = countOf(def.type)
            const locked = th < def.unlockTH
            const maxed = cnt >= def.maxCount
            const cost = buildingCost(def, 1)
            const afford = canAfford(def.type, 1)
            const time = buildSeconds(def, 1)
            const disabled = locked || maxed || !afford

            return (
              <div key={def.type}
                className={`relative flex items-center gap-3 rounded-xl border-2 p-3 transition-all
                  ${disabled ? 'border-wood-dark/40 bg-black/30 opacity-70' : 'border-wood-dark/60 bg-black/40 hover:border-gold/60 hover:bg-black/50'}`}>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-wood to-wood-dark border border-wood-dark/60 text-2xl">
                  {BUILDING_EMOJI[def.type] ?? '🏠'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-parchment">{def.name}</span>
                    <span className="text-xs text-parchment/50">{cnt}/{def.maxCount}</span>
                  </div>
                  <p className="truncate text-xs text-parchment/60">{def.description}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs font-semibold">
                    {def.costResource ? (
                      <span className={`flex items-center gap-1 ${afford ? 'text-parchment' : 'text-red-400'}`}>
                        <ResIcon kind={def.costResource} /> {cost.toLocaleString()}
                      </span>
                    ) : <span className="text-parchment/50">免费</span>}
                    <span className="flex items-center gap-1 text-parchment/70"><Clock size={12} /> {fmtTime(time)}</span>
                  </div>
                </div>
                <div className="shrink-0">
                  {locked ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-parchment/40"><Lock size={12} /> TH{def.unlockTH}</span>
                  ) : maxed ? (
                    <span className="text-xs font-semibold text-parchment/40">已满</span>
                  ) : (
                    <button onClick={() => { setBuildMode(def.type); close() }}
                      className={`btn !px-3 !py-1.5 text-xs ${afford ? 'btn-gold' : 'btn-ghost opacity-50 cursor-not-allowed'}`}
                      disabled={!afford}>
                      建造
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const BUILDING_EMOJI: Record<string, string> = {
  townhall: '🏛️',
  builderhut: '⚒️',
  goldmine: '⛏️',
  elixircollector: '⚗️',
  goldstorage: '🏦',
  elixirstorage: '🛢️',
  cannon: '💣',
  archertower: '🏹',
  mortar: '🎯',
  wizardtower: '🔮',
  airdefense: '🚀',
  barracks: '⚔️',
  armycamp: '⛺',
  laboratory: '🔬',
  wall: '🧱',
}
