/**
 * 机库主页 — 载具展示、出击队列、玩家档案、战斗入口
 *
 * 布局：
 * - 顶部：玩家档案（银狮/金鹰/总计 BR）
 * - 中央：当前载具展示台（俯视 2D + 关键参数卡）
 * - 右侧：出击队列 5 槽 + 战斗模式 + 进入战斗按钮
 * - 底部：国家选择 + 已拥有载具列表 + 科技树入口
 */

import { useState, useMemo, useId } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Coins, Crown, Crosshair, GitCompareArrows, Plus, X, ChevronRight, Wrench,
  Truck, Shield, Gauge, Users, Zap, Map as MapIcon, ArrowRight,
} from 'lucide-react'
import { usePlayerStore, NATION_NAMES, CLASS_NAMES } from '../store/usePlayerStore'
import {
  VEHICLE_MAP,
  lineupBattleRating,
  matchBracket,
  ALL_NATIONS,
  type Nation,
  type VehicleDefinition,
} from '@engine/index'

/** 国家颜色 */
const NATION_COLORS: Record<Nation, string> = {
  usa: '#3b82f6',
  germany: '#9ca3af',
  ussr: '#dc2626',
  britain: '#16a34a',
  japan: '#e11d48',
  china: '#facc15',
  france: '#7c3aed',
  italy: '#10b981',
  sweden: '#0ea5e9',
  israel: '#0d9488',
}

/** 时代显示名 */
const ERA_NAMES: Record<string, string> = {
  ww2: '二战',
  cold_war: '冷战',
  modern: '现代',
}

/** 战斗模式 */
type BattleMode = 'arcade' | 'realistic' | 'simulator'
const MODE_NAMES: Record<BattleMode, string> = {
  arcade: '街机',
  realistic: '现实',
  simulator: '模拟',
}

/** 载具 2D 俯视 SVG（简化的坦克轮廓） */
function VehicleSprite({ def, color }: { def: VehicleDefinition; color: string }) {
  const isModern = def.era === 'modern'
  const turretR = isModern ? 14 : 11
  const barrelLen = isModern ? 32 : 26
  const bodyW = isModern ? 36 : 32
  const bodyH = isModern ? 22 : 20
  const gid = useId().replace(/[:]/g, '')

  return (
    <svg viewBox="-50 -40 100 80" className="w-full h-full">
      <defs>
        <radialGradient id={`g-${gid}`} cx="50%" cy="40%">
          <stop offset="0%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.65" />
        </radialGradient>
      </defs>
      {/* 履带阴影 */}
      <rect x={-bodyW / 2 - 1.5} y={-bodyH / 2 - 3} width={bodyW + 3} height="4" fill="#0a0c0e" />
      <rect x={-bodyW / 2 - 1.5} y={bodyH / 2 - 1} width={bodyW + 3} height="4" fill="#0a0c0e" />
      {/* 履带纹路 */}
      {Array.from({ length: Math.floor(bodyW / 4) }).map((_, i) => (
        <g key={i}>
          <rect x={-bodyW / 2 + i * 4} y={-bodyH / 2 - 3} width="2" height="4" fill="#1d2024" />
          <rect x={-bodyW / 2 + i * 4} y={bodyH / 2 - 1} width="2" height="4" fill="#1d2024" />
        </g>
      ))}
      {/* 车体 */}
      <rect
        x={-bodyW / 2} y={-bodyH / 2} width={bodyW} height={bodyH}
        fill={`url(#g-${gid})`} stroke="#0a0c0e" strokeWidth="0.8"
      />
      {/* 车体细节（散热格栅） */}
      <rect x={bodyW / 2 - 4} y={-bodyH / 2 + 2} width="3" height={bodyH - 4} fill="#0a0c0e" opacity="0.5" />
      {/* 炮管 */}
      <rect x="0" y="-1.5" width={barrelLen} height="3" fill="#3a4046" stroke="#0a0c0e" strokeWidth="0.4" />
      <rect x={barrelLen - 3} y="-2" width="4" height="4" fill="#2b2f33" />
      {/* 炮塔 */}
      <circle cx="0" cy="0" r={turretR} fill={color} stroke="#0a0c0e" strokeWidth="0.8" />
      <circle cx="0" cy="0" r={turretR - 2} fill="none" stroke="#0a0c0e" strokeWidth="0.4" opacity="0.5" />
      {/* 车长指挥塔 */}
      <circle cx="-3" cy="-3" r="3" fill={color} stroke="#0a0c0e" strokeWidth="0.5" />
      {/* 高光 */}
      <ellipse cx="-4" cy="-4" rx={turretR * 0.5} ry={turretR * 0.3} fill="#fff" opacity="0.15" />
    </svg>
  )
}

