import { useEffect, useState } from 'react'
import { X, ArrowUpCircle, Move, Heart, Crosshair, Clock, Coins, Droplet, Gem, Zap, Info } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import {
  BUILDINGS, buildingCost, buildSeconds, buildingHp, buildingDps, buildingProduction,
  buildingStorage, buildingHousing, thUpgradeCost, thUpgradeSeconds, type ResourceKind,
} from '@shared/gameData'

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

function fmtRemain(completeAt: string | null): string {
  if (!completeAt) return ''
  const remain = Math.max(0, (new Date(completeAt).getTime() - Date.now()) / 1000)
  if (remain <= 0) return '即将完成'
  if (remain < 60) return `${Math.ceil(remain)}秒`
  const m = Math.floor(remain / 60)
  const s = Math.floor(remain % 60)
  if (m < 60) return s ? `${m}分${s}秒` : `${m}分`
  const h = Math.floor(m / 60)
  return `${h}时${m % 60}分`
}

export default function BuildingPanel() {
  const selectedId = useGameStore((s) => s.selectedBuildingId)
  const buildings = useGameStore((s) => s.buildings)
  const village = useGameStore((s) => s.village)
  const upgradeBuilding = useGameStore((s) => s.upgradeBuilding)
  const startMove = useGameStore((s) => s.startMove)
  const selectBuilding = useGameStore((s) => s.selectBuilding)
  const loadVillage = useGameStore((s) => s.loadVillage)

  const [, force] = useState(0)
  useEffect(() => {
    if (!selectedId) return
    const t = setInterval(() => force((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [selectedId])

  if (!selectedId || !village) return null
  const b = buildings.find((x) => x.id === selectedId)
  if (!b) return null

  const def = BUILDINGS[b.type]
  if (!def) return null

  const isBusy = b.state === 'constructing' || b.state === 'upgrading'
  const isTH = b.type === 'townhall'
  const nextLevel = b.level + 1
  const maxed = b.level >= def.maxLevel
  const upgradeCost = isTH ? thUpgradeCost(nextLevel) : buildingCost(def, nextLevel)
  const upgradeTime = isTH ? thUpgradeSeconds(nextLevel) : buildSeconds(def, nextLevel)

  const busy = buildings.filter((x) => x.state !== 'completed').length
  const freeBuilders = village.builder_huts - busy
  const costRes = def.costResource
  const hasRes = !costRes ? true :
    costRes === 'gold' ? village.gold >= upgradeCost :
    costRes === 'elixir' ? village.elixir >= upgradeCost : village.gems >= upgradeCost

  const canUpgrade = !isBusy && !maxed && freeBuilders > 0 && hasRes && !def.isWall
  const canMove = !isBusy

  const hp = buildingHp(def, b.level)
  const dps = buildingDps(def, b.level)
  const prod = buildingProduction(def, b.level)
  const stor = buildingStorage(def, b.level)
  const housing = buildingHousing(def, b.level)

  const doUpgrade = async () => {
    await upgradeBuilding(b.id)
    selectBuilding(null)
  }

  return (
    <div className="panel pointer-events-auto absolute bottom-4 left-1/2 z-30 w-[92%] max-w-sm -translate-x-1/2 animate-pop">
      <div className="flex items-center justify-between border-b-2 border-wood-dark/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xl">{BUILDING_EMOJI[b.type] ?? '🏠'}</span>
          <div>
            <h3 className="font-display text-base font-bold text-gold leading-tight">{def.name}</h3>
            <span className="text-xs text-parchment/60">等级 {b.level}{maxed ? ' (满级)' : ''}</span>
          </div>
        </div>
        <button onClick={() => selectBuilding(null)} className="btn-ghost !p-1.5"><X size={16} /></button>
      </div>

      <div className="px-4 py-3 space-y-2">
        {/* 建造/升级进度 */}
        {isBusy && (
          <div className="rounded-lg bg-black/40 border border-wood-dark/50 p-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-gold">
              <Clock size={14} className="animate-pulse" />
              {b.state === 'constructing' ? '建造中' : '升级中'} · {fmtRemain(b.complete_at)}
            </div>
            <p className="mt-1 text-xs text-parchment/50">完成后自动结算，可刷新查看</p>
            <button onClick={() => loadVillage()} className="btn-ghost !py-1 !px-2 mt-2 text-xs">刷新</button>
          </div>
        )}

        {/* 属性 */}
        {!isBusy && (
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <Stat icon={<Heart size={12} className="text-red-400" />} label="生命" value={hp.toLocaleString()} />
            {dps > 0 && <Stat icon={<Crosshair size={12} className="text-orange-400" />} label="伤害/秒" value={dps.toString()} />}
            {prod > 0 && <Stat icon={<ResIcon kind={def.produces!} size={12} />} label="产出/秒" value={prod.toString()} />}
            {stor > 0 && <Stat icon={<ResIcon kind={def.storage!} size={12} />} label="容量" value={stor.toLocaleString()} />}
            {housing > 0 && <Stat icon={<Info size={12} className="text-blue-300" />} label="人口" value={housing.toString()} />}
            {def.range && <Stat icon={<Zap size={12} className="text-yellow-400" />} label="射程" value={def.range.toString()} />}
          </div>
        )}

        <p className="text-xs text-parchment/60 leading-relaxed">{def.description}</p>

        {/* 操作按钮 */}
        {!isBusy && (
          <div className="flex gap-2 pt-1">
            {!maxed && !def.isWall && (
              <button onClick={doUpgrade} disabled={!canUpgrade}
                className="btn flex-1 !py-2 text-xs disabled:opacity-50 disabled:cursor-not-allowed btn-gold">
                <ArrowUpCircle size={14} /> 升级
              </button>
            )}
            {canMove && (
              <button onClick={() => startMove(b.id)} className="btn-ghost flex-1 !py-2 text-xs">
                <Move size={14} /> 移动
              </button>
            )}
          </div>
        )}

        {/* 升级消耗提示 */}
        {!isBusy && !maxed && !def.isWall && (
          <div className="flex items-center justify-center gap-3 text-xs font-semibold pt-0.5">
            {costRes ? (
              <span className={`flex items-center gap-1 ${hasRes ? 'text-parchment/70' : 'text-red-400'}`}>
                <ResIcon kind={costRes} size={12} /> {upgradeCost.toLocaleString()}
              </span>
            ) : null}
            <span className="flex items-center gap-1 text-parchment/70"><Clock size={12} /> {fmtTime(upgradeTime)}</span>
            {freeBuilders <= 0 && <span className="text-red-400">无空闲工人</span>}
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-md bg-black/30 px-2 py-1.5">
      {icon}
      <span className="text-parchment/60">{label}</span>
      <span className="ml-auto font-semibold text-parchment">{value}</span>
    </div>
  )
}

const BUILDING_EMOJI: Record<string, string> = {
  townhall: '🏛️', builderhut: '⚒️', goldmine: '⛏️', elixircollector: '⚗️',
  goldstorage: '🏦', elixirstorage: '🛢️', cannon: '💣', archertower: '🏹',
  mortar: '🎯', wizardtower: '🔮', airdefense: '🚀', barracks: '⚔️',
  armycamp: '⛺', laboratory: '🔬', wall: '🧱',
}
