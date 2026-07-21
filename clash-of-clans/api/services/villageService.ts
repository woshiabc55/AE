import { query, withTransaction } from '../db.js'
import {
  BUILDINGS, VILLAGE_SIZE, buildingCost, buildSeconds, buildingProduction,
  storageCapacity, thUpgradeCost, thUpgradeSeconds,
} from '../../shared/gameData.js'
import type { ResourceKind } from '../../shared/gameData.js'

export interface BuildingRow {
  id: number
  village_id: number
  type: string
  level: number
  grid_x: number
  grid_y: number
  state: string
  complete_at: string | null
  last_collected: string
}

export interface VillageRow {
  id: number
  user_id: number
  town_hall_level: number
  gold: number
  elixir: number
  gems: number
  builder_huts: number
  attacks_won: number
  attacks_lost: number
  defenses_won: number
  defenses_lost: number
  best_destruction: number
}

function tilesOf(type: string, x: number, y: number): string[] {
  const size = BUILDINGS[type]?.size ?? 1
  const tiles: string[] = []
  for (let dx = 0; dx < size; dx++)
    for (let dy = 0; dy < size; dy++) tiles.push(`${x + dx},${y + dy}`)
  return tiles
}

function inBounds(type: string, x: number, y: number): boolean {
  const size = BUILDINGS[type]?.size ?? 1
  return x >= 0 && y >= 0 && x + size <= VILLAGE_SIZE && y + size <= VILLAGE_SIZE
}

function overlaps(buildings: BuildingRow[], type: string, x: number, y: number, ignoreId?: number): boolean {
  const tiles = new Set(tilesOf(type, x, y))
  for (const b of buildings) {
    if (b.id === ignoreId) continue
    for (const t of tilesOf(b.type, b.grid_x, b.grid_y)) {
      if (tiles.has(t)) return true
    }
  }
  return false
}

// 自动结算已完成的建造/升级
async function finalizeExpired(villageId: number): Promise<void> {
  const pending = await query<BuildingRow>(
    `SELECT * FROM buildings WHERE village_id=$1 AND state IN ('building','upgrading') AND complete_at IS NOT NULL AND complete_at <= now()`,
    [villageId],
  )
  for (const b of pending) {
    const newLevel = b.state === 'upgrading' ? b.level + 1 : b.level
    await query(`UPDATE buildings SET state='completed', complete_at=NULL, level=$1 WHERE id=$2`, [newLevel, b.id])
    if (b.type === 'townhall') {
      await query(`UPDATE villages SET town_hall_level=$1 WHERE id=$2`, [newLevel, villageId])
    }
    if (b.type === 'builderhut' && b.state === 'building') {
      await query(`UPDATE villages SET builder_huts = builder_huts + 1 WHERE id=$1`, [villageId])
    }
  }
}

export async function getVillageState(userId: number) {
  const village = (await query<VillageRow>(`SELECT * FROM villages WHERE user_id=$1`, [userId]))[0]
  if (!village) throw new HttpError(404, '村庄不存在')
  await finalizeExpired(village.id)
  const buildings = await query<BuildingRow>(`SELECT * FROM buildings WHERE village_id=$1 ORDER BY id`, [village.id])
  const troops = await query(`SELECT type, count FROM troops WHERE village_id=$1 ORDER BY id`, [village.id])
  const capGold = storageCapacity(buildings, 'gold')
  const capElixir = storageCapacity(buildings, 'elixir')
  return {
    village,
    buildings,
    troops,
    storageCap: { gold: capGold, elixir: capElixir },
  }
}

export async function getVillageAndBuildings(userId: number) {
  const village = (await query<VillageRow>(`SELECT * FROM villages WHERE user_id=$1`, [userId]))[0]
  if (!village) throw new HttpError(404, '村庄不存在')
  await finalizeExpired(village.id)
  const buildings = await query<BuildingRow>(`SELECT * FROM buildings WHERE village_id=$1 ORDER BY id`, [village.id])
  return { village, buildings }
}