/** 装甲等效厚度计算（LoS） */
function los(thickness: number, angle: number): number {
  return Math.round(thickness / Math.max(0.1, Math.cos((angle * Math.PI) / 180)))
}

/** 信息条 */
function StatRow({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent?: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-steel-700/50">
      <div className="flex items-center gap-2 text-steel-300 text-sm">
        <span className="text-steel-400">{icon}</span>
        <span>{label}</span>
      </div>
      <span className={`font-mono text-sm ${accent ?? 'text-steel-100'}`}>{value}</span>
    </div>
  )
}

/** 装甲板可视化 */
function ArmorDiagram({ def }: { def: VehicleDefinition }) {
  const sides: Array<{ key: 'front' | 'side' | 'rear'; label: string }> = [
    { key: 'front', label: '正面' },
    { key: 'side', label: '侧面' },
    { key: 'rear', label: '后面' },
  ]
  return (
    <div className="grid grid-cols-3 gap-2 text-xs">
      {sides.map((s) => {
        const plate = def.hull[s.key][0]
        const losVal = los(plate.thickness, plate.angle)
        return (
          <div key={s.key} className="panel-rivet p-2">
            <div className="text-steel-400 text-[10px] font-display tracking-wider">{s.label}</div>
            <div className="font-mono text-armor text-base">{losVal}<span className="text-steel-500 text-[10px]">mm</span></div>
            <div className="text-steel-500 text-[10px]">{plate.thickness}mm@{plate.angle}°</div>
          </div>
        )
      })}
    </div>
  )
}

