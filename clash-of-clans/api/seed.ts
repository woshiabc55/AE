/**
 * 种子数据：创建系统机器人对手村庄，用于匹配对战与排行榜填充。
 * 幂等：已存在则跳过。
 */
import { initDb, query, withTransaction } from './db.js'
import { BUILDINGS } from '../shared/gameData.js'
import { fileURLToPath } from 'url'

const BOTS: { name: string; th: number; trophies: number; troops: Record<string, number> }[] = [
  { name: '哥布林酋长', th: 2, trophies: 120, troops: { barbarian: 20, archer: 10 } },
  { name: '野蛮人王', th: 3, trophies: 280, troops: { barbarian: 30, archer: 20, giant: 5 } },
  { name: '圣水法师', th: 3, trophies: 360, troops: { archer: 30, goblin: 15, wizard: 3 } },
  { name: '城墙守卫者', th: 4, trophies: 520, troops: { giant: 10, archer: 25, wallbreaker: 5 } },
  { name: '飞龙猎人', th: 4, trophies: 640, troops: { barbarian: 20, wizard: 6, giant: 8 } },
  { name: '黑暗领主', th: 5, trophies: 880, troops: { giant: 12, wizard: 8, goblin: 20 } },
  { name: '部落守护神', th: 5, trophies: 1020, troops: { wizard: 10, giant: 15, archer: 30 } },
  { name: '传奇首领', th: 6, trophies: 1450, troops: { wizard: 12, giant: 18, wallbreaker: 8 } },
]

function layout(th: number): { type: string; x: number; y: number; level: number }[] {
  const at = (type: string, x: number, y: number, level: number) => ({ type, x, y, level })
  const L: { type: string; x: number; y: number; level: number }[] = []
  const lv = (type: string, lvl: number) => Math.min(lvl, BUILDINGS[type].maxLevel)

  L.push(at('townhall', 9, 9, th))
  L.push(at('builderhut', 13, 9, 1))

  // 资源（左上 / 左下）
  L.push(at('goldmine', 5, 3, lv('goldmine', th)))
  L.push(at('goldmine', 5, 6, lv('goldmine', th)))
  L.push(at('elixircollector', 3, 15, lv('elixircollector', th)))
  L.push(at('elixircollector', 3, 18, lv('elixircollector', th)))
  if (th >= 3) {
    L.push(at('goldstorage', 6, 15, lv('goldstorage', th)))
    L.push(at('elixirstorage', 6, 18, lv('elixirstorage', th)))
  }

  // 防御
  L.push(at('cannon', 5, 9, lv('cannon', th)))
  L.push(at('cannon', 12, 3, lv('cannon', th)))
  if (th >= 2) {
    L.push(at('archertower', 0, 9, lv('archertower', th)))
    L.push(at('archertower', 18, 13, lv('archertower', th)))
  }
  if (th >= 3) L.push(at('mortar', 9, 4, lv('mortar', th)))
  if (th >= 4) L.push(at('airdefense', 9, 15, lv('airdefense', th)))
  if (th >= 5) L.push(at('wizardtower', 0, 15, lv('wizardtower', th)))

  // 军事（右侧）
  L.push(at('barracks', 15, 13, lv('barracks', th)))
  L.push(at('armycamp', 15, 9, lv('armycamp', th)))
  L.push(at('armycamp', 15, 5, lv('armycamp', th)))

  // 城墙：仅 th>=2，沿大本营外围稀疏摆放（确保不与建筑原点冲突）
  if (th >= 2) {
    const wallLv = Math.max(1, Math.min(th - 1, 6))
    const wallTiles: [number, number][] = [
      [8, 7], [9, 7], [10, 7], [11, 7], [12, 7],
      [8, 14], [9, 14], [10, 14], [11, 14], [12, 14],
      [7, 8], [7, 13], [13, 8], [13, 13],
    ]
    const occupied = new Set(L.map((b) => `${b.x},${b.y}`))
    for (const [x, y] of wallTiles) {
      if (!occupied.has(`${x},${y}`)) L.push(at('wall', x, y, wallLv))
    }
  }
  return L
}

export async function seedBots(): Promise<void> {
  await initDb()
  const existing = await query(`SELECT COUNT(*)::int AS c FROM users WHERE is_bot=TRUE`)
  if (existing[0]?.c > 0) {
    console.log(`[seed] 已存在 ${existing[0].c} 个机器人，跳过种子。`)
    return
  }
  for (const bot of BOTS) {
    await withTransaction(async (q) => {
      const u = (await q(
        `INSERT INTO users (username,password_hash,trophies,is_bot) VALUES ($1,'bot-no-login',$2,TRUE) RETURNING id`,
        [bot.name, bot.trophies],
      ))[0]
      const v = (await q(
        `INSERT INTO villages (user_id,town_hall_level,gold,elixir,gems,builder_huts) VALUES ($1,$2,$3,$4,500,3) RETURNING id`,
        [u.id, bot.th, bot.th * 5000, bot.th * 5000],
      ))[0]
      for (const b of layout(bot.th)) {
        await q(
          `INSERT INTO buildings (village_id,type,level,grid_x,grid_y,state,complete_at,last_collected)
           VALUES ($1,$2,$3,$4,$5,'completed',NULL,now())`,
          [v.id, b.type, b.level, b.x, b.y],
        )
      }
      for (const [type, count] of Object.entries(bot.troops)) {
        await q(`INSERT INTO troops (village_id,type,count) VALUES ($1,$2,$3)`, [v.id, type, count])
      }
    })
  }
  console.log(`[seed] 已创建 ${BOTS.length} 个机器人对手。`)
}

// 直接运行时执行
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  seedBots()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e)
      process.exit(1)
    })
}
