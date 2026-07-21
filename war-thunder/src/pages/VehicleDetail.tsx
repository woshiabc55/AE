/**
 * 载具详情页 — 装甲布局、模块图、武器配置、弹药穿深曲线、改装件
 *
 * 布局：
 * - 顶部：载具标题 + 基本信息卡 + 返回按钮
 * - 中央左：俯视装甲切面图（hover 显示数值）
 * - 中央右：内部模块位置图（12 模块 + 5 乘员）
 * - 弹药穿深曲线（SVG 折线图）
 * - 改装件四类列表
 */

import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Shield, Crosshair, Zap, Users, Wrench, Box, ChevronRight,
} from 'lucide-react'
import { usePlayerStore, NATION_NAMES, CLASS_NAMES } from '../store/usePlayerStore'
import {
  VEHICLE_MAP,
  SHELL_DATABASE,
  defaultModifications,
  type Nation,
  type VehicleDefinition,
  type ShellDefinition,
  type Modification,
} from '@engine/index'

/** 时代 */
const ERA_NAMES: Record<string, string> = {
  ww2: '二战', cold_war: '冷战', modern: '现代',
}

/** 国家颜色 */
const NATION_COLORS: Record<Nation, string> = {
  usa: '#3b82f6', germany: '#9ca3af', ussr: '#dc2626', britain: '#16a34a',
  japan: '#e11d48', china: '#facc15', france: '#7c3aed', italy: '#10b981',
  sweden: '#0ea5e9', israel: '#0d9488',
}

/** 弹种中文名 */
const SHELL_NAMES: Record<string, string> = {
  ap: '穿甲弹 AP', aphe: '穿甲高爆弹 APHE', apc: '被帽穿甲弹 APC', apbc: '弹道穿甲弹 APBC',
  aphebc: '穿甲高爆弹 APHEBC', apcr: '硬芯穿甲弹 APCR', apds: '脱壳穿甲弹 APDS',
  apfsds: '尾翼稳定脱壳穿甲弹 APFSDS', heat: '破甲弹 HEAT', heat_fs: '破甲弹 HEAT-FS',
  he: '高爆弹 HE', hesh: '碎甲弹 HESH', atgm: '反坦克导弹 ATGM',
}

/** 模块中文名 */
const MODULE_NAMES: Record<string, string> = {
  engine: '发动机', transmission: '变速箱', track_left: '左履带', track_right: '右履带',
  turret_ring: '炮塔座圈', gun_barrel: '炮管', breech: '炮闩', ammo_rack: '弹药架',
  fuel_tank: '油箱', commander_optic: '车长镜', gunner_optic: '炮手镜', radio: '电台',
}

/** 乘员中文名 */
const CREW_NAMES: Record<string, string> = {
  commander: '车长', gunner: '炮手', driver: '驾驶员', loader: '装填手', mgunner: '机枪手',
}

/** 装甲材质中文名 */
const MATERIAL_NAMES: Record<string, string> = {
  homogeneous: '均质钢', composite: '复合装甲', era: '反应装甲',
}

/** 视线厚度 LoS */
function los(thickness: number, angle: number): number {
  return Math.round(thickness / Math.max(0.1, Math.cos((angle * Math.PI) / 180)))
}

/** Tab 类型 */
type Tab = 'armor' | 'modules' | 'shells' | 'modifications'

/** 厚度颜色映射 */
function thicknessColor(mm: number): string {
  if (mm >= 300) return '#7c3aed'
  if (mm >= 200) return '#dc2626'
  if (mm >= 150) return '#e87722'
  if (mm >= 100) return '#f1c40f'
  if (mm >= 60) return '#27ae60'
  if (mm >= 30) return '#16a34a'
  return '#5e6850'
}