export default function Hangar() {
  const navigate = useNavigate()
  const profile = usePlayerStore((s) => s.profile)
  const lineup = usePlayerStore((s) => s.lineup)
  const ownedVehicles = usePlayerStore((s) => s.ownedVehicles)
  const researchedVehicles = usePlayerStore((s) => s.researchedVehicles)
  const addToLineup = usePlayerStore((s) => s.addToLineup)
  const removeFromLineup = usePlayerStore((s) => s.removeFromLineup)
  const setLineup = usePlayerStore((s) => s.setLineup)

  const [selectedNation, setSelectedNation] = useState<Nation>('usa')
  const [selectedOwned, setSelectedOwned] = useState<string>(lineup[0] ?? ownedVehicles[0] ?? 'm4_sherman')
  const [mode, setMode] = useState<BattleMode>('arcade')

  // 已拥有载具（按国家过滤）
  const ownedByNation = useMemo(() => {
    return ownedVehicles
      .map((id) => VEHICLE_MAP[id])
      .filter(Boolean)
      .filter((v) => v.nation === selectedNation)
      .sort((a, b) => a.rank - b.rank || a.battleRating - b.battleRating)
  }, [ownedVehicles, selectedNation])

  // 当前展示的载具
  const currentDef = VEHICLE_MAP[selectedOwned] ?? VEHICLE_MAP['m4_sherman']
  const lineupBR = lineupBattleRating(lineup, mode)
  const bracket = matchBracket(lineupBR)
  const ownedCount = ownedVehicles.length

  return (
    <div className="h-screen w-screen overflow-hidden bg-hangar flex flex-col">
      {/* 顶部状态条 */}
      <header className="panel-metal border-b border-olive px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="font-display text-2xl tracking-widest text-warn text-glow">钢铁洪流</div>
          <div className="text-xs text-steel-400 font-body">WAR THUNDER · 钢铁洪流</div>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-1.5">
            <Coins size={14} className="text-steel-300" />
            <span className="font-mono text-steel-100">{profile.silverLions.toLocaleString()}</span>
            <span className="text-steel-500 text-xs">SL</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Crown size={14} className="text-ammo" />
            <span className="font-mono text-ammo">{profile.goldenEagles}</span>
            <span className="text-steel-500 text-xs">GE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Crosshair size={14} className="text-br" />
            <span className="font-mono text-br">{ownedCount}</span>
            <span className="text-steel-500 text-xs">载具</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* 左侧：国家选择 + 载具列表 */}
        <aside className="w-64 panel-rivet border-r border-olive flex flex-col">
          <div className="px-3 py-2 border-b border-olive">
            <h3 className="font-display text-sm tracking-widest text-warn">国家</h3>
          </div>
          <div className="grid grid-cols-5 gap-0.5 p-1.5 border-b border-olive">
            {ALL_NATIONS.map((n) => (
              <button
                key={n}
                onClick={() => setSelectedNation(n)}
                className={`px-1 py-1.5 text-[10px] font-display tracking-wide transition-all ${
                  selectedNation === n
                    ? 'bg-olive text-steel-50 shadow-inset-metal'
                    : 'text-steel-400 hover:text-steel-200 hover:bg-steel-700'
                }`}
                title={NATION_NAMES[n]}
              >
                {NATION_NAMES[n].slice(0, 2)}
              </button>
            ))}
          </div>
          <div className="px-3 py-2 border-b border-olive flex items-center justify-between">
            <h3 className="font-display text-sm tracking-widest text-warn">{NATION_NAMES[selectedNation]} · 机库</h3>
            <button
              onClick={() => navigate(`/techtree/${selectedNation}`)}
              className="text-[10px] text-olive-light hover:text-armor font-display tracking-wide flex items-center gap-0.5"
            >
              科技树 <ChevronRight size={10} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {ownedByNation.length === 0 && (
              <div className="p-4 text-center text-steel-500 text-xs">
                此国家暂无载具<br />请前往科技树研发
              </div>
            )}
            {ownedByNation.map((v) => {
              const isSel = v.id === selectedOwned
              const inLineup = lineup.includes(v.id)
              const isResearched = researchedVehicles.includes(v.id)
              return (
                <button
                  key={v.id}
                  onClick={() => setSelectedOwned(v.id)}
                  className={`w-full text-left p-2 border-b border-steel-700/30 transition-all flex items-center gap-2 ${
                    isSel ? 'bg-olive/30 border-l-2 border-l-warn' : 'hover:bg-steel-700/30 border-l-2 border-l-transparent'
                  }`}
                >
                  <div className="w-12 h-8 flex-shrink-0 flex items-center justify-center">
                    <VehicleSprite def={v} color={NATION_COLORS[v.nation]} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-display text-steel-100 truncate">{v.name}</div>
                    <div className="flex items-center gap-1.5 text-[10px] text-steel-400 font-mono">
                      <span className="text-br">BR {v.battleRating.toFixed(1)}</span>
                      <span>·</span>
                      <span>{CLASS_NAMES[v.type]}</span>
                      {inLineup && <span className="text-armor">●</span>}
                      {!isResearched && <span className="text-ammo">研</span>}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        {/* 中央：载具展示台 */}
        <main className="flex-1 flex flex-col bg-battlefield relative scanline">
          {/* 聚光灯效果 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.04) 0%, transparent 50%)',
            }}
          />

          {/* 载具展示区 */}
          <div className="flex-1 flex items-center justify-center relative">
            <div className="relative" style={{ width: '380px', height: '380px' }}>
              {/* 旋转底盘 */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(ellipse at center, rgba(74,82,64,0.15) 0%, transparent 60%)',
                  border: '1px dashed rgba(74,82,64,0.3)',
                }}
              />
              {/* 载具 */}
              <div className="absolute inset-8">
                <VehicleSprite def={currentDef} color={NATION_COLORS[currentDef.nation]} />
              </div>
              {/* 国旗标识 */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 panel-rivet">
                <span className="font-display text-sm tracking-wider text-steel-100">
                  {NATION_NAMES[currentDef.nation]} · {ERA_NAMES[currentDef.era]}
                </span>
              </div>
            </div>
          </div>

          {/* 载具信息卡 */}
          <div className="panel-metal border-t border-olive p-4 grid grid-cols-12 gap-4">
            {/* 名称与基本 */}
            <div className="col-span-4">
              <div className="text-steel-400 text-[10px] font-display tracking-widest mb-0.5">载具</div>
              <div className="font-display text-2xl text-steel-50 tracking-wide">{currentDef.name}</div>
              <div className="flex items-center gap-2 mt-1 text-xs text-steel-300">
                <span className="px-1.5 py-0.5 bg-br/20 text-br font-mono">BR {currentDef.battleRating.toFixed(1)}</span>
                <span className="text-steel-400">{CLASS_NAMES[currentDef.type]}</span>
                <span className="text-steel-500">· Rank {currentDef.rank}</span>
              </div>
              <div className="mt-2 flex gap-1">
                <button
                  onClick={() => navigate(`/vehicle/${currentDef.id}`)}
                  className="btn-metal px-3 py-1.5 text-xs font-display tracking-wide text-steel-100 flex items-center gap-1"
                >
                  <GitCompareArrows size={12} /> 详细参数
                </button>
                <button
                  onClick={() => navigate(`/vehicle/${currentDef.id}`)}
                  className="btn-metal px-3 py-1.5 text-xs font-display tracking-wide text-steel-100 flex items-center gap-1"
                >
                  <Wrench size={12} /> 改装件
                </button>
              </div>
            </div>

            {/* 装甲 */}
            <div className="col-span-3">
              <div className="text-steel-400 text-[10px] font-display tracking-widest mb-1 flex items-center gap-1">
                <Shield size={10} /> 装甲（等效 mm）
              </div>
              <ArmorDiagram def={currentDef} />
            </div>

            {/* 机动 */}
            <div className="col-span-2">
              <div className="text-steel-400 text-[10px] font-display tracking-widest mb-1 flex items-center gap-1">
                <Gauge size={10} /> 机动
              </div>
              <StatRow icon={<Zap size={11} />} label="极速" value={`${currentDef.mobility.maxSpeed} km/h`} />
              <StatRow icon={<Zap size={11} />} label="马力" value={currentDef.mobility.horsepower} />
              <StatRow icon={<Zap size={11} />} label="吨马力" value={currentDef.mobility.powerToWeight.toFixed(1)} />
              <StatRow icon={<Zap size={11} />} label="炮塔转速" value={`${currentDef.mobility.turretTraverse}°/s`} />
            </div>

            {/* 武器 + 乘员 */}
            <div className="col-span-3">
              <div className="text-steel-400 text-[10px] font-display tracking-widest mb-1 flex items-center gap-1">
                <Crosshair size={10} /> 武器 & 乘员
              </div>
              {currentDef.armament.map((a, i) => (
                <div key={i} className="mb-1">
                  <div className="font-mono text-xs text-armor">{a.name}</div>
                  <div className="text-[10px] text-steel-400">
                    口径 {a.caliber}mm · 装填 {a.reload}s · 弹种 {a.shells.length}
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-1 mt-1 text-xs">
                <Users size={11} className="text-steel-400" />
                <span className="text-steel-300">乘员 {currentDef.crew.length} 人</span>
                <span className="text-steel-500">· 质量 {currentDef.mass}t</span>
              </div>
            </div>
          </div>
        </main>

        {/* 右侧：出击队列 */}
        <aside className="w-72 panel-rivet border-l border-olive flex flex-col">
          <div className="px-3 py-2 border-b border-olive">
            <h3 className="font-display text-sm tracking-widest text-warn">出击队列</h3>
          </div>

          {/* 战斗模式 */}
          <div className="p-2 border-b border-olive">
            <div className="grid grid-cols-3 gap-1">
              {(['arcade', 'realistic', 'simulator'] as BattleMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-1.5 text-[11px] font-display tracking-wide transition-all ${
                    mode === m
                      ? 'bg-olive text-steel-50 shadow-inset-metal'
                      : 'text-steel-400 hover:text-steel-200 hover:bg-steel-700'
                  }`}
                >
                  {MODE_NAMES[m]}
                </button>
              ))}
            </div>
          </div>

          {/* 队列 BR 显示 */}
          <div className="p-3 border-b border-olive text-center">
            <div className="text-[10px] text-steel-400 font-display tracking-widest">队列 BR</div>
            <div className="font-mono text-3xl text-br text-glow">{lineupBR.toFixed(1)}</div>
            <div className="text-[10px] text-steel-500 font-mono mt-0.5">
              匹配区间 {bracket.min.toFixed(1)} ~ {bracket.max.toFixed(1)}
            </div>
          </div>

          {/* 队列 5 槽 */}
          <div className="p-2 space-y-1.5">
            {Array.from({ length: 5 }).map((_, i) => {
              const id = lineup[i]
              const def = id ? VEHICLE_MAP[id] : null
              return (
                <div
                  key={i}
                  className={`relative panel-rivet p-1.5 flex items-center gap-2 ${
                    def ? 'border-olive' : 'border-dashed border-steel-700'
                  }`}
                >
                  <div className="text-[10px] font-mono text-steel-500 w-4">{i + 1}.</div>
                  {def ? (
                    <>
                      <div className="w-12 h-8 flex-shrink-0">
                        <VehicleSprite def={def} color={NATION_COLORS[def.nation]} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-display text-steel-100 truncate">{def.name}</div>
                        <div className="text-[10px] font-mono text-br">BR {def.battleRating.toFixed(1)}</div>
                      </div>
                      <button
                        onClick={() => removeFromLineup(id)}
                        className="text-steel-500 hover:text-damage"
                        title="移出队列"
                      >
                        <X size={12} />
                      </button>
                    </>
                  ) : (
                    <div className="flex-1 text-center text-[11px] text-steel-600 py-2">空槽位</div>
                  )}
                </div>
              )
            })}
          </div>

          {/* 加入队列按钮 */}
          <div className="px-2 pb-2">
            <button
              onClick={() => addToLineup(selectedOwned)}
              disabled={lineup.includes(selectedOwned) || lineup.length >= 5}
              className="btn-metal w-full py-1.5 text-xs font-display tracking-wide text-steel-100 flex items-center justify-center gap-1 disabled:opacity-40"
            >
              <Plus size={12} /> 加入队列
            </button>
            {lineup.length > 0 && (
              <button
                onClick={() => setLineup([lineup[0]])}
                className="w-full mt-1 py-1 text-[10px] text-steel-500 hover:text-steel-300 font-display tracking-wide"
              >
                清空除首辆外
              </button>
            )}
          </div>

          {/* 进入战斗 */}
          <div className="mt-auto p-2 border-t border-olive">
            <button
              onClick={() => navigate('/battle')}
              disabled={lineup.length === 0}
              className="btn-danger w-full py-3 font-display text-lg tracking-widest text-white flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Truck size={18} /> 出击！ <ArrowRight size={16} />
            </button>
            <div className="text-center text-[10px] text-steel-500 mt-1">
              {lineup.length === 0 ? '请先配置队列' : `${lineup.length} 辆载具待命`}
            </div>
          </div>
        </aside>
      </div>

      {/* 底部状态栏 */}
      <footer className="panel-metal border-t border-olive px-6 py-1.5 flex items-center justify-between text-[10px] font-mono text-steel-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><MapIcon size={10} /> 东欧平原</span>
          <span className="flex items-center gap-1"><Crosshair size={10} /> 街机模式</span>
          <span className="text-olive-light">提示：左侧选择载具 · 右侧配置队列 · 出击开始战斗</span>
        </div>
        <div className="flex items-center gap-2">
          <span>战争雷霆 · 钢铁洪流 v0.1.0</span>
        </div>
      </footer>
    </div>
  )
}