export async function buildBuilding(userId: number, type: string, x: number, y: number) {
  const def = BUILDINGS[type]
  if (!def) throw new HttpError(400, '未知建筑类型')
  if (!inBounds(type, x, y)) throw new HttpError(400, '超出村庄边界')

  return withTransaction(async (q) => {
    const village = (await q<VillageRow>(`SELECT * FROM villages WHERE user_id=$1 FOR UPDATE`, [userId]))[0]
    if (!village) throw new HttpError(404, '村庄不存在')
    const buildings = await q<BuildingRow>(`SELECT * FROM buildings WHERE village_id=$1`, [village.id])
    if (def.unlockTH > village.town_hall_level) throw new HttpError(400, `需要大本营 ${def.unlockTH} 级`)
    const sameCount = buildings.filter((b) => b.type === type).length
    if (sameCount >= def.maxCount) throw new HttpError(400, `该建筑已达上限(${def.maxCount})`)
    const busy = buildings.filter((b) => b.state !== 'completed').length
    if (village.builder_huts - busy <= 0) throw new HttpError(400, '没有空闲的建筑工人')
    if (overlaps(buildings, type, x, y)) throw new HttpError(400, '与现有建筑重叠')

    const cost = buildingCost(def, 1)
    const res = def.costResource
    if (res && village[res] < cost) throw new HttpError(400, `${res} 不足`)
    if (res) await q(`UPDATE villages SET ${res}=${res}-${cost} WHERE id=$1`, [village.id])

    const secs = buildSeconds(def, 1)
    const state = secs === 0 ? 'completed' : 'building'
    const completeAt = secs === 0 ? null : new Date(Date.now() + secs * 1000)
    const rows = await q<BuildingRow>(
      `INSERT INTO buildings (village_id,type,level,grid_x,grid_y,state,complete_at,last_collected)
       VALUES ($1,$2,1,$3,$4,$5,$6,now()) RETURNING *`,
      [village.id, type, x, y, state, completeAt],
    )
    if (type === 'builderhut' && state === 'completed') {
      await q(`UPDATE villages SET builder_huts = builder_huts + 1 WHERE id=$1`, [village.id])
    }
    return rows[0]
  })
}

export async function upgradeBuilding(userId: number, buildingId: number) {
  return withTransaction(async (q) => {
    const building = (await q<BuildingRow>(`SELECT * FROM buildings WHERE id=$1`, [buildingId]))[0]
    if (!building) throw new HttpError(404, '建筑不存在')
    const village = (await q<VillageRow>(`SELECT * FROM villages WHERE id=$1 FOR UPDATE`, [building.village_id]))[0]
    if (village.user_id !== userId) throw new HttpError(403, '无权操作')
    const def = BUILDINGS[building.type]
    if (!def) throw new HttpError(400, '未知建筑')
    if (building.state !== 'completed') throw new HttpError(400, '建筑正在建造中')
    if (building.level >= def.maxLevel) throw new HttpError(400, '已达最高等级')

    const buildings = await q<BuildingRow>(`SELECT * FROM buildings WHERE village_id=$1`, [village.id])
    const busy = buildings.filter((b) => b.state !== 'completed').length
    if (village.builder_huts - busy <= 0) throw new HttpError(400, '没有空闲的建筑工人')

    let cost: number
    let secs: number
    let res: ResourceKind
    if (building.type === 'townhall') {
      cost = thUpgradeCost(building.level + 1)
      secs = thUpgradeSeconds(building.level + 1)
      res = 'gold'
    } else {
      cost = buildingCost(def, building.level + 1)
      secs = buildSeconds(def, building.level + 1)
      res = def.costResource as ResourceKind
    }
    if (res && village[res] < cost) throw new HttpError(400, `${res} 不足`)
    if (res) await q(`UPDATE villages SET ${res}=${res}-${cost} WHERE id=$1`, [village.id])

    const completeAt = secs === 0 ? null : new Date(Date.now() + secs * 1000)
    const state = secs === 0 ? 'completed' : 'upgrading'
    if (secs === 0 && building.type === 'townhall') {
      await q(`UPDATE villages SET town_hall_level=$1 WHERE id=$2`, [building.level + 1, village.id])
    }
    const rows = await q<BuildingRow>(
      `UPDATE buildings SET state=$1, complete_at=$2, level=$3 WHERE id=$4 RETURNING *`,
      [state, completeAt, secs === 0 ? building.level + 1 : building.level, buildingId],
    )
    return rows[0]
  })
}

