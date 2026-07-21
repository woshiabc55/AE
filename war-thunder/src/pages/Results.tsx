/**
 * 战斗结算页 — 战绩统计、RP/SL 奖励、改装件解锁
 *
 * 布局：
 * - 顶部：胜利/失败大横幅
 * - 中部：战绩统计（击毁/占领/伤害/时长）
 * - 下部：奖励发放（RP/SL），改装件进度
 * - 底部：返回机库 / 再战一场
 */

import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Trophy, Skull, Coins, FlaskConical, Wrench, Target, Flag, Clock, Sword,
  ChevronRight, RotateCcw, Home as HomeIcon,
} from 'lucide-react'
import { usePlayerStore, CLASS_NAMES } from '../store/usePlayerStore'
import { VEHICLE_MAP, defaultModifications } from '@engine/index'

/** 数字滚动动画 */
function useCountUp(target: number, durationMs: number = 1200): number {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      setVal(Math.round(target * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, durationMs])
  return val
}

/** 战绩格 */
function StatCell({
  icon, label, value, color,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="panel-rivet p-4 flex flex-col items-center justify-center">
      <div className="mb-1" style={{ color }}>{icon}</div>
      <div className="font-mono text-3xl" style={{ color }}>{value}</div>
      <div className="text-[10px] text-steel-400 font-display tracking-widest mt-1">{label}</div>
    </div>
  )
}

/** 奖励条 */
function RewardRow({
  icon, label, value, unit, color,
}: {
  icon: React.ReactNode
  label: string
  value: number
  unit: string
  color: string
}) {
  const animated = useCountUp(value, 1000)
  return (
    <div className="flex items-center justify-between panel-rivet p-3">
      <div className="flex items-center gap-2">
        <span style={{ color }}>{icon}</span>
        <span className="text-sm text-steel-200 font-display">{label}</span>
      </div>
      <div className="font-mono text-xl" style={{ color }}>
        +{animated.toLocaleString()} <span className="text-xs text-steel-500">{unit}</span>
      </div>
    </div>
  )
}