/** 装甲切面图（俯视 + 4 个方向） */
function ArmorCutaway({ def }: { def: VehicleDefinition }) {
  const [hovered, setHovered] = useState<{ side: string; idx: number } | null>(null)
  const color = NATION_COLORS[def.nation]

  const renderSide = (
    side: 'front' | 'side' | 'rear',
    label: string,
    x: number, y: number, w: number, h: number, vertical: boolean = false,
  ) => {
    const plates = def.hull[side]
    const plateCount = plates.length
    return (
      <g>
        {plates.map((p, i) => {
          const isHov = hovered?.side === side && hovered?.idx === i
          const losV = los(p.thickness, p.angle)
          const fill = thicknessColor(losV)
          const subW = vertical ? w : w / plateCount
          const subH = vertical ? h / plateCount : h
          const subX = vertical ? x : x + (i * w) / plateCount
          const subY = vertical ? y + (i * h) / plateCount : y
          return (
            <g key={`${side}-${i}`} onMouseEnter={() => setHovered({ side, idx: i })} onMouseLeave={() => setHovered(null)}>
              <rect
                x={subX} y={subY} width={subW} height={subH}
                fill={fill} stroke="#0a0c0e" strokeWidth="0.6"
                opacity={isHov ? 1 : 0.85}
              />
              <text
                x={subX + subW / 2} y={subY + subH / 2}
                fill="#fff" fontSize="9" textAnchor="middle" dominantBaseline="middle"
                style={{ pointerEvents: 'none', fontFamily: 'JetBrains Mono' }}
              >
                {losV}
              </text>
            </g>
          )
        })}
        <text x={x + w / 2} y={y - 4} fill="#9aa1a9" fontSize="8" textAnchor="middle" style={{ fontFamily: 'Oswald' }}>
          {label}
        </text>
      </g>
    )
  }

  return (
    <div>
      <svg viewBox="0 0 240 200" className="w-full">
        {/* 顶部：正面 */}
        {renderSide('front', '正面', 80, 30, 80, 14, false)}
        {/* 左侧 */}
        {renderSide('side', '左侧面', 50, 50, 24, 100, true)}
        {/* 中央：俯视车体轮廓 */}
        <rect x={80} y={50} width={80} height={100} fill={color} opacity="0.4" stroke="#0a0c0e" strokeWidth="0.6" />
        {/* 炮塔位置 */}
        <circle cx={120} cy={75} r="14" fill={color} opacity="0.6" stroke="#0a0c0e" strokeWidth="0.6" />
        <rect x={120} y={73} width="24" height="4" fill="#3a4046" />
        {/* 右侧 */}
        {renderSide('side', '右侧面', 166, 50, 24, 100, true)}
        {/* 底部：后面 */}
        {renderSide('rear', '后面', 80, 156, 80, 14, false)}
        {/* 顶装甲标注 */}
        <text x={120} y={185} fill="#9aa1a9" fontSize="8" textAnchor="middle">顶装甲 {def.hull.top[0].thickness}mm</text>
      </svg>
      {/* hover 详情 */}
      <div className="mt-2 text-xs font-mono text-steel-300 h-5">
        {hovered ? (
          <span>
            {hovered.side === 'front' ? '正面' : hovered.side === 'side' ? '侧面' : '后面'} 板 {hovered.idx + 1}：
            <span className="text-armor">{def.hull[hovered.side as 'front' | 'side' | 'rear'][hovered.idx].thickness}mm</span>
            @ <span className="text-ammo">{def.hull[hovered.side as 'front' | 'side' | 'rear'][hovered.idx].angle}°</span>
            → 等效 <span className="text-warn">{los(def.hull[hovered.side as 'front' | 'side' | 'rear'][hovered.idx].thickness, def.hull[hovered.side as 'front' | 'side' | 'rear'][hovered.idx].angle)}mm</span>
            ({MATERIAL_NAMES[def.hull[hovered.side as 'front' | 'side' | 'rear'][hovered.idx].material]})
          </span>
        ) : (
          <span className="text-steel-500">悬停装甲板查看详情</span>
        )}
      </div>
      {/* 颜色图例 */}
      <div className="flex items-center gap-2 mt-1 text-[9px] text-steel-500 font-mono">
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 inline-block" style={{ background: thicknessColor(30) }} /> ≤30</span>
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 inline-block" style={{ background: thicknessColor(60) }} /> 60</span>
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 inline-block" style={{ background: thicknessColor(100) }} /> 100</span>
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 inline-block" style={{ background: thicknessColor(150) }} /> 150</span>
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 inline-block" style={{ background: thicknessColor(200) }} /> 200</span>
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 inline-block" style={{ background: thicknessColor(300) }} /> 300+</span>
      </div>
    </div>
  )
}