export async function moveBuilding(userId: number, buildingId: number, x: number, y: number) {
  return withTransaction(async (q) => {
    const building = (await q<BuildingRow>(`SELECT * FROM buildings WHERE id=$1`, [buildingId]))[0]
    if (!building) throw new HttpError(404, '建筑不存在')
    const village = (await q<VillageRow>(`SELECT * FROM villages WHERE id=$1`, [building.village_id]))[0]
    if (village.user_id !== userId) throw new HttpError(403, '无权操作')
    if (!inBounds(building.type, x, y)) throw new HttpError(400, '超出村庄边界')
    const buildings = await q<BuildingRow>(`SELECT * FROM buildings WHERE village_id=$1`, [village.id])
    if (overlaps(buildings, building.type, x, y, buildingId)) throw new HttpError(400, '与现有建筑重叠')
    const rows = await q<BuildingRow>(`UPDATE buildings SET grid_x=$1, grid_y=$2 WHERE id=$3 RETURNING *`, [x, y, buildingId])
    return rows[0]
  })
}

export async function collectBuilding(userId: number, buildingId: number) {
  const building = (await query<BuildingRow>(`SELECT * FROM buildings WHERE id=$1`, [buildingId]))[0]
  if (!building) throw new HttpError(404, '建筑不存在')
  const village = (await query<VillageRow>(`SELECT * FROM villages WHERE id=$1`, [building.village_id]))[0]
  if (!village) throw new HttpError(404, '村庄不存在')
  if (village.user_id !== userId) throw new HttpError(403, '无权操作')
  return _collect(village, building)
}

export async function collectAll(userId: number) {
  const village = (await query<VillageRow>(`SELECT * FROM villages WHERE user_id=$1`, [userId]))[0]
  if (!village) throw new HttpError(404, '村庄不存在')
  const collectors = await query<BuildingRow>(
    `SELECT * FROM buildings WHERE village_id=$1 AND state='completed'`,
    [village.id],
  )
  let goldGain = 0
  let elixirGain = 0
  for (const b of collectors) {
    const def = BUILDINGS[b.type]
    if (!def?.produces) continue
    const elapsed = Math.max(0, (Date.now() - new Date(b.last_collected).getTime()) / 1000)
    const produced = buildingProduction(def, b.level) * elapsed
    const cap = storageCapacity(collectors, def.produces)
    const current = village[def.produces] + (def.produces === 'gold' ? goldGain : elixirGain)
    const add = Math.max(0, Math.min(produced, cap - current))
    if (def.produces === 'gold') goldGain += add
    else elixirGain += add
    await query(`UPDATE buildings SET last_collected=now() WHERE id=$1`, [b.id])
  }
  if (goldGain > 0) await query(`UPDATE villages SET gold=gold+$1 WHERE id=$2`, [Math.round(goldGain), village.id])
  if (elixirGain > 0) await query(`UPDATE villages SET elixir=elixir+$1 WHERE id=$2`, [Math.round(elixirGain), village.id])
  const updated = (await query<VillageRow>(`SELECT * FROM villages WHERE id=$1`, [village.id]))[0]
  return { goldGain: Math.round(goldGain), elixirGain: Math.round(elixirGain), village: updated }
}

async function _collect(village: VillageRow, building: BuildingRow) {
  const def = BUILDINGS[building.type]
  if (!def?.produces) throw new HttpError(400, '该建筑不可收集')
  const elapsed = Math.max(0, (Date.now() - new Date(building.last_collected).getTime()) / 1000)
  const produced = buildingProduction(def, building.level) * elapsed
  const all = await query<BuildingRow>(`SELECT * FROM buildings WHERE village_id=$1`, [village.id])
  const cap = storageCapacity(all, def.produces)
  const add = Math.max(0, Math.min(produced, cap - village[def.produces]))
  await query(`UPDATE villages SET ${def.produces}=${def.produces}+$1 WHERE id=$2`, [Math.round(add), village.id])
  await query(`UPDATE buildings SET last_collected=now() WHERE id=$1`, [building.id])
  const updated = (await query<VillageRow>(`SELECT * FROM villages WHERE id=$1`, [village.id]))[0]
  return { produced: Math.round(produced), collected: Math.round(add), village: updated }
}

export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}
