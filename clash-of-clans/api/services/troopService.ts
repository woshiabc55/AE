import { query, withTransaction } from '../db.js'
import { TROOPS, TROOP_UNLOCK_BY_BARRACKS, armyCapacity } from '../../shared/gameData.js'
import { getVillageAndBuildings, HttpError } from './villageService.js'

export async function trainTroops(userId: number, troopType: string, count: number) {
  const def = TROOPS[troopType]
  if (!def) throw new HttpError(400, '未知兵种')
  count = Math.floor(count)
  if (count <= 0) throw new HttpError(400, '数量需大于 0')

  const { village, buildings } = await getVillageAndBuildings(userId)
  const barracks = buildings.filter((b) => b.type === 'barracks' && b.state === 'completed')
  if (barracks.length === 0) throw new HttpError(400, '需要先建造兵营')
  const maxBarracksLevel = Math.max(...barracks.map((b) => b.level))
  const unlocked = TROOP_UNLOCK_BY_BARRACKS[maxBarracksLevel] || []
  if (!unlocked.includes(troopType)) throw new HttpError(400, '该兵种尚未解锁')

  return withTransaction(async (q) => {
    const v = (await q(`SELECT * FROM villages WHERE id=$1 FOR UPDATE`, [village.id]))[0]
    const totalCost = def.cost * count
    if (v[def.costResource] < totalCost) throw new HttpError(400, `${def.costResource} 不足`)
    const cap = armyCapacity(buildings)
    const troops = await q(`SELECT type, count FROM troops WHERE village_id=$1`, [village.id])
    const used = troops.reduce((s: number, t: any) => s + (TROOPS[t.type]?.housing ?? 0) * t.count, 0)
    const existing = (troops.find((t: any) => t.type === troopType) as any)?.count ?? 0
    if (used + def.housing * count > cap) throw new HttpError(400, '军队营地容量不足')

    await q(`UPDATE villages SET ${def.costResource}=${def.costResource}-${totalCost} WHERE id=$1`, [village.id])
    if (existing > 0) {
      await q(`UPDATE troops SET count=count+$1 WHERE village_id=$2 AND type=$3`, [count, village.id, troopType])
    } else {
      await q(`INSERT INTO troops (village_id,type,count) VALUES ($1,$2,$3)`, [village.id, troopType, count])
    }
    const updated = await q(`SELECT type, count FROM troops WHERE village_id=$1 ORDER BY id`, [village.id])
    return { troops: updated, capacity: { used: used + def.housing * count, cap } }
  })
}

export async function listTroops(userId: number) {
  const { village, buildings } = await getVillageAndBuildings(userId)
  const troops = await query(`SELECT type, count FROM troops WHERE village_id=$1 ORDER BY id`, [village.id])
  const cap = armyCapacity(buildings)
  const used = troops.reduce((s: number, t: any) => s + (TROOPS[t.type]?.housing ?? 0) * t.count, 0)
  return { troops, capacity: { used, cap } }
}

// 进攻开始：消耗军队（被用于进攻的兵种扣减）
export async function consumeTroops(userId: number, army: { type: string; count: number }[]) {
  return withTransaction(async (q) => {
    const v = (await q(`SELECT * FROM villages WHERE user_id=$1 FOR UPDATE`, [userId]))[0]
    if (!v) throw new HttpError(404, '村庄不存在')
    for (const a of army) {
      const def = TROOPS[a.type]
      if (!def) continue
      const row = (await q(`SELECT count FROM troops WHERE village_id=$1 AND type=$2`, [v.id, a.type]))[0]
      const have = row?.count ?? 0
      const use = Math.min(have, a.count)
      if (use > 0) {
        if (have - use <= 0) {
          await q(`DELETE FROM troops WHERE village_id=$1 AND type=$2`, [v.id, a.type])
        } else {
          await q(`UPDATE troops SET count=count-$1 WHERE village_id=$2 AND type=$3`, [use, v.id, a.type])
        }
      }
    }
  })
}
