// 客户端战斗模拟引擎 —— 实时演算进攻过程
import { BUILDINGS, TROOPS, buildingHp, buildingDps, type BuildingDef, type TroopDef, VILLAGE_SIZE } from '@shared/gameData'

export interface CombatBuilding {
  id: number
  type: string
  level: number
  gx: number
  gy: number
  def: BuildingDef
  hp: number
  maxHp: number
  destroyed: boolean
  // 世界坐标中心
  cx: number
  cy: number
}

export interface CombatTroop {
  id: number
  type: string
  def: TroopDef
  x: number // 世界坐标
  z: number
  hp: number
  maxHp: number
  targetId: number | null
  cooldown: number
  dead: boolean
}

export interface Projectile {
  id: number
  fromX: number
  fromZ: number
  toX: number
  toZ: number
  t: number // 0..1
  color: string
}

export interface CombatState {
  buildings: CombatBuilding[]
  troops: CombatTroop[]
  projectiles: Projectile[]
  destroyedCount: number
  totalCount: number
  destructionPct: number
  thDestroyed: boolean
  timeElapsed: number
  finished: boolean
  stars: number
}

let _id = 1
const nextId = () => _id++

export function gridToWorldCenter(gx: number, gy: number, size: number): [number, number] {
  return [gx + size / 2 - VILLAGE_SIZE / 2, gy + size / 2 - VILLAGE_SIZE / 2]
}

export function dist(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz)
}

// 初始化战斗状态
export function createCombat(
  targetBuildings: { id: number; type: string; level: number; grid_x: number; grid_y: number }[],
  army: { type: string; count: number }[],
): CombatState {
  const buildings: CombatBuilding[] = targetBuildings.map((b) => {
    const def = BUILDINGS[b.type]
    const size = def?.size ?? 1
    const [cx, cy] = gridToWorldCenter(b.grid_x, b.grid_y, size)
    const hp = buildingHp(def, b.level)
    return { id: b.id, type: b.type, level: b.level, gx: b.grid_x, gy: b.grid_y, def, hp, maxHp: hp, destroyed: false, cx, cy }
  })

  // 部署军队：从边缘均匀分布生成
  const troops: CombatTroop[] = []
  let idx = 0
  for (const group of army) {
    const def = TROOPS[group.type]
    if (!def) continue
    for (let i = 0; i < group.count; i++) {
      const angle = (idx / Math.max(1, army.reduce((s, g) => s + g.count, 0))) * Math.PI * 2
      const r = VILLAGE_SIZE / 2 + 1.5
      const x = Math.cos(angle) * r
      const z = Math.sin(angle) * r
      troops.push({
        id: nextId(),
        type: group.type,
        def,
        x,
        z,
        hp: def.hp,
        maxHp: def.hp,
        targetId: null,
        cooldown: 0,
        dead: false,
      })
      idx++
    }
  }

  return {
    buildings,
    troops,
    projectiles: [],
    destroyedCount: 0,
    totalCount: buildings.length,
    destructionPct: 0,
    thDestroyed: false,
    timeElapsed: 0,
    finished: false,
    stars: 0,
  }
}

// 选择目标建筑
function pickTarget(troop: CombatTroop, buildings: CombatBuilding[]): CombatBuilding | null {
  const alive = buildings.filter((b) => !b.destroyed)
  if (alive.length === 0) return null
  const pref = troop.def.target

  let pool = alive
  if (pref === 'defense') pool = alive.filter((b) => b.def.category === 'defense')
  else if (pref === 'resource') pool = alive.filter((b) => b.def.category === 'resource')
  else if (pref === 'wall') pool = alive.filter((b) => b.def.isWall)

  if (pool.length === 0) pool = alive

  // 选最近的
  let best: CombatBuilding | null = null
  let bestD = Infinity
  for (const b of pool) {
    const d = dist(troop.x, troop.z, b.cx, b.cy)
    if (d < bestD) { bestD = d; best = b }
  }
  return best
}

