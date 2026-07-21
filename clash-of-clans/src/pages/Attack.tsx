import { useEffect, useRef, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '@/store/useGameStore'
import { api, type TargetSnapshot, type AttackResult } from '@/lib/api'
import { TROOPS, VILLAGE_SIZE, BUILDINGS } from '@shared/gameData'
import { createCombat, stepCombat, type CombatState, type CombatTroop, type CombatBuilding, type Projectile } from '@/engine/combat'
import Building3D from '@/components/three/Building3D'
import TopNav from '@/components/hud/TopNav'
import Toasts from '@/components/hud/Toasts'
import { Swords, Search, Star, Trophy, Coins, Droplet, Flag, Loader2, RotateCcw } from 'lucide-react'

type Phase = 'idle' | 'searching' | 'ready' | 'battling' | 'result'

export default function Attack() {
  const nav = useNavigate()
  const token = useGameStore((s) => s.token)
  const authLoading = useGameStore((s) => s.authLoading)
  const troops = useGameStore((s) => s.troops)
  const match = useGameStore((s) => s.match)
  const setToast = useGameStore((s) => s.setToast)
  const setError = useGameStore((s) => s.setError)

  const [phase, setPhase] = useState<Phase>('idle')
  const [target, setTarget] = useState<TargetSnapshot | null>(null)
  const [combat, setCombat] = useState<CombatState | null>(null)
  const [result, setResult] = useState<AttackResult | null>(null)
  const [, forceTick] = useState(0)

  useEffect(() => {
    if (!authLoading && !token) nav('/login', { replace: true })
  }, [authLoading, token, nav])

  const army = useMemo(() => troops.map((t) => ({ type: t.type, count: t.count })).filter((g) => g.count > 0), [troops])
  const armyHousing = army.reduce((s, g) => s + g.count * (TROOPS[g.type]?.housing ?? 1), 0)

  const onSearch = async () => {
    if (armyHousing === 0) { setToast('请先在村庄训练军队'); return }
    setPhase('searching')
    const t = await match()
    if (!t) { setPhase('idle'); return }
    setTarget(t)
    setPhase('ready')
  }

  const onBattle = () => {
    if (!target) return
    const c = createCombat(target.buildings, army)
    setCombat(c)
    setPhase('battling')
  }

  const onFinish = async (finalState: CombatState) => {
    if (!target || result) return
    try {
      const r = await api.submitResult(target.targetId, finalState.stars, finalState.destructionPct, army)
      setResult(r)
      setPhase('result')
      // 刷新村庄与用户数据
      await useGameStore.getState().loadVillage()
      await useGameStore.getState().refreshUser()
    } catch (e: any) {
      setError(e.message)
      setPhase('ready')
    }
  }

  const reset = () => {
    setTarget(null); setCombat(null); setResult(null); setPhase('idle')
  }

  if (authLoading || !token) {
    return <div className="flex h-full items-center justify-center text-parchment/60">加载中…</div>
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 3D 战斗场景 */}
      {(phase === 'ready' || phase === 'battling') && target && (
        <BattleCanvas target={target} combat={combat} battling={phase === 'battling'} onFinish={onFinish} forceTick={forceTick} />
      )}

      {/* 顶部 HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-3">
        <div className="flex items-start justify-end gap-2">
          <TopNav />
        </div>
      </div>

      {/* 进攻主页 */}
      {phase === 'idle' && (
        <div className="relative h-full w-full bg-gradient-to-b from-[#7eb8e8] via-[#a9d0a0] to-[#4f8a32]">
          <div className="flex h-full flex-col items-center justify-center gap-6 px-4">
            <div className="panel max-w-lg w-full p-8 text-center animate-pop">
              <div className="mb-4 flex h-20 w-20 mx-auto items-center justify-center rounded-full bg-gradient-to-b from-trophy to-wood shadow-wood border-2 border-wood-dark">
                <Swords size={40} className="text-wood-dark" />
              </div>
              <h1 className="font-display text-3xl font-bold text-gold mb-2">进攻模式</h1>
              <p className="text-parchment/70 text-sm mb-6">搜索对手村庄，部署军队掠夺资源与奖杯</p>

              {/* 军队预览 */}
              <div className="mb-6 rounded-xl bg-black/30 border border-wood-dark/50 p-3">
                <p className="text-xs font-semibold text-parchment/60 mb-2">你的军队 · {armyHousing} 人口</p>
                {army.length === 0 ? (
                  <p className="text-sm text-red-300">尚无军队，请先前往村庄训练</p>
                ) : (
                  <div className="flex flex-wrap justify-center gap-2">
                    {army.map((g) => (
                      <span key={g.type} className="hud-chip text-xs">
                        {TROOP_EMOJI[g.type]} {TROOPS[g.type].name} ×{g.count}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button onClick={onSearch} disabled={armyHousing === 0}
                className="btn-gold w-full py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed">
                <Search size={18} /> 搜索对手
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 搜索中 */}
      {phase === 'searching' && (
        <div className="flex h-full items-center justify-center bg-gradient-to-b from-[#7eb8e8] to-[#4f8a32]">
          <div className="text-center">
            <Loader2 size={48} className="mx-auto mb-4 animate-spin text-gold" />
            <p className="font-display text-xl text-parchment">正在搜索对手…</p>
          </div>
        </div>
      )}

      {/* 战斗中 HUD */}
      {phase === 'battling' && combat && (
        <BattleHud combat={combat} />
      )}

      {/* 准备进攻 */}
      {phase === 'ready' && target && (
        <div className="pointer-events-auto absolute bottom-4 left-1/2 z-30 -translate-x-1/2 animate-pop">
          <div className="panel flex items-center gap-4 px-5 py-3">
            <div className="text-center">
              <p className="text-xs text-parchment/60">对手</p>
              <p className="font-display font-bold text-gold">{target.username}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-parchment/60">奖杯</p>
              <p className="font-bold text-trophy">{target.trophies}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-parchment/60">大本营</p>
              <p className="font-bold text-parchment">TH{target.townHallLevel}</p>
            </div>
            <button onClick={onBattle} className="btn-danger !px-5 !py-2.5">
              <Flag size={16} /> 开始进攻
            </button>
          </div>
        </div>
      )}

      {/* 战斗结果 */}
      {phase === 'result' && result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="panel max-w-md w-[92%] p-8 text-center animate-pop">
            <h2 className="font-display text-2xl font-bold text-gold mb-1">战斗结束</h2>
            <p className="text-parchment/60 text-sm mb-5">{result.stars === 0 ? '进攻失败' : result.stars === 3 ? '完美胜利！' : '胜利'}</p>

            {/* 星星 */}
            <div className="flex justify-center gap-2 mb-6">
              {[0, 1, 2].map((i) => (
                <Star key={i} size={48} className={i < result.stars ? 'text-gold fill-gold' : 'text-wood-dark/50'}
                  fill={i < result.stars ? 'currentColor' : 'none'} />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 mb-6 text-sm">
              <div className="rounded-lg bg-black/30 border border-wood-dark/40 p-3">
                <p className="text-xs text-parchment/60">摧毁率</p>
                <p className="font-display text-xl font-bold text-gold">{result.destruction}%</p>
              </div>
              <div className="rounded-lg bg-black/30 border border-wood-dark/40 p-3">
                <p className="text-xs text-parchment/60">奖杯变化</p>
                <p className={`font-display text-xl font-bold ${result.trophyDelta >= 0 ? 'text-grass-light' : 'text-red-400'}`}>
                  {result.trophyDelta >= 0 ? '+' : ''}{result.trophyDelta}
                </p>
              </div>
              <div className="rounded-lg bg-black/30 border border-wood-dark/40 p-3">
                <p className="text-xs text-parchment/60 flex items-center justify-center gap-1"><Coins size={12} /> 掠夺金币</p>
                <p className="font-display text-lg font-bold text-gold">{result.rewardGold.toLocaleString()}</p>
              </div>
              <div className="rounded-lg bg-black/30 border border-wood-dark/40 p-3">
                <p className="text-xs text-parchment/60 flex items-center justify-center gap-1"><Droplet size={12} /> 掠夺圣水</p>
                <p className="font-display text-lg font-bold text-elixir">{result.rewardElixir.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={reset} className="btn-wood flex-1 py-2.5">
                <RotateCcw size={16} /> 再来一局
              </button>
              <button onClick={() => nav('/game')} className="btn-gold flex-1 py-2.5">
                返回村庄
              </button>
            </div>
          </div>
        </div>
      )}

      <Toasts />
    </div>
  )
}

// ---- 战斗 3D 画布 ----
function BattleCanvas({
  target, combat, battling, onFinish, forceTick,
}: {
  target: TargetSnapshot
  combat: CombatState | null
  battling: boolean
  onFinish: (s: CombatState) => void
  forceTick: (f: (x: number) => number) => void
}) {
  const stateRef = useRef<CombatState | null>(combat)
  if (combat) stateRef.current = combat

  return (
    <Canvas shadows dpr={[1, 2]} className="absolute inset-0">
      <color attach="background" args={['#9ec9e8']} />
      <fog attach="fog" args={['#9ec9e8', 30, 60]} />
      <PerspectiveCamera makeDefault position={[18, 22, 18]} fov={42} />
      <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={14} maxDistance={36}
        minPolarAngle={Math.PI / 6} maxPolarAngle={Math.PI / 2.4} enableDamping />
      <hemisphereLight args={['#cfe8ff', '#5a7a3a', 0.9]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[14, 22, 8]} intensity={1.5} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18}
        shadow-camera-top={18} shadow-camera-bottom={-18} shadow-camera-near={1} shadow-camera-far={60} />
      {/* 地形 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[VILLAGE_SIZE, VILLAGE_SIZE]} />
        <meshStandardMaterial color="#6fae4a" />
      </mesh>
      <gridHelper args={[VILLAGE_SIZE, VILLAGE_SIZE, '#4f8a32', '#5a9a3a']} position={[0, 0, 0]} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={VILLAGE_SIZE} blur={2.4} far={6} />

      {target.buildings.map((b) => (
        <Building3D key={b.id} type={b.type} level={b.level} gx={b.grid_x} gy={b.grid_y}
          destroyed={stateRef.current?.buildings.find((x) => x.id === b.id)?.destroyed}
          damaged={stateRef.current?.buildings.find((x) => x.id === b.id)
            ? 1 - (stateRef.current!.buildings.find((x) => x.id === b.id)!.hp / stateRef.current!.buildings.find((x) => x.id === b.id)!.maxHp)
            : 0}
        />
      ))}

      {/* 部队 */}
      {stateRef.current?.troops.filter((t) => !t.dead).map((t) => (
        <Troop3D key={t.id} troop={t} />
      ))}

      {/* 弹道 */}
      {stateRef.current?.projectiles.map((p) => (
        <Projectile3D key={p.id} p={p} />
      ))}

      {battling && stateRef.current && (
        <SimDriver stateRef={stateRef} forceTick={forceTick} onFinish={onFinish} />
      )}
    </Canvas>
  )
}

function SimDriver({
  stateRef, forceTick, onFinish,
}: {
  stateRef: React.MutableRefObject<CombatState | null>
  forceTick: (f: (x: number) => number) => void
  onFinish: (s: CombatState) => void
}) {
  const finishedRef = useRef(false)
  useFrame((_, delta) => {
    const s = stateRef.current
    if (!s || finishedRef.current) return
    // 限制步长，避免大跳
    const dt = Math.min(delta, 0.05)
    stepCombat(s, dt)
    forceTick((x) => (x + 1) % 1000000)
    if (s.finished) {
      finishedRef.current = true
      onFinish(s)
    }
  })
  return null
}

function Troop3D({ troop }: { troop: CombatTroop }) {
  const ref = useRef<THREE.Group>(null)
  const color = TROOP_COLOR[troop.type] ?? '#ddd'
  useFrame(() => {
    if (ref.current) {
      ref.current.position.set(troop.x, 0, troop.z)
    }
  })
  return (
    <group ref={ref} position={[troop.x, 0, troop.z]}>
      <mesh castShadow position={[0, 0.3, 0]}>
        <capsuleGeometry args={[0.25, 0.4, 4, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* 头 */}
      <mesh castShadow position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial color="#f0c090" />
      </mesh>
      {/* 血条 */}
      <mesh position={[0, 1.1, 0]}>
        <planeGeometry args={[0.6, 0.08]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[-0.3 + 0.3 * (troop.hp / troop.maxHp), 1.1, 0.01]}>
        <planeGeometry args={[0.6 * (troop.hp / troop.maxHp), 0.06]} />
        <meshBasicMaterial color={troop.hp / troop.maxHp > 0.5 ? '#4ade80' : '#ef4444'} />
      </mesh>
    </group>
  )
}

function Projectile3D({ p }: { p: Projectile }) {
  const x = p.fromX + (p.toX - p.fromX) * p.t
  const z = p.fromZ + (p.toZ - p.fromZ) * p.t
  const y = 1 + Math.sin(p.t * Math.PI) * 2
  return (
    <mesh position={[x, y, z]}>
      <sphereGeometry args={[0.12, 6, 6]} />
      <meshBasicMaterial color={p.color} />
    </mesh>
  )
}

// ---- 战斗 HUD ----
function BattleHud({ combat }: { combat: CombatState }) {
  const aliveTroops = combat.troops.filter((t) => !t.dead).length
  return (
    <>
      <div className="pointer-events-none absolute top-16 left-1/2 z-30 -translate-x-1/2">
        <div className="panel flex items-center gap-4 px-5 py-2.5">
          <div className="text-center">
            <p className="text-xs text-parchment/60">摧毁</p>
            <p className="font-display text-lg font-bold text-gold">{combat.destructionPct}%</p>
          </div>
          <div className="w-px h-8 bg-wood-dark/50" />
          <div className="text-center">
            <p className="text-xs text-parchment/60">存活</p>
            <p className="font-display text-lg font-bold text-grass-light">{aliveTroops}</p>
          </div>
          <div className="w-px h-8 bg-wood-dark/50" />
          <div className="text-center">
            <p className="text-xs text-parchment/60">时间</p>
            <p className="font-display text-lg font-bold text-parchment">{Math.max(0, 90 - Math.floor(combat.timeElapsed))}s</p>
          </div>
          <div className="w-px h-8 bg-wood-dark/50" />
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <Star key={i} size={20}
                className={combat.stars > i ? 'text-gold fill-gold' : 'text-wood-dark/50'}
                fill={combat.stars > i ? 'currentColor' : 'none'} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

const TROOP_COLOR: Record<string, string> = {
  barbarian: '#c89060', archer: '#4a9a6a', giant: '#8a7a6a', goblin: '#6a9a3a', wizard: '#6a3a9a', wallbreaker: '#3a3a3a',
}
const TROOP_EMOJI: Record<string, string> = {
  barbarian: '🪓', archer: '🏹', giant: '🛡️', goblin: '👹', wizard: '🧙', wallbreaker: '💣',
}