export default function Results() {
  const navigate = useNavigate()
  const result = usePlayerStore((s) => s.lastBattleResult)
  const profile = usePlayerStore((s) => s.profile)

  // 改装件（简化展示：所有改装件，标记前几个为"已解锁"模拟）
  const mods = useMemo(() => defaultModifications().slice(0, 4), [])

  // 进入页面时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // 没有战斗结果，跳回机库
  if (!result) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-hangar text-steel-400">
        <div className="text-center">
          <div className="mb-3">无战斗结果数据</div>
          <button onClick={() => navigate('/hangar')} className="btn-metal px-4 py-2 text-xs">
            返回机库
          </button>
        </div>
      </div>
    )
  }

  const def = VEHICLE_MAP[result.vehicleId]
  const minutes = Math.floor(result.timeAlive / 60)
  const seconds = Math.floor(result.timeAlive % 60)
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`

  // 当前载具研发进度
  const curRp = profile.researchPoints[result.vehicleId] ?? 0
  const totalRp = def?.cost.rp ?? 0
  const rpPct = totalRp > 0 ? Math.min(100, (curRp / totalRp) * 100) : 100

  // 胜利/失败的视觉
  const isVictory = result.victory
  const bannerColor = isVictory ? '#27ae60' : '#c0392b'
  const bannerText = isVictory ? '胜利' : '失败'
  const bannerSub = isVictory ? 'VICTORY' : 'DEFEAT'

  return (
    <div className="h-screen w-screen overflow-auto bg-hangar flex flex-col items-center">
      {/* 顶部胜利/失败横幅 */}
      <div
        className="w-full py-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${bannerColor}25 0%, transparent 100%)`,
          borderBottom: `2px solid ${bannerColor}`,
        }}
      >
        {/* 装饰扫描线 */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `repeating-linear-gradient(45deg, ${bannerColor}, ${bannerColor} 20px, transparent 20px, transparent 40px)`,
          }}
        />
        <div className="relative text-center">
          <div className="flex items-center justify-center gap-3 mb-1">
            {isVictory ? <Trophy size={32} style={{ color: bannerColor }} /> : <Skull size={32} style={{ color: bannerColor }} />}
            <h1 className="font-display text-5xl tracking-widest text-glow" style={{ color: bannerColor }}>
              {bannerText}
            </h1>
            {isVictory ? <Trophy size={32} style={{ color: bannerColor }} /> : <Skull size={32} style={{ color: bannerColor }} />}
          </div>
          <div className="font-display text-sm tracking-[0.4em] text-steel-400">{bannerSub}</div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="w-full max-w-5xl px-6 py-6 space-y-4">
        {/* 载具信息 */}
        <div className="panel-metal p-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-steel-500 font-display tracking-widest">参战载具</div>
            <div className="font-display text-lg text-steel-50">{def?.name ?? result.vehicleId}</div>
            <div className="text-[10px] text-steel-400">
              {def ? `${CLASS_NAMES[def.type]} · BR ${def.battleRating.toFixed(1)}` : ''} · 时长 {timeStr}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-steel-500 font-display tracking-widest">战斗模式</div>
            <div className="font-display text-sm text-steel-200">街机 · 东欧平原</div>
          </div>
        </div>

        {/* 战绩统计 4 格 */}
        <div className="grid grid-cols-4 gap-3">
          <StatCell
            icon={<Sword size={20} />}
            label="击毁"
            value={result.kills}
            color="#c0392b"
          />
          <StatCell
            icon={<Flag size={20} />}
            label="占领"
            value={result.caps}
            color="#2e86de"
          />
          <StatCell
            icon={<Target size={20} />}
            label="伤害"
            value={result.damage.toLocaleString()}
            color="#e87722"
          />
          <StatCell
            icon={<Clock size={20} />}
            label="在场均时"
            value={timeStr}
            color="#9aa1a9"
          />
        </div>

        {/* 奖励发放 */}
        <div>
          <h2 className="font-display text-sm tracking-widest text-warn mb-2 flex items-center gap-1">
            <Coins size={14} /> 奖励发放
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <RewardRow
              icon={<Coins size={14} />}
              label="银狮 SL"
              value={result.sl}
              unit="SL"
              color="#9aa1a9"
            />
            <RewardRow
              icon={<FlaskConical size={14} />}
              label="研发点 RP"
              value={result.rp}
              unit="RP"
              color="#8e44ad"
            />
          </div>
          {/* 奖励明细 */}
          <div className="mt-2 panel-rivet p-3 text-[11px] text-steel-400 font-mono">
            <div className="text-steel-300 mb-1">明细：</div>
            <div>· 击毁 ×{result.kills}：约 +{result.kills * 200} RP / +{result.kills * 800} SL</div>
            <div>· 占领 ×{result.caps}：约 +{result.caps * 300} RP / +{result.caps * 1200} SL</div>
            <div>· 伤害 {result.damage.toLocaleString()}：约 +{Math.round(result.damage * 0.05)} RP / +{Math.round(result.damage * 0.15)} SL</div>
            <div>· {isVictory ? '胜利加成 ×1.5' : '无胜利加成'}</div>
          </div>
        </div>

        {/* 研发进度 */}
        <div>
          <h2 className="font-display text-sm tracking-widest text-warn mb-2 flex items-center gap-1">
            <FlaskConical size={14} /> 研发进度
          </h2>
          <div className="panel-rivet p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-display text-steel-100">{def?.name}</span>
              <span className="font-mono text-xs text-br">
                {curRp.toLocaleString()} / {totalRp.toLocaleString()} RP
              </span>
            </div>
            <div className="h-3 bg-steel-800 relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 transition-all duration-1000"
                style={{
                  width: `${rpPct}%`,
                  background: 'linear-gradient(90deg, #8e44ad, #c39bd3)',
                }}
              />
              <div
                className="absolute inset-y-0 pointer-events-none"
                style={{
                  left: 0,
                  right: 0,
                  background: 'repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0,0,0,0.1) 8px, rgba(0,0,0,0.1) 16px)',
                }}
              />
            </div>
            <div className="text-[10px] text-steel-500 mt-1 font-mono">
              {rpPct >= 100 ? '✓ 研发完成，可前往科技树购买' : `还需 ${(totalRp - curRp).toLocaleString()} RP 完成研发`}
            </div>
          </div>
        </div>

        {/* 改装件进度（简化展示） */}
        <div>
          <h2 className="font-display text-sm tracking-widest text-warn mb-2 flex items-center gap-1">
            <Wrench size={14} /> 改装件解锁
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {mods.map((m, i) => {
              const unlocked = i < 1 // 模拟：本场解锁 1 个
              return (
                <div key={m.id} className={`panel-rivet p-2 ${unlocked ? 'border-armor' : 'opacity-60'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-display text-steel-100 truncate">{m.name}</span>
                    {unlocked && <span className="text-[9px] text-armor">✓ 新</span>}
                  </div>
                  <div className="text-[9px] text-steel-500 mt-0.5">{m.category}</div>
                  <div className="text-[9px] font-mono text-br mt-0.5">{m.costRp.toLocaleString()} RP</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 资产变化 */}
        <div className="panel-metal p-3 grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-[10px] text-steel-500 font-display tracking-widest">当前银狮</div>
            <div className="font-mono text-xl text-steel-100">{profile.silverLions.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[10px] text-steel-500 font-display tracking-widest">当前金鹰</div>
            <div className="font-mono text-xl text-ammo">{profile.goldenEagles}</div>
          </div>
          <div>
            <div className="text-[10px] text-steel-500 font-display tracking-widest">已拥有载具</div>
            <div className="font-mono text-xl text-br">{profile.ownedVehicles.size}</div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <button
            onClick={() => navigate('/hangar')}
            className="btn-metal py-3 font-display text-sm tracking-wide text-steel-100 flex items-center justify-center gap-1.5"
          >
            <HomeIcon size={14} /> 返回机库
          </button>
          <button
            onClick={() => navigate(`/vehicle/${result.vehicleId}`)}
            className="btn-metal py-3 font-display text-sm tracking-wide text-steel-100 flex items-center justify-center gap-1.5"
          >
            <Wrench size={14} /> 查看改装件 <ChevronRight size={12} />
          </button>
          <button
            onClick={() => navigate('/battle')}
            className="btn-danger py-3 font-display text-sm tracking-widest text-white flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={14} /> 再战一场
          </button>
        </div>

        <div className="text-center text-[10px] text-steel-500 py-2 font-mono">
          战争雷霆 · 钢铁洪流 — 战斗结算
        </div>
      </div>
    </div>
  )
}
