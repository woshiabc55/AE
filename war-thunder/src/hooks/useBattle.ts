/**
 * 战斗控制器 — 将引擎接入 React
 *
 * 职责：
 * - 初始化引擎与战场
 * - 生成玩家与敌方载具
 * - 运行 60FPS 主循环
 * - 处理输入（WASD 移动、鼠标瞄准、点击开火、数字键切弹）
 * - 命中检测与损伤结算
 * - 暴露战斗状态供 UI 渲染
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Engine,
  spawnVehicle,
  updateVehicle,
  driveVehicle,
  rotateTurret,
  fire,
  getCurrentShell,
  switchShell,
  getArmorPlate,
  buildShellDb,
  resolveHit,
  applySpallToVehicle,
  isVehicleDestroyed,
  createShell,
  advanceShell,
  createDefaultMap,
  updateCaptureZone,
  isInZone,
  buildTankAI,
  runTankAI,
  VEHICLE_MAP,
  type VehicleRuntime,
  type ShellDefinition,
  type Vec2,
  type Team,
  type ArmorSide,
} from '@engine/index'
import { usePlayerStore, type BattleResult } from '../store/usePlayerStore'

export interface BattleSnapshot {
  player: VehicleRuntime | null
  enemies: VehicleRuntime[]
  shells: Array<{ id: number; pos: Vec2; heading: number }>
  explosions: Array<{ id: number; pos: Vec2; age: number; size: number }>
  captureZones: Array<{ id: number; name: string; pos: Vec2; progress: number; owner: Team | null }>
  kills: number
  caps: number
  damage: number
  timeAlive: number
  victory: boolean | null
  spawnPoints: number
  cameraPos: Vec2
  hitMarker: number // 命中标记时间戳
  lastHit: { time: number; outcome: string } | null
}

const initialSnapshot: BattleSnapshot = {
  player: null,
  enemies: [],
  shells: [],
  explosions: [],
  captureZones: [],
  kills: 0,
  caps: 0,
  damage: 0,
  timeAlive: 0,
  victory: null,
  spawnPoints: 150,
  cameraPos: { x: 0, y: 0 },
  hitMarker: 0,
  lastHit: null,
}

export function useBattle() {
  const navigate = useNavigate()
  const lineup = usePlayerStore((s) => s.lineup)
  const applyBattleResult = usePlayerStore((s) => s.applyBattleResult)

  const engineRef = useRef<Engine | null>(null)
  const playerRef = useRef<VehicleRuntime | null>(null)
  const enemiesRef = useRef<VehicleRuntime[]>([])
  const shellsRef = useRef<Array<{ id: number; state: any; shooterId: number; team: Team }>>([])
  const explosionsRef = useRef<Array<{ id: number; pos: Vec2; age: number; size: number }>>([])
  const aiTreesRef = useRef<Map<number, any>>(new Map())
  const aiStateRef = useRef<Map<number, { patrolPoint?: Vec2; target?: VehicleRuntime }>>(new Map())
  const mapRef = useRef(createDefaultMap())
  const keysRef = useRef<Set<string>>(new Set())
  const mouseRef = useRef<{ x: number; y: number; firing: boolean }>({ x: 0, y: 0, firing: false })
  const cameraRef = useRef<Vec2>({ x: 1000, y: 1000 })
  const statsRef = useRef({ kills: 0, caps: 0, damage: 0, timeAlive: 0 })
  const nextShellIdRef = useRef(1)
  const nextExplosionIdRef = useRef(1)
  const shellDbRef = useRef<Map<string, ShellDefinition>>(buildShellDb())
  const finishedRef = useRef(false)
  const lastHitRef = useRef<{ time: number; outcome: string } | null>(null)

  // 暴露给 Battle.tsx 的弹药查询（避免组件直接访问引擎）
  if (typeof window !== 'undefined') {
    ;(window as any).__shellDb = shellDbRef.current
  }

  const [snapshot, setSnapshot] = useState<BattleSnapshot>(initialSnapshot)

  /** 初始化战场 */
  const initBattle = useCallback(() => {
    const engine = new Engine()
    engineRef.current = engine
    const map = mapRef.current

    // 玩家载具（队列第一辆）
    const playerDef = VEHICLE_MAP[lineup[0]] ?? VEHICLE_MAP['m4_sherman']
    const spawnA = map.spawnPoints.find((s) => s.team === 'A')!.positions[0]
    const player = spawnVehicle(1, playerDef, { ...spawnA }, 0, 'A')
    playerRef.current = player

    // 敌方载具（生成 4 辆）
    const enemyDefs = ['tiger_h1', 'pz_iv_g', 'is2', 'churchill_mk7']
      .map((id) => VEHICLE_MAP[id])
      .filter(Boolean)
    const enemies: VehicleRuntime[] = []
    const spawnB = map.spawnPoints.find((s) => s.team === 'B')!.positions
    enemyDefs.forEach((def, i) => {
      const pos = spawnB[i % spawnB.length]
      const e = spawnVehicle(100 + i, def, { ...pos }, 180, 'B')
      enemies.push(e)
      aiTreesRef.current.set(e.id, buildTankAI())
      aiStateRef.current.set(e.id, {})
    })
    enemiesRef.current = enemies
    cameraRef.current = { ...player.position }

    statsRef.current = { kills: 0, caps: 0, damage: 0, timeAlive: 0 }
    finishedRef.current = false
  }, [lineup])

  /** 开火：创建弹丸 */
  const fireShell = useCallback((shooter: VehicleRuntime) => {
    const shell = getCurrentShell(shooter, shellDbRef.current)
    if (!shell) return
    const ok = fire(shooter)
    if (!ok) return

    const rad = (shooter.turretHeading * Math.PI) / 180
    const muzzleOffset = 6
    const origin: Vec2 = {
      x: shooter.position.x + Math.cos(rad) * muzzleOffset,
      y: shooter.position.y + Math.sin(rad) * muzzleOffset,
    }
    const shellState = createShell(
      nextShellIdRef.current++,
      shell,
      origin,
      shooter.turretHeading,
      shooter.id,
      shooter.team,
    )
    shellsRef.current.push({ id: shellState.id, state: shellState, shooterId: shooter.id, team: shooter.team })
  }, [])

  /** 处理弹丸命中 */
  const processShellHits = useCallback(() => {
    const player = playerRef.current
    const allTargets = [player, ...enemiesRef.current].filter(Boolean) as VehicleRuntime[]

    const remaining: typeof shellsRef.current = []
    for (const item of shellsRef.current) {
      const s = item.state
      const alive = advanceShell(s, 1 / 60)
      if (!alive) continue

      // 命中检测：检查所有敌方载具
      let hit = false
      for (const target of allTargets) {
        if (!target.alive) continue
        if (target.team === item.team) continue // 不打友军
        const dx = s.position.x - target.position.x
        const dy = s.position.y - target.position.y
        const distSq = dx * dx + dy * dy
        if (distSq < 64) {
          // 命中！判定侧面（简化：根据相对方位）
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI
          const relAngle = ((angle - target.heading + 540) % 360) - 180
          const side: ArmorSide =
            Math.abs(relAngle) < 45 ? 'front' :
            Math.abs(relAngle) < 135 ? 'side' : 'rear'
          const plate = getArmorPlate(target, side, 0) ?? target.def.hull[side][0]

          // 入射角（简化）
          const impactAngle = Math.abs(relAngle) % 90
          const hitContext = {
            shell: s.def,
            impactVelocity: s.speed,
            impactAngle,
            plate,
            side,
          }
          // 命中点（载具本地坐标）
          const hitPoint: Vec2 = { x: dx / 8, y: dy / 8 }
          const result = resolveHit(hitContext, { rng: Math.random(), hitPoint })

          // 爆炸效果
          explosionsRef.current.push({
            id: nextExplosionIdRef.current++,
            pos: { ...s.position },
            age: 0,
            size: result.outcome === 'penetrated' ? 20 : 12,
          })

          if (result.outcome === 'penetrated' || result.outcome === 'overmatch') {
            const dmgResult = applySpallToVehicle(
              target.modules,
              target.crew,
              result.spallCone,
              target.fire,
              Math.random,
            )
            const status = isVehicleDestroyed(target.modules, target.crew)
            if (status.destroyed) {
              target.alive = false
              if (item.team === 'A') {
                statsRef.current.kills++
              }
            }
            statsRef.current.damage += dmgResult.totalDamage

            // 标记命中（仅玩家视角）
            if (item.shooterId === player?.id) {
              lastHitRef.current = { time: Date.now(), outcome: 'penetrated' }
            }
          } else if (result.outcome === 'bounced') {
            if (item.shooterId === player?.id) {
              lastHitRef.current = { time: Date.now(), outcome: 'bounced' }
            }
          } else {
            if (item.shooterId === player?.id) {
              lastHitRef.current = { time: Date.now(), outcome: 'blocked' }
            }
          }
          hit = true
          break
        }
      }
      if (!hit) remaining.push(item)
    }
    shellsRef.current = remaining
  }, [])

  /** 更新占领点 */
  const updateZones = useCallback(() => {
    const player = playerRef.current
    const map = mapRef.current
    for (const zone of map.captureZones) {
      const aIn = player && player.alive && isInZone(player.position, zone) ? 1 : 0
      const bIn = enemiesRef.current.filter((e) => e.alive && isInZone(e.position, zone)).length
      const r = updateCaptureZone(zone, aIn, bIn, 1 / 60)
      if (r.captured && r.byTeam === 'A') {
        statsRef.current.caps++
      }
    }
  }, [])

  /** 主循环 */
  const tick = useCallback(() => {
    if (finishedRef.current) return
    const player = playerRef.current
    if (!player) return

    const dt = 1 / 60
    statsRef.current.timeAlive += dt

    // === 玩家输入 ===
    if (player.alive) {
      const keys = keysRef.current
      const throttle = (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0)
      const steer = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0)
      driveVehicle(player, throttle, steer, dt)

      // 鼠标瞄准：将屏幕坐标转世界坐标
      const mouse = mouseRef.current
      const worldMouse: Vec2 = {
        x: mouse.x + cameraRef.current.x,
        y: mouse.y + cameraRef.current.y,
      }
      const desiredTurret = (Math.atan2(
        worldMouse.y - player.position.y,
        worldMouse.x - player.position.x,
      ) * 180) / Math.PI
      rotateTurret(player, desiredTurret, dt)

      // 开火
      if (mouse.firing) {
        fireShell(player)
      }

      // 切弹（1-4 键）
      if (keys.has('1')) switchShell(player, player.def.shells[0])
      if (keys.has('2')) switchShell(player, player.def.shells[1])
      if (keys.has('3')) switchShell(player, player.def.shells[2])
    }
    updateVehicle(player, dt)

    // === 敌方 AI ===
    const enemies = enemiesRef.current
    for (const e of enemies) {
      if (!e.alive) continue
      const tree = aiTreesRef.current.get(e.id)
      const state = aiStateRef.current.get(e.id) ?? {}
      const allPlayerSide = player.alive ? [player] : []
      runTankAI(e, allPlayerSide, shellDbRef.current, mapRef.current.captureZones.map((z) => z.position), dt, tree, state)
      aiStateRef.current.set(e.id, state)
      updateVehicle(e, dt)

      // AI 开火判定（在 engageTarget 内已处理，这里补充创建弹丸）
      if (e.reloadTimer <= 0 && e.alive) {
        const target = state.target
        if (target && target.alive) {
          const dx = target.position.x - e.position.x
          const dy = target.position.y - e.position.y
          const dist = Math.hypot(dx, dy)
          if (dist < 1500) {
            const desired = (Math.atan2(dy, dx) * 180) / Math.PI
            const err = Math.abs(((desired - e.turretHeading + 540) % 360) - 180)
            if (err < 3) fireShell(e)
          }
        }
      }
    }

    // === 弹丸推进与命中 ===
    processShellHits()

    // === 占领点 ===
    updateZones()

    // === 爆炸更新 ===
    for (const ex of explosionsRef.current) ex.age += dt
    explosionsRef.current = explosionsRef.current.filter((e) => e.age < 0.5)

    // === 相机跟随 ===
    cameraRef.current.x += (player.position.x - cameraRef.current.x) * 0.1
    cameraRef.current.y += (player.position.y - cameraRef.current.y) * 0.1

    // === 胜负判定 ===
    const playerAlive = player.alive
    const enemiesAlive = enemies.filter((e) => e.alive).length
    const playerZones = mapRef.current.captureZones.filter((z) => z.owner === 'A').length
    const enemyZones = mapRef.current.captureZones.filter((z) => z.owner === 'B').length

    if (enemiesAlive === 0 || playerZones >= 2) {
      finishBattle(true)
    } else if (!playerAlive || enemyZones >= 2) {
      finishBattle(false)
    }

    // === 更新快照 ===
    setSnapshot({
      player: { ...player, modules: player.modules.map((m) => ({ ...m })), crew: player.crew.map((c) => ({ ...c })) },
      enemies: enemies.map((e) => ({ ...e, modules: e.modules.map((m) => ({ ...m })), crew: e.crew.map((c) => ({ ...c })) })),
      shells: shellsRef.current.map((s) => ({ id: s.id, pos: { ...s.state.position }, heading: s.state.def ? 0 : 0 })),
      explosions: explosionsRef.current.map((e) => ({ ...e, pos: { ...e.pos } })),
      captureZones: mapRef.current.captureZones.map((z) => ({ id: z.id, name: z.name, pos: { ...z.position }, progress: z.progress, owner: z.owner })),
      kills: statsRef.current.kills,
      caps: statsRef.current.caps,
      damage: Math.round(statsRef.current.damage),
      timeAlive: statsRef.current.timeAlive,
      victory: null,
      spawnPoints: 150,
      cameraPos: { ...cameraRef.current },
      hitMarker: Date.now(),
      lastHit: lastHitRef.current,
    })
  }, [fireShell, processShellHits, updateZones])

  /** 结束战斗 */
  const finishBattle = useCallback((victory: boolean) => {
    if (finishedRef.current) return
    finishedRef.current = true
    const player = playerRef.current
    if (!player) return
    const result: BattleResult = {
      victory,
      kills: statsRef.current.kills,
      caps: statsRef.current.caps,
      assists: 0,
      damage: Math.round(statsRef.current.damage),
      timeAlive: statsRef.current.timeAlive,
      rp: Math.round((statsRef.current.kills * 200 + statsRef.current.caps * 300 + statsRef.current.damage * 0.05) * (victory ? 1.5 : 1)),
      sl: Math.round((statsRef.current.kills * 800 + statsRef.current.caps * 1200 + statsRef.current.damage * 0.15) * (victory ? 1.5 : 1)),
      vehicleId: lineup[0],
    }
    applyBattleResult(result)
    setTimeout(() => navigate('/results'), 1500)
  }, [lineup, applyBattleResult, navigate])

  /** 输入绑定 */
  useEffect(() => {
    initBattle()
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key.toLowerCase())
      if (e.key === ' ') {
        e.preventDefault()
        const p = playerRef.current
        if (p) fireShell(p)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [initBattle, fireShell])

  /** 主循环 */
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const loop = (ts: number) => {
      const dt = ts - last
      if (dt >= 16) {
        last = ts
        tick()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [tick])

  /** 鼠标输入 */
  const handleMouseMove = useCallback((x: number, y: number) => {
    mouseRef.current.x = x
    mouseRef.current.y = y
  }, [])

  const handleMouseDown = useCallback(() => {
    mouseRef.current.firing = true
  }, [])

  const handleMouseUp = useCallback(() => {
    mouseRef.current.firing = false
  }, [])

  const handleSwitchShell = useCallback((index: number) => {
    const p = playerRef.current
    if (!p) return
    const shellId = p.def.shells[index]
    if (shellId) switchShell(p, shellId)
  }, [])

  return {
    snapshot,
    cameraPos: cameraRef.current,
    handleMouseMove,
    handleMouseDown,
    handleMouseUp,
    handleSwitchShell,
  }
}
