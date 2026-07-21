/**
 * 统一数据库访问层
 * - 配置 DATABASE_URL 时使用真实 PostgreSQL（pg 驱动，生产/上线）
 * - 未配置时回退到 @electric-sql/pglite（进程内真实 PostgreSQL，零配置本地运行）
 * 两者 SQL 完全兼容，对外暴露统一的 query / withTransaction 接口。
 */
import pg from 'pg'

type QueryFn = <T = any>(text: string, params?: unknown[]) => Promise<T[]>

let pool: pg.Pool | null = null
let pglite: any = null
let mode: 'pg' | 'pglite' = 'pglite'
let ready: Promise<void> | null = null

async function getBackend(): Promise<{ query: QueryFn; tx: <T>(fn: (q: QueryFn) => Promise<T>) => Promise<T> }> {
  if (process.env.DATABASE_URL) {
    if (!pool) {
      pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
      mode = 'pg'
    }
    const p = pool
    return {
      query: <T = any>(text: string, params?: unknown[]) => p.query(text, params as any).then((r) => r.rows as T[]),
      tx: async (fn) => {
        const client = await p.connect()
        try {
          await client.query('BEGIN')
          const q: QueryFn = <T = any>(text: string, params?: unknown[]) => client.query(text, params as any).then((r) => r.rows as T[])
          const result = await fn(q)
          await client.query('COMMIT')
          return result
        } catch (e) {
          await client.query('ROLLBACK')
          throw e
        } finally {
          client.release()
        }
      },
    }
  }
  if (!pglite) {
    const { PGlite } = await import('@electric-sql/pglite')
    const fs = await import('fs')
    const dataDir = process.env.PGLITE_DIR || './.pglite/coc'
    fs.mkdirSync(dataDir, { recursive: true })
    pglite = await new PGlite(dataDir)
    mode = 'pglite'
  }
  const db = pglite
  return {
    query: <T = any>(text: string, params?: unknown[]) => db.query(text, params as any).then((r: any) => r.rows as T[]),
    tx: async (fn) => {
      return await db.transaction(async (tx: any) => {
        const q: QueryFn = <T = any>(text: string, params?: unknown[]) => tx.query(text, params as any).then((r: any) => r.rows as T[])
        return fn(q)
      })
    },
  }
}

export async function query<T = any>(text: string, params?: unknown[]): Promise<T[]> {
  const backend = await getBackend()
  return backend.query(text, params) as Promise<T[]>
}

export async function withTransaction<T>(fn: (q: QueryFn) => Promise<T>): Promise<T> {
  const backend = await getBackend()
  return backend.tx(fn)
}

export function dbMode(): string {
  return mode
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  trophies INT NOT NULL DEFAULT 0,
  is_bot BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS villages (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  town_hall_level INT NOT NULL DEFAULT 1,
  gold INT NOT NULL DEFAULT 1200,
  elixir INT NOT NULL DEFAULT 1200,
  gems INT NOT NULL DEFAULT 500,
  builder_huts INT NOT NULL DEFAULT 1,
  attacks_won INT NOT NULL DEFAULT 0,
  attacks_lost INT NOT NULL DEFAULT 0,
  defenses_won INT NOT NULL DEFAULT 0,
  defenses_lost INT NOT NULL DEFAULT 0,
  best_destruction INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS buildings (
  id BIGSERIAL PRIMARY KEY,
  village_id BIGINT NOT NULL REFERENCES villages(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  level INT NOT NULL DEFAULT 1,
  grid_x INT NOT NULL,
  grid_y INT NOT NULL,
  state TEXT NOT NULL DEFAULT 'completed',
  complete_at TIMESTAMPTZ,
  last_collected TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (village_id, grid_x, grid_y)
);
CREATE TABLE IF NOT EXISTS troops (
  id BIGSERIAL PRIMARY KEY,
  village_id BIGINT NOT NULL REFERENCES villages(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  count INT NOT NULL DEFAULT 0,
  UNIQUE (village_id, type)
);
CREATE TABLE IF NOT EXISTS attacks (
  id BIGSERIAL PRIMARY KEY,
  attacker_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stars INT NOT NULL,
  destruction INT NOT NULL,
  loot_gold INT NOT NULL DEFAULT 0,
  loot_elixir INT NOT NULL DEFAULT 0,
  trophy_delta INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_buildings_village ON buildings(village_id);
CREATE INDEX IF NOT EXISTS idx_troops_village ON troops(village_id);
CREATE INDEX IF NOT EXISTS idx_attacks_attacker ON attacks(attacker_id);
CREATE INDEX IF NOT EXISTS idx_users_trophies ON users(trophies DESC);
`

export async function initDb(): Promise<void> {
  if (ready) return ready
  ready = (async () => {
    // 逐条执行，兼容 pglite 多语句限制
    const statements = SCHEMA.split(';').map((s) => s.trim()).filter(Boolean)
    for (const s of statements) {
      await query(s)
    }
  })()
  return ready
}
