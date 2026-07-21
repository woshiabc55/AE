import bcrypt from 'bcryptjs'
import { query, withTransaction } from '../db.js'
import { signToken } from '../middleware/auth.js'
import { STARTING_RESOURCES } from '../../shared/gameData.js'
import { HttpError } from './villageService.js'

// 新建村庄初始建筑（均 1 级已完成），坐标基于 22x22 网格
const INITIAL_BUILDINGS: { type: string; x: number; y: number }[] = [
  { type: 'townhall', x: 9, y: 9 },
  { type: 'builderhut', x: 14, y: 9 },
  { type: 'goldmine', x: 5, y: 6 },
  { type: 'elixircollector', x: 5, y: 16 },
  { type: 'armycamp', x: 15, y: 14 },
  { type: 'barracks', x: 6, y: 12 },
  { type: 'cannon', x: 13, y: 5 },
]

export async function register(username: string, password: string) {
  username = username?.trim()
  if (!username || username.length < 3) throw new HttpError(400, '用户名至少 3 个字符')
  if (!password || password.length < 4) throw new HttpError(400, '密码至少 4 个字符')

  const exists = (await query(`SELECT id FROM users WHERE username=$1`, [username]))[0]
  if (exists) throw new HttpError(400, '用户名已被占用')

  const hash = bcrypt.hashSync(password, 10)
  const userId = await withTransaction(async (q) => {
    const u = (await q(`INSERT INTO users (username,password_hash,trophies,is_bot) VALUES ($1,$2,0,FALSE) RETURNING id`, [username, hash]))[0]
    const v = (await q(
      `INSERT INTO villages (user_id,town_hall_level,gold,elixir,gems,builder_huts)
       VALUES ($1,1,$2,$3,$4,1) RETURNING id`,
      [u.id, STARTING_RESOURCES.gold, STARTING_RESOURCES.elixir, STARTING_RESOURCES.gems],
    ))[0]
    for (const b of INITIAL_BUILDINGS) {
      await q(
        `INSERT INTO buildings (village_id,type,level,grid_x,grid_y,state,complete_at,last_collected)
         VALUES ($1,$2,1,$3,$4,'completed',NULL,now())`,
        [v.id, b.type, b.x, b.y],
      )
    }
    return u.id
  })

  const token = signToken(userId)
  const user = await getPublicUser(userId)
  return { token, user }
}

export async function login(username: string, password: string) {
  const u = (await query<{ id: number; username: string; password_hash: string; trophies: number; is_bot: boolean }>(
    `SELECT id, username, password_hash, trophies, is_bot FROM users WHERE username=$1`,
    [username?.trim()],
  ))[0]
  if (!u) throw new HttpError(400, '用户名或密码错误')
  if (u.is_bot) throw new HttpError(400, '该账号不可用于登录')
  if (!bcrypt.compareSync(password, u.password_hash)) throw new HttpError(400, '用户名或密码错误')
  const token = signToken(u.id)
  return { token, user: { id: u.id, username: u.username, trophies: u.trophies } }
}

export async function getPublicUser(userId: number) {
  const u = (await query<{ id: number; username: string; trophies: number }>(
    `SELECT id, username, trophies FROM users WHERE id=$1`,
    [userId],
  ))[0]
  if (!u) throw new HttpError(404, '用户不存在')
  return u
}
