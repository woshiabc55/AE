import { useState } from 'react'
import { X, Droplet, Clock, Lock, Swords, Users } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'
import { TROOPS, TROOP_UNLOCK_BY_BARRACKS, armyCapacity, type TroopDef } from '@shared/gameData'

const TROOP_EMOJI: Record<string, string> = {
  barbarian: '🪓', archer: '🏹', giant: '🛡️', goblin: '👹', wizard: '🧙', wallbreaker: '💣',
}

function fmtTime(sec: number): string {
  if (sec < 60) return `${sec}秒`
  const m = Math.floor(sec / 60)
  return `${m}分${sec % 60 ? sec % 60 + '秒' : ''}`
}

export default function TrainMenu() {
  const village = useGameStore((s) => s.village)
  const buildings = useGameStore((s) => s.buildings)
  const troops = useGameStore((s) => s.troops)
  const train = useGameStore((s) => s.train)
  const close = () => useGameStore.setState({ showTrainMenu: false })
  const [counts, setCounts] = useState<Record<string, number>>({})

  if (!village) return null
  const barracks = buildings.filter((b) => b.type === 'barracks')
  const barracksLevel = barracks.length ? Math.max(...barracks.map((b) => b.level)) : 0
  const unlocked = TROOP_UNLOCK_BY_BARRACKS[barracksLevel] ?? []
  const cap = armyCapacity(buildings.map((b) => ({ type: b.type, level: b.level })))
  const used = troops.reduce((s, t) => s + t.count * (TROOPS[t.type]?.housing ?? 1), 0)

  const setCount = (type: string, n: number) => setCounts((c) => ({ ...c, [type]: Math.max(0, n) }))

  const doTrain = async (def: TroopDef) => {
    const n = counts[def.type] ?? 1
    if (n <= 0) return
    await train(def.type, n)
    setCount(def.type, 0)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm" onClick={close}>
      <div className="panel w-full max-w-2xl max-h-[80vh] flex flex-col animate-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b-2 border-wood-dark/60 px-5 py-3">
          <h2 className="font-display text-xl font-bold text-gold flex items-center gap-2">
            <Swords size={20} /> 军队训练
          </h2>
          <button onClick={close} className="btn-ghost !p-2"><X size={18} /></button>
        </div>

        {/* 容量 */}
        <div className="flex items-center gap-2 px-5 py-2 border-b border-wood-dark/40 text-sm">
          <Users size={14} className="text-grass-light" />
          <span className="font-semibold">军队容量</span>
          <span className={used >= cap ? 'text-red-400 font-bold' : 'text-parchment'}>{used} / {cap}</span>
          {barracksLevel === 0 && <span className="ml-auto text-xs text-red-400">需先建造兵营</span>}
        </div>

        <div className="p-4 space-y-2 overflow-y-auto">
          {Object.values(TROOPS).map((def) => {
            const isUnlocked = unlocked.includes(def.type)
            const cnt = troops.find((t) => t.type === def.type)?.count ?? 0
            const afford = village.elixir >= def.cost * (counts[def.type] ?? 1)
            const housingLeft = cap - used
            const maxByHousing = Math.floor(housingLeft / def.housing)
            const canTrain = isUnlocked && afford && maxByHousing > 0 && barracks.length > 0

            return (
              <div key={def.type} className={`flex items-center gap-3 rounded-xl border-2 p-3 ${isUnlocked ? 'border-wood-dark/60 bg-black/40' : 'border-wood-dark/30 bg-black/20 opacity-60'}`}>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-elixir/80 to-elixir/40 border border-elixir/60 text-2xl">
                  {TROOP_EMOJI[def.type] ?? '⚔️'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-parchment">{def.name}</span>
                    <span className="text-xs text-parchment/50">已有 {cnt}</span>
                  </div>
                  <p className="truncate text-xs text-parchment/60">{def.description}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs font-semibold">
                    <span className="flex items-center gap-1 text-elixir"><Droplet size={12} /> {def.cost}</span>
                    <span className="flex items-center gap-1 text-parchment/70"><Clock size={12} /> {fmtTime(def.trainSeconds)}</span>
                    <span className="text-parchment/70">🏠{def.housing}</span>
                  </div>
                </div>
                {!isUnlocked ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-parchment/40"><Lock size={12} /> 兵营 Lv{getUnlockLevel(def.type)}</span>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center rounded-lg bg-black/40 border border-wood-dark/50">
                      <button onClick={() => setCount(def.type, (counts[def.type] ?? 1) - 1)} className="px-2 py-1 text-parchment/70 hover:text-gold">−</button>
                      <input type="number" value={counts[def.type] ?? 1} min={1}
                        onChange={(e) => setCount(def.type, parseInt(e.target.value) || 0)}
                        className="w-10 bg-transparent text-center text-sm font-semibold text-parchment focus:outline-none" />
                      <button onClick={() => setCount(def.type, (counts[def.type] ?? 1) + 1)} className="px-2 py-1 text-parchment/70 hover:text-gold">+</button>
                    </div>
                    <button onClick={() => doTrain(def)} disabled={!canTrain}
                      className={`btn !px-3 !py-1.5 text-xs ${canTrain ? 'btn-gold' : 'btn-ghost opacity-50 cursor-not-allowed'}`}>
                      训练
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function getUnlockLevel(type: string): number {
  for (const lvl of Object.keys(TROOP_UNLOCK_BY_BARRACKS).map(Number).sort((a, b) => a - b)) {
    if (TROOP_UNLOCK_BY_BARRACKS[lvl].includes(type)) return lvl
  }
  return 1
}