/** 模块布局图 */
function ModuleLayout({ def }: { def: VehicleDefinition }) {
  // 模块位置（来自 createDefaultModules 的归一化坐标 -1..1）
  const modules = def.modules.length > 0 ? def.modules : []
  return (
    <div>
      <svg viewBox="-1.2 -1.2 2.4 2.4" className="w-full" style={{ maxHeight: '280px' }}>
        {/* 车体轮廓 */}
        <rect x={-0.5} y={-0.7} width="1" height="1.4" fill="none" stroke="#4a5240" strokeWidth="0.02" />
        {/* 炮塔 */}
        <circle cx="0" cy="-0.2" r="0.18" fill="none" stroke="#4a5240" strokeWidth="0.02" />
        {/* 炮管 */}
        <rect x="0" y="-0.22" width="0.5" height="0.04" fill="#4a5240" />
        {/* 模块 */}
        {modules.map((m, i) => {
          const r = m.radius
          const color = m.state === 'intact' ? '#27ae60' : m.state === 'damaged' ? '#f1c40f' : '#c0392b'
          return (
            <g key={m.id}>
              <circle
                cx={m.position.x} cy={m.position.y} r={r}
                fill={color} opacity="0.65" stroke={color} strokeWidth="0.015"
              />
              <text
                x={m.position.x} y={m.position.y}
                fill="#fff" fontSize="0.07" textAnchor="middle" dominantBaseline="middle"
                style={{ pointerEvents: 'none', fontFamily: 'JetBrains Mono' }}
              >
                {i + 1}
              </text>
            </g>
          )
        })}
        {/* 乘员位置（× 标记） */}
        {def.crew.map((c) => {
          const positions: Record<string, { x: number; y: number }> = {
            commander: { x: 0.1, y: -0.2 },
            gunner: { x: -0.05, y: -0.2 },
            driver: { x: 0, y: 0.4 },
            loader: { x: 0.2, y: -0.15 },
            mgunner: { x: 0.3, y: 0.3 },
          }
          const p = positions[c.role] ?? { x: 0, y: 0 }
          return (
            <g key={c.role}>
              <circle cx={p.x} cy={p.y} r="0.05" fill="none" stroke="#2e86de" strokeWidth="0.02" />
              <text x={p.x} y={p.y} fill="#2e86de" fontSize="0.06" textAnchor="middle" dominantBaseline="middle" style={{ fontFamily: 'Oswald' }}>
                {CREW_NAMES[c.role].slice(0, 1)}
              </text>
            </g>
          )
        })}
      </svg>
      {/* 图例 */}
      <div className="grid grid-cols-2 gap-1 mt-2 text-[10px]">
        {modules.map((m, i) => (
          <div key={m.id} className="flex items-center gap-1 text-steel-300">
            <span className="text-armor font-mono">{i + 1}</span>
            <span>{MODULE_NAMES[m.type]}</span>
            <span className="text-steel-500 font-mono">HP {m.hp}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 text-[10px] text-steel-500 flex items-center gap-2">
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 rounded-full bg-armor inline-block" /> 模块</span>
        <span className="flex items-center gap-0.5"><span className="w-2 h-2 rounded-full border border-allied inline-block" /> 乘员</span>
      </div>
    </div>
  )
}

/** 弹药穿深曲线 */
function PenetrationChart({ shells }: { shells: ShellDefinition[] }) {
  if (shells.length === 0) {
    return <div className="text-center text-steel-500 text-xs py-6">无弹药数据</div>
  }
  // 计算坐标范围
  const allPoints = shells.flatMap((s) => s.penetration)
  const maxDist = Math.max(...allPoints.map((p) => p.distance), 2000)
  const maxPen = Math.max(...allPoints.map((p) => p.pen), 100)

  // SVG 坐标
  const W = 480
  const H = 220
  const PAD = 36
  const plotW = W - PAD * 2
  const plotH = H - PAD - 16
  const sx = (d: number) => PAD + (d / maxDist) * plotW
  const sy = (p: number) => PAD + plotH - (p / maxPen) * plotH

  const colors = ['#f1c40f', '#dc2626', '#2e86de', '#27ae60', '#7c3aed']

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {/* 网格 */}
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = PAD + plotH * t
        const v = Math.round(maxPen * (1 - t))
        return (
          <g key={t}>
            <line x1={PAD} y1={y} x2={W - PAD} y2={y} stroke="#4a5240" strokeWidth="0.5" opacity="0.4" />
            <text x={PAD - 4} y={y + 3} fill="#9aa1a9" fontSize="9" textAnchor="end" style={{ fontFamily: 'JetBrains Mono' }}>{v}</text>
          </g>
        )
      })}
      {[0, 500, 1000, 1500, 2000].filter((d) => d <= maxDist).map((d) => {
        const x = sx(d)
        return (
          <g key={d}>
            <line x1={x} y1={PAD} x2={x} y2={PAD + plotH} stroke="#4a5240" strokeWidth="0.5" opacity="0.4" />
            <text x={x} y={PAD + plotH + 12} fill="#9aa1a9" fontSize="9" textAnchor="middle" style={{ fontFamily: 'JetBrains Mono' }}>{d}m</text>
          </g>
        )
      })}
      {/* 轴标签 */}
      <text x={PAD + plotW / 2} y={H - 2} fill="#9aa1a9" fontSize="10" textAnchor="middle" style={{ fontFamily: 'Oswald' }}>距离 (m)</text>
      <text x={10} y={PAD + plotH / 2} fill="#9aa1a9" fontSize="10" textAnchor="middle" transform={`rotate(-90 10 ${PAD + plotH / 2})`} style={{ fontFamily: 'Oswald' }}>穿深 (mm)</text>

      {/* 曲线 */}
      {shells.map((s, idx) => {
        const color = colors[idx % colors.length]
        const pts = s.penetration.map((p) => `${sx(p.distance)},${sy(p.pen)}`).join(' ')
        return (
          <g key={s.id}>
            <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
            {s.penetration.map((p, i) => (
              <circle key={i} cx={sx(p.distance)} cy={sy(p.pen)} r="2.5" fill={color} stroke="#0a0c0e" strokeWidth="0.6" />
            ))}
          </g>
        )
      })}

      {/* 图例 */}
      {shells.map((s, idx) => {
        const color = colors[idx % colors.length]
        return (
          <g key={s.id} transform={`translate(${PAD + (idx % 3) * 140}, ${4 + Math.floor(idx / 3) * 14})`}>
            <line x1="0" y1="0" x2="14" y2="0" stroke={color} strokeWidth="2" />
            <text x="18" y="3" fill="#e6e8ea" fontSize="10" style={{ fontFamily: 'JetBrains Mono' }}>
              {SHELL_NAMES[s.type] ?? s.type} ({s.caliber}mm)
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** 改装件卡片 */
function ModificationCard({ mod, unlocked }: { mod: Modification; unlocked: boolean }) {
  const catColor: Record<string, string> = {
    firepower: 'text-damage',
    mobility: 'text-allied',
    armor: 'text-armor',
    utility: 'text-ammo',
  }
  const catName: Record<string, string> = {
    firepower: '火力', mobility: '机动', armor: '防护', utility: '通用',
  }
  return (
    <div className={`panel-rivet p-2 ${unlocked ? 'opacity-100' : 'opacity-50'}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-display text-steel-100">{mod.name}</span>
        <span className={`text-[9px] font-display ${catColor[mod.category]}`}>{catName[mod.category]}</span>
      </div>
      <div className="text-[10px] text-steel-400 mt-0.5">{mod.description}</div>
      <div className="flex items-center justify-between mt-1">
        <span className="text-[10px] font-mono text-br">{mod.costRp.toLocaleString()} RP</span>
        {unlocked ? (
          <span className="text-[9px] text-armor">已解锁</span>
        ) : (
          <span className="text-[9px] text-steel-500">待研发</span>
        )}
      </div>
    </div>
  )
}

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const ownedVehicles = usePlayerStore((s) => s.ownedVehicles)

  const def = id ? VEHICLE_MAP[id] : null
  const [tab, setTab] = useState<Tab>('armor')

  // 改装件列表（默认全部，简化：未持久化解锁状态）
  const mods = useMemo(() => defaultModifications(), [])
  const modsByCategory = useMemo(() => {
    const g: Record<string, Modification[]> = { firepower: [], mobility: [], armor: [], utility: [] }
    for (const m of mods) g[m.category].push(m)
    return g
  }, [mods])

  if (!def) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-hangar text-steel-400">
        <div className="text-center">
          <div>载具不存在</div>
          <button onClick={() => navigate('/hangar')} className="btn-metal mt-3 px-4 py-2 text-xs">返回机库</button>
        </div>
      </div>
    )
  }

  const isOwned = ownedVehicles.includes(def.id)
  const shells = def.shells.map((sid) => SHELL_DATABASE[sid]).filter(Boolean) as ShellDefinition[]

  const tabs: Array<{ key: Tab; label: string; icon: React.ReactNode }> = [
    { key: 'armor', label: '装甲分析', icon: <Shield size={12} /> },
    { key: 'modules', label: '模块与乘员', icon: <Box size={12} /> },
    { key: 'shells', label: '弹药穿深', icon: <Crosshair size={12} /> },
    { key: 'modifications', label: '改装件', icon: <Wrench size={12} /> },
  ]

  return (
    <div className="h-screen w-screen overflow-hidden bg-hangar flex flex-col">
      {/* 顶部 */}
      <header className="panel-metal border-b border-olive px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="btn-metal px-3 py-1.5 text-xs font-display tracking-wide text-steel-100 flex items-center gap-1"
          >
            <ArrowLeft size={12} /> 返回
          </button>
          <div>
            <div className="font-display text-xl tracking-wide text-steel-50">{def.name}</div>
            <div className="text-[10px] text-steel-500 font-display tracking-widest">
              {NATION_NAMES[def.nation]} · {ERA_NAMES[def.era]} · {CLASS_NAMES[def.type]}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-2 py-1 bg-br/20 text-br font-mono text-sm">BR {def.battleRating.toFixed(1)}</span>
          <span className="px-2 py-1 bg-steel-700 text-steel-200 font-mono text-xs">RB {def.battleRatingRB.toFixed(1)}</span>
          {isOwned ? (
            <span className="px-2 py-1 bg-armor/20 text-armor text-xs font-display">已拥有</span>
          ) : (
            <button
              onClick={() => navigate(`/techtree/${def.nation}`)}
              className="btn-metal px-3 py-1.5 text-xs font-display tracking-wide text-ammo flex items-center gap-1"
            >
              研发/购买 <ChevronRight size={10} />
            </button>
          )}
        </div>
      </header>

      {/* 基本参数条 */}
      <div className="panel-rivet border-b border-olive px-6 py-2 flex items-center gap-6 text-xs">
        <div className="flex items-center gap-1.5">
          <Zap size={12} className="text-ammo" />
          <span className="text-steel-400">极速</span>
          <span className="font-mono text-steel-100">{def.mobility.maxSpeed} km/h</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap size={12} className="text-ammo" />
          <span className="text-steel-400">马力</span>
          <span className="font-mono text-steel-100">{def.mobility.horsepower} hp</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap size={12} className="text-ammo" />
          <span className="text-steel-400">吨马力</span>
          <span className="font-mono text-steel-100">{def.mobility.powerToWeight.toFixed(1)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Crosshair size={12} className="text-damage" />
          <span className="text-steel-400">炮塔转速</span>
          <span className="font-mono text-steel-100">{def.mobility.turretTraverse}°/s</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Crosshair size={12} className="text-damage" />
          <span className="text-steel-400">车体转向</span>
          <span className="font-mono text-steel-100">{def.mobility.hullTraverse}°/s</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={12} className="text-allied" />
          <span className="text-steel-400">乘员</span>
          <span className="font-mono text-steel-100">{def.crew.length} 人</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Box size={12} className="text-armor" />
          <span className="text-steel-400">质量</span>
          <span className="font-mono text-steel-100">{def.mass} t</span>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="panel-rivet border-b border-olive px-3 py-1 flex items-center gap-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 text-xs font-display tracking-wide transition-all flex items-center gap-1 ${
              tab === t.key
                ? 'bg-olive text-steel-50 shadow-inset-metal'
                : 'text-steel-400 hover:text-steel-200 hover:bg-steel-700'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* 主内容 */}
      <main className="flex-1 overflow-auto p-4">
        {tab === 'armor' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="panel-rivet p-4">
              <h3 className="font-display text-sm tracking-widest text-warn mb-3">车体装甲切面</h3>
              <ArmorCutaway def={def} />
            </div>
            <div className="panel-rivet p-4">
              <h3 className="font-display text-sm tracking-widest text-warn mb-3">炮塔装甲</h3>
              <div className="grid grid-cols-3 gap-2">
                {(['front', 'side', 'rear'] as const).map((s) => {
                  const p = def.turret[s][0]
                  const losV = los(p.thickness, p.angle)
                  return (
                    <div key={s} className="panel-metal p-3 text-center">
                      <div className="text-[10px] text-steel-400 font-display tracking-wider">
                        {s === 'front' ? '正面' : s === 'side' ? '侧面' : '后面'}
                      </div>
                      <div className="text-2xl font-mono text-armor mt-1">{losV}</div>
                      <div className="text-[9px] text-steel-500">mm 等效</div>
                      <div className="text-[10px] text-steel-400 mt-1 font-mono">{p.thickness}mm/{p.angle}°</div>
                      <div className="text-[9px] text-steel-500 mt-0.5">{MATERIAL_NAMES[p.material]}</div>
                      {p.eraBlocks && <div className="text-[9px] text-ammo mt-0.5">ERA ×{p.eraBlocks}</div>}
                    </div>
                  )
                })}
              </div>
              <div className="mt-4">
                <h4 className="font-display text-xs tracking-wide text-steel-300 mb-2">装甲材质说明</h4>
                <div className="text-[11px] text-steel-400 space-y-1">
                  <div>· <span className="text-armor">均质钢</span>：标准轧压装甲，受 DeMarr 公式约束</div>
                  <div>· <span className="text-warn">复合装甲</span>：化学能弹穿深减半，动能弹削减 10%</div>
                  <div>· <span className="text-ammo">反应装甲</span>：消耗一次性 ERA 块削减来袭弹</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'modules' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="panel-rivet p-4">
              <h3 className="font-display text-sm tracking-widest text-warn mb-3">内部模块布局</h3>
              <ModuleLayout def={def} />
            </div>
            <div className="panel-rivet p-4">
              <h3 className="font-display text-sm tracking-widest text-warn mb-3">乘员组</h3>
              <div className="space-y-2">
                {def.crew.map((c) => (
                  <div key={c.role} className="flex items-center justify-between panel-metal p-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-allied/20 border border-allied flex items-center justify-center text-allied font-display">
                        {CREW_NAMES[c.role].slice(0, 1)}
                      </div>
                      <div>
                        <div className="text-sm font-display text-steel-100">{CREW_NAMES[c.role]}</div>
                        <div className="text-[10px] text-steel-500">技能 {c.skill}/100</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-steel-400 text-right">
                      <div>阵亡替补 {c.replacementTimer}s</div>
                      <div className="text-steel-500">替补后技能 -15</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[11px] text-steel-400">
                <div className="mb-1">· 乘员阵亡后被他人接管，载具仍可作战</div>
                <div className="mb-1">· 全员阵亡 = 载具摧毁</div>
                <div>· 弹药架被毁 = 殉爆瞬间摧毁</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'shells' && (
          <div className="space-y-4">
            <div className="panel-rivet p-4">
              <h3 className="font-display text-sm tracking-widest text-warn mb-3">穿深-距离曲线</h3>
              <PenetrationChart shells={shells} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {shells.map((s) => (
                <div key={s.id} className="panel-rivet p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm text-steel-100">{SHELL_NAMES[s.type]}</span>
                    <span className="text-[10px] text-steel-500 font-mono">{s.caliber}mm</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 mt-2 text-[10px]">
                    <div>
                      <span className="text-steel-500">初速</span>
                      <span className="font-mono text-steel-100 ml-1">{s.muzzleVelocity} m/s</span>
                    </div>
                    <div>
                      <span className="text-steel-500">弹重</span>
                      <span className="font-mono text-steel-100 ml-1">{s.mass} kg</span>
                    </div>
                    <div>
                      <span className="text-steel-500">转正</span>
                      <span className="font-mono text-steel-100 ml-1">{s.normalization}°</span>
                    </div>
                    <div>
                      <span className="text-steel-500">装药</span>
                      <span className="font-mono text-steel-100 ml-1">{s.explosiveMass > 0 ? `${s.explosiveMass} kg` : '—'}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="text-[9px] text-steel-500">跳弹临界角</div>
                    <div className="flex gap-1 mt-0.5 text-[10px] font-mono">
                      <span className="text-armor">0%: {s.ricochetAngle.p0}°</span>
                      <span className="text-ammo">50%: {s.ricochetAngle.p50}°</span>
                      <span className="text-damage">100%: {s.ricochetAngle.p100}°</span>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-1 text-[9px] font-mono">
                    {s.penetration.map((p, i) => (
                      <div key={i} className="bg-steel-800/50 p-1 text-center">
                        <div className="text-steel-500">{p.distance}m</div>
                        <div className="text-armor">{p.pen}mm</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'modifications' && (
          <div className="grid grid-cols-4 gap-3">
            {(['firepower', 'mobility', 'armor', 'utility'] as const).map((cat) => {
              const catMods = modsByCategory[cat]
              const catNames: Record<string, string> = {
                firepower: '火力', mobility: '机动', armor: '防护', utility: '通用',
              }
              const catColors: Record<string, string> = {
                firepower: 'text-damage', mobility: 'text-allied', armor: 'text-armor', utility: 'text-ammo',
              }
              return (
                <div key={cat} className="panel-rivet p-3">
                  <h3 className={`font-display text-sm tracking-widest mb-2 ${catColors[cat]}`}>{catNames[cat]}</h3>
                  <div className="space-y-2">
                    {catMods.map((m) => (
                      <ModificationCard key={m.id} mod={m} unlocked={false} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
