/**
 * 战斗页面 — 整合 Canvas 渲染、HUD、损伤面板、小地图
 *
 * 操作：
 * - W/A/S/D：移动转向
 * - 鼠标：瞄准炮塔
 * - 左键/空格：开火
 * - 1/2/3：切换弹药
 * - Esc：退出
 */

import { useNavigate } from 'react-router-dom'
import { Crosshair, Flame, Skull } from 'lucide-react'
import { useBattle } from '../hooks/useBattle'
import BattleCanvas from '../components/BattleCanvas'
import { CLASS_NAMES } from '../store/usePlayerStore'

const MODULE_NAMES: Record<string, string> = {
  engine: '发动机',
  transmission: '变速箱',
  track_left: '左履带',
  track_right: '右履带',
  turret_ring: '炮塔座圈',
  gun_barrel: '炮管',
  breech: '炮闩',
  ammo_rack: '弹药架',
  fuel_tank: '油箱',
  commander_optic: '车长镜',
  gunner_optic: '炮手镜',
  radio: '电台',
}

const SHELL_NAMES: Record<string, string> = {
  ap: 'AP', aphe: 'APHE', apc: 'APC', apbc: 'APBC', aphebc: 'APHEBC',
  apcr: 'APCR', apds: 'APDS', apfsds: 'APFSDS',
  heat: 'HEAT', heat_fs: 'HEAT-FS', he: 'HE', hesh: 'HESH', atgm: 'ATGM',
}

