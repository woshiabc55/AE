/**
 * 科技树页 — 按国家浏览载具树、研发、购买
 *
 * 布局：
 * - 顶部：国家选择 + 兵种切换（地面/空中/海军）+ 玩家资产
 * - 中央：科技树节点（按 Rank I-VII 纵向排列）
 * - 右侧：节点详情面板（参数、研发按钮、购买按钮）
 */

import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Coins, Crown, Lock, CheckCircle2, FlaskConical, ShoppingCart,
  ChevronRight, Star, Shield, Zap,
} from 'lucide-react'
import { usePlayerStore, NATION_NAMES, CLASS_NAMES } from '../store/usePlayerStore'
import {
  VEHICLE_MAP,
  vehiclesByNation,
  getTechTreeNodes,
  canResearch,
  ALL_NATIONS,
  type Nation,
  type Branch,
  type VehicleDefinition,
} from '@engine/index'

/** 时代显示名 */
const ERA_NAMES: Record<string, string> = {
  ww2: '二战',
  cold_war: '冷战',
  modern: '现代',
}

/** 兵种显示 */
const BRANCH_NAMES: Record<Branch, string> = {
  ground: '陆军',
  air: '空军',
  naval: '海军',
}

/** 国家颜色 */
const NATION_COLORS: Record<Nation, string> = {
  usa: '#3b82f6', germany: '#9ca3af', ussr: '#dc2626', britain: '#16a34a',
  japan: '#e11d48', china: '#facc15', france: '#7c3aed', italy: '#10b981',
  sweden: '#0ea5e9', israel: '#0d9488',
}

/** Rank 显示 */
const RANK_NAMES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

/** 简化的载具缩略图 */
function VehicleThumb({ color }: { color: string }) {
  return (
    <svg viewBox="-50 -40 100 80" className="w-full h-full">
      <rect x={-16} y={-10} width="32" height="20" fill={color} opacity="0.85" stroke="#0a0c0e" strokeWidth="0.6" />
      <rect x="0" y="-1" width="22" height="2" fill="#3a4046" />
      <circle cx="0" cy="0" r="9" fill={color} stroke="#0a0c0e" strokeWidth="0.6" />
      <rect x={-17} y={-13} width="34" height="3" fill="#0a0c0e" />
      <rect x={-17} y={10} width="34" height="3" fill="#0a0c0e" />
    </svg>
  )
}

/** 节点状态 */
function getNodeStatus(
  def: VehicleDefinition,
  owned: string[],
  researched: string[],
  rp: Record<string, number>,
): 'owned' | 'researched' | 'researchable' | 'locked' | 'inprogress' {
  if (owned.includes(def.id)) return 'owned'
  if (researched.includes(def.id)) return 'researched'
  // 检查前置条件
  if (!canResearch(def.id, new Set(researched))) return 'locked'
  const cur = rp[def.id] ?? 0
  if (cur >= def.cost.rp) return 'researched' // 已满但未确认研发
  if (cur > 0) return 'inprogress'
  return 'researchable'
}

