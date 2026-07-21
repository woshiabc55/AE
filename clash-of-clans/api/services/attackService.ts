import { query, withTransaction } from '../db.js'
import { HttpError, getVillageAndBuildings } from './villageService.js'
import { consumeTroops } from './troopService.js'

const LOOT_RATE = 0.25 // 目标资源可被掠夺的比例
const LOOT_DESTRUCTION_FACTOR = 1 // 掠夺量随摧毁率线性增长

export interface TargetSnapshot {
  targetId: number
  username: string
  trophies: number
  townHallLevel: number
  gold: number
  elixir: number
  buildings: { id: number; type: string; level: number; grid_x: number; grid_y: number }[]
}

export async function findMatch(userId: number): Promise<TargetSnapshot> {
  const attacker = (await query<{ trophies: number }>(`SELECT trophies FROM users WHERE id=$1`, [userId]))[0]
  if (!attacker) throw new HttpError(404, '用户不存在')
  const rows = await query<{
    id: number; username: string; trophies: number; village_id: number; town_hall_level: number; gold: number; elixir: number
  }>(
    `SELECT u.id, u.username, u.trophies, v.id AS village_id, v.town_hall_level, v.gold, v.elixir
     FROM users u JOIN villages v ON v.user_id=u.id
     WHERE u.id<>$1
     ORDER BY ABS(u.trophies - $2) ASC, RANDOM() LIMIT 1`,
    [userId, attacker.trophies],
  )
  if (rows.length === 0) throw new HttpError(404, '暂无可匹配的对手')
  const t = rows[0]
  const buildings = await query(
    `SELECT id, type, level, grid_x, grid_y FROM buildings WHERE village_id=$1 AND type<>'wall' OR (type='wall' AND level>0) ORDER BY id`,
    [t.village_id],
  )
  return {
    targetId: t.id,
    username: t.username,
    trophies: t.trophies,
    townHallLevel: t.town_hall_level,
    gold: t.gold,
    elixir: t.elixir,
    buildings: buildings.map((b: any) => ({ id: b.id, type: b.type, level: b.level, grid_x: b.grid_x, grid_y: b.grid_y })),
  }
}

function trophyDelta(stars: number, attackerTrophies: number, targetTrophies: number): number {
  const base = stars === 0 ? -12 : stars === 1 ? 6 : stars === 2 ? 18 : 32
  const diff = (targetTrophies - attackerTrophies) / 50
  return Math.round(base + diff)
}

export async function submitResult(
  userId: number,
  targetId: number,
  stars: number,
  destruction: number,
  army: { type: string; count: number }[],
) {
  stars = Math.max(0, Math.min(3, Math.floor(stars)))
  destruction = Math.max(0, Math.min(100, Math.floor(destruction)))

  // 先消耗用于进攻的军队
  await consumeTroops(userId, army)

  return withTransaction(async (q) => {
    const attacker = (await q(`SELECT * FROM users WHERE id=$1 FOR UPDATE`, [userId]))[0]
    const target = (await q(`SELECT * FROM users WHERE id=$1 FOR UPDATE`, [targetId]))[0]
    if (!attacker || !target) throw new HttpError(404, '玩家不存在')

    const av = (await q(`SELECT * FROM villages WHERE user_id=$1 FOR UPDATE`, [userId]))[0]
    const tv = (await q(`SELECT * FROM villages WHERE user_id=$1 FOR UPDATE`, [targetId]))[0]
    if (!av || !tv) throw new HttpError(404, '村庄不存在')

    // 服务端计算掠夺量（防作弊）
    const lootGold = Math.floor(tv.gold * LOOT_RATE * (destruction / 100) * LOOT_DESTRUCTION_FACTOR)
    const lootElixir = Math.floor(tv.elixir * LOOT_RATE * (destruction / 100) * LOOT_DESTRUCTION_FACTOR)
    const delta = trophyDelta(stars, attacker.trophies, target.trophies)

    await q(`UPDATE villages SET gold=gold+$1, elixir=elixir+$2 WHERE id=$3`, [lootGold, lootElixir, av.id])
    await q(`UPDATE villages SET gold=GREATEST(0,gold-$1), elixir=GREATEST(0,elixir-$2) WHERE id=$3`, [lootGold, lootElixir, tv.id])

    const won = stars > 0
    await q(
      `UPDATE villages SET attacks_won=attacks_won+$1, attacks_lost=attacks_lost+$2, best_destruction=GREATEST(best_destruction,$3) WHERE id=$4`,
      [won ? 1 : 0, won ? 0 : 1, destruction, av.id],
    )
    await q(
      `UPDATE villages SET defenses_won=defenses_won+$1, defenses_lost=defenses_lost+$2 WHERE id=$3`,
      [won ? 0 : 1, won ? 1 : 0, tv.id],
    )

    await q(`UPDATE users SET trophies=GREATEST(0,trophies+$1) WHERE id=$2`, [delta, attacker.id])
    await q(`UPDATE users SET trophies=GREATEST(0,trophies-$1) WHERE id=$2`, [Math.max(0, delta), target.id])

    await q(
      `INSERT INTO attacks (attacker_id,target_id,stars,destruction,loot_gold,loot_elixir,trophy_delta) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [attacker.id, target.id, stars, destruction, lootGold, lootElixir, delta],
    )

    return {
      stars,
      destruction,
      rewardGold: lootGold,
      rewardElixir: lootElixir,
      trophyDelta: delta,
      attackerTrophies: attacker.trophies + delta,
    }
  })
}

export async function getProfile(userId: number) {
  const { village } = await getVillageAndBuildings(userId)
  const recent = await query(
    `SELECT a.stars, a.destruction, a.loot_gold, a.loot_elixir, a.trophy_delta, a.created_at, u.username AS target
     FROM attacks a JOIN users u ON u.id=a.target_id WHERE a.attacker_id=$1 ORDER BY a.created_at DESC LIMIT 10`,
    [userId],
  )
  const u = (await query(`SELECT username, trophies, created_at FROM users WHERE id=$1`, [userId]))[0]
  return { user: u, village, recent }
}