export default function Battle() {
  const navigate = useNavigate()
  const { snapshot, cameraPos, handleMouseMove, handleMouseDown, handleMouseUp, handleSwitchShell } = useBattle()

  const player = snapshot.player
  const reloadPct = player ? (player.reloadTimer <= 0 ? 1 : Math.max(0, 1 - player.reloadTimer / (player.def.armament[0]?.reload ?? 10))) : 0

  return (
    <div className="h-screen w-screen overflow-hidden bg-battlefield flex flex-col">
      {/* 顶部状态条 */}
      <div className="panel-rivet flex items-center justify-between px-6 py-2 border-b border-olive">
        <div className="flex items-center gap-6">
          <span className="font-display text-xl tracking-wider text-armor">钢铁洪流</span>
          <div className="flex items-center gap-3 text-sm">
            <span className="font-mono text-allied">击毁 <b className="text-lg">{snapshot.kills}</b></span>
            <span className="font-mono text-ammo">占领 <b className="text-lg">{snapshot.caps}</b></span>
            <span className="font-mono text-warn">伤害 <b className="text-lg">{snapshot.damage}</b></span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-mono text-steel-300">时长 {Math.floor(snapshot.timeAlive)}s</span>
          <button
            className="btn-metal px-3 py-1 text-xs font-display tracking-wide text-steel-100"
            onClick={() => navigate('/hangar')}
          >
            撤退 (ESC)
          </button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* 左侧：损伤面板 */}
        <aside className="w-64 panel-rivet border-r border-olive p-3 flex flex-col gap-3 overflow-y-auto">
          <h3 className="font-display text-sm tracking-widest text-warn border-b border-olive pb-2">损伤状态</h3>

          {player && (
            <>
              <div className="text-xs font-body text-steel-200">
                <div className="font-display text-base text-steel-50">{player.def.name}</div>
                <div className="text-steel-400">{CLASS_NAMES[player.def.type]} · BR {player.def.battleRating.toFixed(1)}</div>
              </div>

              {/* 乘员 */}
              <div>
                <div className="text-xs text-steel-400 mb-1 font-display tracking-wide">乘员</div>
                <div className="grid grid-cols-5 gap-1">
                  {player.crew.map((c, i) => (
                    <div
                      key={i}
                      className={`h-7 flex items-center justify-center text-xs font-mono ${
                        c.alive ? 'bg-armor/30 text-armor border border-armor/50' : 'bg-damage/30 text-damage border border-damage/50'
                      }`}
                      title={c.role}
                    >
                      {c.role === 'commander' ? '车' : c.role === 'gunner' ? '炮' : c.role === 'driver' ? '驾' : c.role === 'loader' ? '装' : '机'}
                    </div>
                  ))}
                </div>
              </div>

              {/* 模块 */}
              <div>
                <div className="text-xs text-steel-400 mb-1 font-display tracking-wide">模块</div>
                <div className="space-y-1">
                  {player.modules.map((m) => (
                    <div key={m.id} className="flex items-center justify-between text-xs">
                      <span className="text-steel-300">{MODULE_NAMES[m.type] ?? m.type}</span>
                      <div className="flex items-center gap-1">
                        {m.state === 'intact' && <span className="text-armor">●</span>}
                        {m.state === 'damaged' && <span className="text-ammo">▲</span>}
                        {m.state === 'destroyed' && <span className="text-damage"><Skull size={10} /></span>}
                        <div className="w-12 h-1.5 bg-steel-800">
                          <div
                            className={`h-full ${m.state === 'intact' ? 'bg-armor' : m.state === 'damaged' ? 'bg-ammo' : 'bg-damage'}`}
                            style={{ width: `${(m.hp / m.maxHp) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 起火 */}
              {player.fire.burning && (
                <div className="stripe-warning p-2 text-center font-display text-sm text-white animate-pulse">
                  <Flame className="inline mr-1" size={14} /> 起火！火势 {player.fire.intensity}
                </div>
              )}
            </>
          )}
        </aside>

        {/* 中央：战场 */}
        <main className="flex-1 flex items-center justify-center relative grid-bg">
          <div className="relative">
            <BattleCanvas
              snapshot={snapshot}
              cameraPos={cameraPos}
              onMouseMove={handleMouseMove}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
            />

            {/* 准星 */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <Crosshair className="text-warn opacity-70" size={28} strokeWidth={1.5} />
            </div>

            {/* 命中反馈 */}
            {snapshot.lastHit && Date.now() - snapshot.lastHit.time < 800 && (
              <div
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-2xl tracking-widest ${
                  snapshot.lastHit.outcome === 'penetrated' ? 'text-armor text-glow' :
                  snapshot.lastHit.outcome === 'bounced' ? 'text-ammo' : 'text-damage'
                }`}
              >
                {snapshot.lastHit.outcome === 'penetrated' ? '击穿！' :
                 snapshot.lastHit.outcome === 'bounced' ? '跳弹' : '未击穿'}
              </div>
            )}

            {/* 装填进度条 */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-64">
              <div className="text-center text-xs font-mono mb-1 text-steel-200">
                {reloadPct >= 1 ? '装填完成' : `装填中 ${Math.round(reloadPct * 100)}%`}
              </div>
              <div className="h-2 panel-rivet">
                <div
                  className={`h-full transition-all ${reloadPct >= 1 ? 'bg-armor' : 'bg-warn'}`}
                  style={{ width: `${reloadPct * 100}%` }}
                />
              </div>
            </div>
          </div>
        </main>

        {/* 右侧：小地图 + 弹药 */}
        <aside className="w-64 panel-rivet border-l border-olive p-3 flex flex-col gap-3">
          {/* 小地图 */}
          <div>
            <h3 className="font-display text-sm tracking-widest text-warn border-b border-olive pb-2 mb-2">战场态势</h3>
            <div className="relative w-full aspect-square bg-steel-900 border border-olive">
              {/* 小地图渲染 */}
              <MiniMap snapshot={snapshot} />
            </div>
          </div>

          {/* 弹药选择 */}
          {player && (
            <div>
              <h3 className="font-display text-sm tracking-widest text-warn border-b border-olive pb-2 mb-2">弹药</h3>
              <div className="space-y-1">
                {player.def.shells.map((sid, i) => {
                  const shellDb = (window as any).__shellDb as Map<string, any>
                  const shell = shellDb?.get(sid)
                  const isCurrent = player.currentShellId === sid
                  const count = player.ammoCount[sid] ?? 0
                  return (
                    <button
                      key={sid}
                      onClick={() => handleSwitchShell(i)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 text-xs font-mono border ${
                        isCurrent
                          ? 'bg-ammo/20 border-ammo text-ammo'
                          : 'bg-steel-800 border-olive text-steel-300 hover:bg-steel-700'
                      }`}
                    >
                      <span>
                        <span className="text-steel-400 mr-1">{i + 1}.</span>
                        {shell ? SHELL_NAMES[shell.type] : sid}
                      </span>
                      <span className="text-steel-400">×{count}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 敌情 */}
          <div>
            <h3 className="font-display text-sm tracking-widest text-warn border-b border-olive pb-2 mb-2">敌情</h3>
            <div className="space-y-1 text-xs">
              {snapshot.enemies.map((e) => (
                <div key={e.id} className={`flex items-center justify-between ${e.alive ? 'text-damage' : 'text-steel-500 line-through'}`}>
                  <span className="font-body">{e.def.name.slice(0, 12)}</span>
                  <span className="font-mono">BR {e.def.battleRating.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* 底部操作提示 */}
      <div className="panel-rivet border-t border-olive px-6 py-1.5 text-xs font-mono text-steel-400 flex justify-center gap-6">
        <span><b className="text-steel-200">WASD</b> 移动</span>
        <span><b className="text-steel-200">鼠标</b> 瞄准</span>
        <span><b className="text-steel-200">左键/空格</b> 开火</span>
        <span><b className="text-steel-200">1-3</b> 切弹</span>
      </div>
    </div>
  )
}

/** 小地图 */
function MiniMap({ snapshot }: { snapshot: any }) {
  const MAP_SIZE = 2000
  const SIZE = 100
  const scale = SIZE / MAP_SIZE
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 w-full h-full">
      {/* 占领点 */}
      {snapshot.captureZones.map((z: any) => (
        <g key={z.id}>
          <circle
            cx={z.pos.x * scale}
            cy={z.pos.y * scale}
            r={4}
            fill={z.owner === 'A' ? '#2e86de' : z.owner === 'B' ? '#c0392b' : 'none'}
            stroke={z.owner === 'A' ? '#2e86de' : z.owner === 'B' ? '#c0392b' : '#8e44ad'}
            strokeWidth="1"
          />
          <text x={z.pos.x * scale} y={z.pos.y * scale - 6} fill="#e6e8ea" fontSize="6" textAnchor="middle">{z.name}</text>
        </g>
      ))}
      {/* 敌方 */}
      {snapshot.enemies.filter((e: any) => e.alive).map((e: any) => (
        <rect
          key={e.id}
          x={e.position.x * scale - 1.5}
          y={e.position.y * scale - 1.5}
          width="3"
          height="3"
          fill="#c0392b"
        />
      ))}
      {/* 玩家 */}
      {snapshot.player && (
        <>
          <circle cx={snapshot.player.position.x * scale} cy={snapshot.player.position.y * scale} r="2.5" fill="#2e86de" />
          <line
            x1={snapshot.player.position.x * scale}
            y1={snapshot.player.position.y * scale}
            x2={snapshot.player.position.x * scale + Math.cos((snapshot.player.turretHeading * Math.PI) / 180) * 6}
            y2={snapshot.player.position.y * scale + Math.sin((snapshot.player.turretHeading * Math.PI) / 180) * 6}
            stroke="#2e86de"
            strokeWidth="1"
          />
        </>
      )}
    </svg>
  )
}