export default function TechTree() {
  const { nation: nationParam } = useParams<{ nation: string }>()
  const navigate = useNavigate()

  const profile = usePlayerStore((s) => s.profile)
  const ownedVehicles = usePlayerStore((s) => s.ownedVehicles)
  const researchedVehicles = usePlayerStore((s) => s.researchedVehicles)
  const researchVehicle = usePlayerStore((s) => s.researchVehicle)
  const purchaseVehicle = usePlayerStore((s) => s.purchaseVehicle)

  const validNation = (ALL_NATIONS as string[]).includes(nationParam ?? '')
    ? (nationParam as Nation)
    : 'usa'

  const [selectedNation, setSelectedNation] = useState<Nation>(validNation)
  const [branch, setBranch] = useState<Branch>('ground')
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null)

  // 当前国家当前兵种的载具
  const nodes = useMemo(() => {
    return getTechTreeNodes(selectedNation, branch)
  }, [selectedNation, branch])

  // 按 Rank 分组
  const nodesByRank = useMemo(() => {
    const groups: Record<number, VehicleDefinition[]> = {}
    for (const n of nodes) {
      if (!groups[n.rank]) groups[n.rank] = []
      groups[n.rank].push(n)
    }
    return groups
  }, [nodes])

  // 选中的载具
  const selectedDef = selectedVehicle ? VEHICLE_MAP[selectedVehicle] : null
  const selectedStatus = selectedDef
    ? getNodeStatus(selectedDef, ownedVehicles, researchedVehicles, profile.researchPoints)
    : null

  const handleResearch = (id: string) => {
    researchVehicle(id)
  }
  const handlePurchase = (id: string) => {
    purchaseVehicle(id)
  }

  // 切换国家时清空选中
  const switchNation = (n: Nation) => {
    setSelectedNation(n)
    setSelectedVehicle(null)
    navigate(`/techtree/${n}`, { replace: true })
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-hangar flex flex-col">
      {/* 顶部 */}
      <header className="panel-metal border-b border-olive px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/hangar')}
            className="btn-metal px-3 py-1.5 text-xs font-display tracking-wide text-steel-100 flex items-center gap-1"
          >
            <ArrowLeft size={12} /> 机库
          </button>
          <div className="font-display text-xl tracking-widest text-warn">科技树 · {NATION_NAMES[selectedNation]}</div>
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
        </div>
      </header>

      {/* 国家选择条 */}
      <div className="panel-rivet border-b border-olive px-3 py-1.5 flex items-center gap-2">
        <span className="text-[10px] text-steel-500 font-display tracking-wider mr-1">国家</span>
        {ALL_NATIONS.map((n) => {
          const count = vehiclesByNation(n).length
          const owned = vehiclesByNation(n).filter((v) => ownedVehicles.includes(v.id)).length
          return (
            <button
              key={n}
              onClick={() => switchNation(n)}
              className={`px-2.5 py-1 text-xs font-display tracking-wide transition-all flex items-center gap-1.5 ${
                selectedNation === n
                  ? 'bg-olive text-steel-50 shadow-inset-metal'
                  : 'text-steel-400 hover:text-steel-200 hover:bg-steel-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: NATION_COLORS[n] }} />
              {NATION_NAMES[n]}
              <span className="text-[9px] text-steel-500 font-mono">{owned}/{count}</span>
            </button>
          )
        })}
      </div>

      {/* 兵种切换 */}
      <div className="panel-rivet border-b border-olive px-3 py-1 flex items-center gap-1">
        <span className="text-[10px] text-steel-500 font-display tracking-wider mr-1">兵种</span>
        {(['ground', 'air', 'naval'] as Branch[]).map((b) => (
          <button
            key={b}
            onClick={() => { setBranch(b); setSelectedVehicle(null) }}
            className={`px-3 py-1 text-xs font-display tracking-wide transition-all ${
              branch === b
                ? 'bg-olive text-steel-50 shadow-inset-metal'
                : 'text-steel-400 hover:text-steel-200 hover:bg-steel-700'
            }`}
          >
            {BRANCH_NAMES[b]}
          </button>
        ))}
        <div className="ml-auto text-[10px] text-steel-500 font-mono">
          共 {nodes.length} 辆 · 已拥有 {nodes.filter((n) => ownedVehicles.includes(n.id)).length}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 中央科技树 */}
        <main className="flex-1 overflow-auto p-4 grid-bg">
          {nodes.length === 0 && (
            <div className="h-full flex items-center justify-center text-steel-500 text-sm">
              此国家暂无 {BRANCH_NAMES[branch]} 载具数据
            </div>
          )}

          <div className="space-y-6 min-w-max">
            {Object.entries(nodesByRank)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([rankStr, list]) => {
                const rank = Number(rankStr)
                return (
                  <div key={rank} className="flex items-start gap-3">
                    {/* Rank 标识 */}
                    <div className="sticky left-0 w-16 flex flex-col items-center justify-center pt-8 panel-rivet">
                      <div className="text-[10px] text-steel-500 font-display tracking-widest">RANK</div>
                      <div className="font-display text-3xl text-warn text-glow">{RANK_NAMES[rank - 1]}</div>
                    </div>

                    {/* 该 Rank 的载具节点 */}
                    <div className="flex gap-3 flex-wrap">
                      {list.map((def) => {
                        const status = getNodeStatus(def, ownedVehicles, researchedVehicles, profile.researchPoints)
                        const isSel = selectedVehicle === def.id
                        const rp = profile.researchPoints[def.id] ?? 0
                        const rpPct = Math.min(100, (rp / def.cost.rp) * 100)
                        return (
                          <button
                            key={def.id}
                            onClick={() => setSelectedVehicle(def.id)}
                            onDoubleClick={() => navigate(`/vehicle/${def.id}`)}
                            className={`relative w-44 panel-rivet p-2 transition-all ${
                              isSel ? 'border-warn border-2' : 'border-olive hover:border-olive-light'
                            } ${
                              status === 'locked' ? 'opacity-40' : ''
                            }`}
                          >
                            {/* 状态角标 */}
                            <div className="absolute top-1 right-1">
                              {status === 'owned' && <CheckCircle2 size={14} className="text-armor" />}
                              {status === 'locked' && <Lock size={12} className="text-steel-500" />}
                              {(status === 'researchable' || status === 'inprogress') && (
                                <FlaskConical size={12} className="text-ammo" />
                              )}
                            </div>

                            {/* 缩略图 */}
                            <div className="w-full h-16 mb-1.5 flex items-center justify-center">
                              <VehicleThumb color={NATION_COLORS[def.nation]} />
                            </div>

                            {/* 名称 */}
                            <div className="font-display text-xs text-steel-100 truncate" title={def.name}>
                              {def.name}
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-steel-400">
                              <span className="font-mono text-br">BR {def.battleRating.toFixed(1)}</span>
                              <span>{CLASS_NAMES[def.type]}</span>
                            </div>

                            {/* 研发进度 */}
                            {(status === 'inprogress' || status === 'researchable') && (
                              <div className="mt-1">
                                <div className="h-1 bg-steel-800">
                                  <div
                                    className="h-full bg-ammo transition-all"
                                    style={{ width: `${rpPct}%` }}
                                  />
                                </div>
                                <div className="text-[9px] font-mono text-steel-500 mt-0.5">
                                  {rp.toLocaleString()} / {def.cost.rp.toLocaleString()}
                                </div>
                              </div>
                            )}

                            {/* 已购 */}
                            {status === 'owned' && (
                              <div className="mt-1 text-[9px] font-mono text-armor text-center">已拥有</div>
                            )}

                            {/* 已研发未购 */}
                            {status === 'researched' && (
                              <div className="mt-1 text-[9px] font-mono text-ammo text-center">待购买 {def.cost.sl.toLocaleString()} SL</div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
          </div>
        </main>

        {/* 右侧：节点详情 */}
        <aside className="w-80 panel-rivet border-l border-olive flex flex-col overflow-y-auto">
          {!selectedDef ? (
            <div className="flex-1 flex flex-col items-center justify-center text-steel-500 text-sm p-6 text-center">
              <Star size={32} className="mb-3 opacity-30" />
              <div>点击左侧载具节点</div>
              <div className="text-xs mt-1 text-steel-600">查看参数 · 研发 · 购买</div>
            </div>
          ) : (
            <>
              {/* 标题 */}
              <div className="p-3 border-b border-olive">
                <div className="text-[10px] text-steel-500 font-display tracking-widest">
                  {NATION_NAMES[selectedDef.nation]} · {ERA_NAMES[selectedDef.era]} · Rank {RANK_NAMES[selectedDef.rank - 1]}
                </div>
                <div className="font-display text-xl text-steel-50 mt-0.5">{selectedDef.name}</div>
                <div className="flex items-center gap-2 mt-1 text-xs">
                  <span className="px-1.5 py-0.5 bg-br/20 text-br font-mono">BR {selectedDef.battleRating.toFixed(1)}</span>
                  <span className="text-steel-300">{CLASS_NAMES[selectedDef.type]}</span>
                  {selectedDef.premium && <span className="text-ammo">高级</span>}
                </div>
              </div>

              {/* 缩略图 */}
              <div className="p-3 border-b border-olive">
                <div className="w-full h-32 panel-metal flex items-center justify-center">
                  <VehicleThumb color={NATION_COLORS[selectedDef.nation]} />
                </div>
              </div>

              {/* 关键参数 */}
              <div className="p-3 border-b border-olive">
                <div className="text-[10px] text-steel-500 font-display tracking-widest mb-2 flex items-center gap-1">
                  <Shield size={10} /> 装甲（车体）
                </div>
                <div className="grid grid-cols-3 gap-1 text-xs">
                  {(['front', 'side', 'rear'] as const).map((s) => {
                    const p = selectedDef.hull[s][0]
                    return (
                      <div key={s} className="text-center bg-steel-800/50 p-1.5">
                        <div className="text-steel-500 text-[9px]">{s === 'front' ? '正面' : s === 'side' ? '侧面' : '后面'}</div>
                        <div className="font-mono text-armor">{p.thickness}<span className="text-[9px] text-steel-500">mm/{p.angle}°</span></div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="p-3 border-b border-olive">
                <div className="text-[10px] text-steel-500 font-display tracking-widest mb-2 flex items-center gap-1">
                  <Zap size={10} /> 机动
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-steel-400">极速</span>
                    <span className="font-mono text-steel-100">{selectedDef.mobility.maxSpeed} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-steel-400">马力</span>
                    <span className="font-mono text-steel-100">{selectedDef.mobility.horsepower} hp</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-steel-400">吨马力</span>
                    <span className="font-mono text-steel-100">{selectedDef.mobility.powerToWeight.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-steel-400">炮塔转速</span>
                    <span className="font-mono text-steel-100">{selectedDef.mobility.turretTraverse}°/s</span>
                  </div>
                </div>
              </div>

              <div className="p-3 border-b border-olive">
                <div className="text-[10px] text-steel-500 font-display tracking-widest mb-2">武器</div>
                {selectedDef.armament.map((a, i) => (
                  <div key={i} className="mb-1">
                    <div className="font-mono text-xs text-armor">{a.name}</div>
                    <div className="text-[10px] text-steel-400">
                      {a.caliber}mm · 装填 {a.reload}s · {a.shells.length} 种弹
                    </div>
                  </div>
                ))}
                <div className="text-[10px] text-steel-500 mt-1">乘员 {selectedDef.crew.length} 人 · 质量 {selectedDef.mass}t</div>
              </div>

              {/* 成本 */}
              <div className="p-3 border-b border-olive">
                <div className="text-[10px] text-steel-500 font-display tracking-widest mb-2">成本</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-steel-800/50 p-2 text-center">
                    <div className="text-steel-500 text-[9px]">研发 RP</div>
                    <div className="font-mono text-br">{selectedDef.cost.rp.toLocaleString()}</div>
                  </div>
                  <div className="bg-steel-800/50 p-2 text-center">
                    <div className="text-steel-500 text-[9px]">购买 SL</div>
                    <div className="font-mono text-ammo">{selectedDef.cost.sl.toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* 前置载具 */}
              {selectedDef.prerequisites.length > 0 && (
                <div className="p-3 border-b border-olive">
                  <div className="text-[10px] text-steel-500 font-display tracking-widest mb-2">前置载具</div>
                  {selectedDef.prerequisites.map((pid) => {
                    const pre = VEHICLE_MAP[pid]
                    const preOwned = pre && ownedVehicles.includes(pid)
                    return (
                      <button
                        key={pid}
                        onClick={() => setSelectedVehicle(pid)}
                        className="w-full flex items-center justify-between text-xs py-1 hover:bg-steel-700/30 px-1"
                      >
                        <span className={preOwned ? 'text-armor' : 'text-steel-400'}>
                          {preOwned ? '✓ ' : '🔒 '}{pre?.name ?? pid}
                        </span>
                        <ChevronRight size={10} className="text-steel-600" />
                      </button>
                    )
                  })}
                </div>
              )}

              {/* 操作按钮 */}
              <div className="p-3 mt-auto space-y-2">
                {selectedStatus === 'locked' && (
                  <div className="text-center text-xs text-steel-500 py-3">
                    <Lock size={20} className="mx-auto mb-1 opacity-50" />
                    需先研发前置载具
                  </div>
                )}

                {selectedStatus === 'inprogress' && (
                  <div className="text-center text-xs text-steel-400 py-2">
                    研发中 {profile.researchPoints[selectedDef.id]?.toLocaleString() ?? 0} / {selectedDef.cost.rp.toLocaleString()} RP
                    <div className="text-[10px] text-steel-600 mt-1">多打几场战斗即可完成研发</div>
                  </div>
                )}

                {(selectedStatus === 'researchable' || selectedStatus === 'inprogress') && (
                  <button
                    onClick={() => handleResearch(selectedDef.id)}
                    disabled={(profile.researchPoints[selectedDef.id] ?? 0) < selectedDef.cost.rp}
                    className="btn-metal w-full py-2 text-xs font-display tracking-wide text-steel-100 flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <FlaskConical size={12} /> 完成研发
                  </button>
                )}

                {selectedStatus === 'researched' && (
                  <>
                    <button
                      onClick={() => handlePurchase(selectedDef.id)}
                      disabled={profile.silverLions < selectedDef.cost.sl}
                      className="btn-metal w-full py-2 text-xs font-display tracking-wide text-armor flex items-center justify-center gap-1.5 disabled:opacity-40"
                    >
                      <ShoppingCart size={12} /> 购买 ({selectedDef.cost.sl.toLocaleString()} SL)
                    </button>
                    {profile.silverLions < selectedDef.cost.sl && (
                      <div className="text-[10px] text-damage text-center">银狮不足</div>
                    )}
                  </>
                )}

                {selectedStatus === 'owned' && (
                  <div className="text-center text-xs text-armor py-3 flex items-center justify-center gap-1">
                    <CheckCircle2 size={14} /> 已拥有此载具
                  </div>
                )}

                <button
                  onClick={() => navigate(`/vehicle/${selectedDef.id}`)}
                  className="btn-metal w-full py-2 text-xs font-display tracking-wide text-steel-100 flex items-center justify-center gap-1.5"
                >
                  查看详细参数 <ChevronRight size={12} />
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