// 推进模拟一步（dt 秒）
export function stepCombat(state: CombatState, dt: number): void {
  if (state.finished) return
  state.timeElapsed += dt
  const MAX_TIME = 90
  if (state.timeElapsed > MAX_TIME) { finalize(state); return }

  const aliveTroops = state.troops.filter((t) => !t.dead)
  const aliveBuildings = state.buildings.filter((b) => !b.destroyed)

  if (aliveTroops.length === 0 || aliveBuildings.length === 0) { finalize(state); return }

  // 1. 部队行动
  for (const troop of aliveTroops) {
    if (troop.hp <= 0) { troop.dead = true; continue }
    // 选择/验证目标
    let target = troop.targetId ? state.buildings.find((b) => b.id === troop.targetId && !b.destroyed) : null
    if (!target) {
      target = pickTarget(troop, state.buildings)
      troop.targetId = target?.id ?? null
    }
    if (!target) continue

    const d = dist(troop.x, troop.z, target.cx, target.cy)
    const range = Math.max(0.5, troop.def.range)
    if (d > range) {
      // 移动靠近
      const dx = target.cx - troop.x
      const dz = target.cy - troop.z
      const len = Math.hypot(dx, dz) || 1
      const step = troop.def.speed * dt
      troop.x += (dx / len) * Math.min(step, d - range + 0.1)
      troop.z += (dz / len) * Math.min(step, d - range + 0.1)
    } else {
      // 攻击
      troop.cooldown -= dt
      if (troop.cooldown <= 0) {
        troop.cooldown = troop.def.attackInterval
        const dmg = troop.def.dps * troop.def.attackInterval
        target.hp -= dmg
        // 溅射
        if (troop.def.splash) {
          for (const b of state.buildings) {
            if (b.id === target.id || b.destroyed) continue
            if (dist(b.cx, b.cy, target.cx, target.cy) < 1.5) b.hp -= dmg * 0.5
          }
        }
        // 弹道视觉效果
        state.projectiles.push({
          id: nextId(),
          fromX: troop.x, fromZ: troop.z,
          toX: target.cx, toZ: target.cy,
          t: 0,
          color: projectileColor(troop.type),
        })
        if (target.hp <= 0) {
          target.destroyed = true
          state.destroyedCount++
          if (target.type === 'townhall') state.thDestroyed = true
          troop.targetId = null
        }
      }
    }
  }

  // 2. 防御建筑行动
  for (const b of aliveBuildings) {
    const def = b.def
    if (!def.baseDps) continue
    const range = def.range ?? 6
    // 找射程内最近部队
    let bestT: CombatTroop | null = null
    let bestD = Infinity
    for (const t of aliveTroops) {
      if (t.dead) continue
      if (def.attackTargets === 'air' && !t.def.isAir) continue
      if (def.attackTargets === 'ground' && t.def.isAir) continue
      const d = dist(b.cx, b.cy, t.x, t.z)
      if (d <= range && d < bestD) { bestD = d; bestT = t }
    }
    if (!bestT) continue
    const interval = def.attackInterval ?? 1
    // 简化：直接按时间比例扣血
    const dmg = buildingDps(def, b.level) * dt
    bestT.hp -= dmg
    if (bestT.hp <= 0) bestT.dead = true
    // 迫击炮/法师塔溅射
    if (def.splash) {
      for (const t of aliveTroops) {
        if (t.id === bestT.id || t.dead) continue
        if (dist(t.x, t.z, bestT.x, bestT.z) < 1.5) t.hp -= dmg * 0.4
        if (t.hp <= 0) t.dead = true
      }
    }
    // 防御弹道（低频）
    if (Math.random() < dt / interval) {
      state.projectiles.push({
        id: nextId(),
        fromX: b.cx, fromZ: b.cy,
        toX: bestT.x, toZ: bestT.z,
        t: 0,
        color: '#ffd166',
      })
    }
  }

  // 3. 弹道推进
  for (const p of state.projectiles) p.t += dt * 4
  state.projectiles = state.projectiles.filter((p) => p.t < 1)

  // 4. 统计
  state.destructionPct = Math.round((state.destroyedCount / state.totalCount) * 100)
  if (state.destructionPct >= 100) finalize(state)
}

function projectileColor(type: string): string {
  if (type === 'wizard') return '#b14ad8'
  if (type === 'archer') return '#ff8c2b'
  if (type === 'wallbreaker') return '#ff4444'
  return '#ffe08a'
}

function finalize(state: CombatState): void {
  state.finished = true
  state.destructionPct = Math.round((state.destroyedCount / state.totalCount) * 100)
  let stars = 0
  if (state.destructionPct >= 50) stars++
  if (state.thDestroyed) stars++
  if (state.destructionPct >= 100) stars++
  state.stars = stars
}
