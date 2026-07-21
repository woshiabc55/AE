# 部落冲突式 3D 策略游戏 — 技术架构文档

## 1. 架构设计

```mermaid
flowchart LR
    subgraph FE["前端 (React + Vite + Three.js)"]
        UI["页面/组件"]
        R3F["@react-three/fiber 3D 场景"]
        ST["zustand 状态"]
    end
    subgraph BE["后端 (Express + TypeScript)"]
        RT["路由 routes"]
        SV["服务 services"]
        RP["仓储 repository"]
    end
    subgraph DB["数据层"]
        PG["PostgreSQL (pg 驱动)"]
        PGL["pglite 本地零配置回退"]
    end
    UI --> RT
    R3F --> ST
    ST -->|fetch + JWT| RT
    RT --> SV --> RP --> PG
    RP -.可选.-> PGL
```

前端为单页应用（SPA），3D 村庄与战场由 @react-three/fiber 渲染；通过 fetch 携带 JWT 调用后端 REST API。后端 Express 经路由→服务→仓储分层访问数据库。生产使用真实 PostgreSQL（通过 `DATABASE_URL` 连接，可用 docker-compose 部署）；本地无数据库时自动回退到 pglite（进程内真实 PostgreSQL，SQL 完全兼容），保证零配置即可运行与上线。

## 2. 技术说明

- 前端：React@18 + TypeScript + Vite + tailwindcss@3；3D：three + @react-three/fiber + @react-three/drei + @react-three/postprocessing；状态：zustand；路由：react-router-dom；图标：lucide-react。
- 初始化工具：vite-init（react-express-ts 模板，单仓含前端 `src` 与后端 `api`）。
- 后端：Express@4 + TypeScript（ESM）；驱动：pg（生产）/ @electric-sql/pglite（本地回退）；鉴权：bcryptjs + jsonwebtoken；cors。
- 数据库：PostgreSQL 16（docker-compose 提供生产实例）/ pglite（本地）。
- 部署：前端构建静态资源，后端提供 API 与（可选）静态托管；docker-compose 一键起 Postgres + 服务。

## 3. 路由定义（前端）

| 路由 | 用途 |
|------|------|
| `/login` | 登录注册页 |
| `/game` | 村庄主场景（3D 建造） |
| `/attack` | 进攻模式（匹配 + 部署 + 战斗） |
| `/leaderboard` | 排行榜 |
| `/profile` | 个人战绩 |

## 4. API 定义（后端 REST）

基址 `/api`，除 `auth/*` 外均需 `Authorization: Bearer <token>`。

```ts
// 认证
POST /api/auth/register { username, password } -> { token, user }
POST /api/auth/login    { username, password } -> { token, user }
GET  /api/auth/me                          -> { user }

// 村庄与建筑
GET  /api/village                          -> { village, buildings, resources, troops }
POST /api/village/build   { type, x, y }   -> { building }            // 新建建筑（扣资源、进入建造中）
POST /api/village/upgrade { buildingId }   -> { building }            // 升级建筑
POST /api/village/move    { buildingId, x, y } -> { building }
POST /api/village/collect { buildingId }   -> { resources }           // 收集资源建筑产出
POST /api/village/finish  { buildingId }   -> { building }            // 建造/升级完成结算

// 军队训练
POST /api/troops/train   { troopType, count } -> { troops }
GET  /api/troops                           -> { troops, capacity }

// 进攻
POST /api/attack/match                     -> { target: { village, buildings } }
POST /api/attack/result  { targetId, stars, destruction, lootGold, lootElixir }
                                           -> { rewardGold, rewardElixir, trophyDelta, stars }

// 排行榜 / 个人
GET  /api/leaderboard?limit=50             -> { entries: [{ username, trophies, thLevel, rank }] }
GET  /api/profile                          -> { stats }
```

## 5. 服务端架构图

```mermaid
flowchart LR
    C["Controller / routes"] --> S["Service 业务逻辑"]
    S --> R["Repository 数据访问"]
    R --> D["pg / pglite 查询"]
    MW["authMiddleware JWT 校验"] --> C
```

- `routes`：解析请求、参数校验、调用 service。
- `services`：业务规则（资源扣减、解锁判定、匹配、结算、奖杯增减）。
- `repository`：纯 SQL 数据读写，统一 `query(text, params)` 接口。
- `middleware/auth`：校验 JWT，注入 `req.userId`。
- `db`：根据是否配置 `DATABASE_URL` 选择 `pg` Pool 或 pglite，导出统一 `query`。

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    users ||--o| villages : owns
    villages ||--o{ buildings : has
    villages ||--o{ troops : has
    users ||--o{ attacks : "attacker/target"
    users {
        bigint id PK
        text username UK
        text password_hash
        int trophies
        timestamptz created_at
    }
    villages {
        bigint id PK
        bigint user_id FK
        int town_hall_level
        int gold
        int elixir
        int gems
        int builder_huts
    }
    buildings {
        bigint id PK
        bigint village_id FK
        text type
        int level
        int grid_x
        int grid_y
        text state
        timestamptz complete_at
    }
    troops {
        bigint id PK
        bigint village_id FK
        text type
        int count
    }
    attacks {
        bigint id PK
        bigint attacker_id FK
        bigint target_id FK
        int stars
        int destruction
        int loot_gold
        int loot_elixir
        timestamptz created_at
    }
```

### 6.2 DDL（PostgreSQL 兼容）

```sql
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
  gold INT NOT NULL DEFAULT 800,
  elixir INT NOT NULL DEFAULT 800,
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
  state TEXT NOT NULL DEFAULT 'completed', -- completed | building | upgrading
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

-- 初始系统机器人村庄数据由 seed 脚本写入
```

## 7. 游戏数据常量

建筑与兵种属性、大本营解锁链、升级造价/时间统一定义于共享常量文件 `shared/gameData.ts`，前端（建造菜单、解锁判定）与后端（资源校验、结算）共用，确保规则一致。覆盖范围：大本营 1–6 级；资源建筑（金矿、圣水收集器、金币库、圣水库）；防御建筑（加农炮、弓箭塔、迫击炮、法师塔、防空火箭）；军事建筑（兵营、军队营地、实验室）；兵种（野蛮人、弓箭手、巨人、哥布林、法师、炸弹人）。
