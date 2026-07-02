# 像素骑士 II：圣痕纪元 — 技术架构文档

> 第二代重写引擎核心：**ECS 架构 + 数据驱动词缀管线 + Roguelite 状态机**。

## 1. 架构设计

```mermaid
flowchart TD
    subgraph FE["前端 React 层"]
        UI["UI 组件 (HUD/祭坛/商店/结算)"]
        STORE["Zustand 元状态 (run/phase/meta)"]
    end
    subgraph ENG["引擎内核 (纯 TS, Canvas 2D)"]
        ECS["ECS 内核 (Entity/Component/System)"]
        AFFIX["词缀管线 (AffixRegistry + StatAggregator)"]
        DATA["数据驱动定义表 (skills/enemies/affixes/equip/boss/chapters)"]
        LOOP["固定步长主循环 (1/60s)"]
        REN["多层渲染器 (视差+光照+CRT+像素)"]
    end
    subgraph SAVE["存档层"]
        LS["localStorage (圣痕晶/永久天赋/图鉴)"]
    end
    UI --> STORE
    STORE --> ECS
    LOOP --> ECS
    ECS --> AFFIX
    AFFIX --> DATA
    ECS --> REN
    ENG --> SAVE
```

引擎与 UI 解耦：引擎内部状态用纯 JS 对象（避免 React 重渲染），每帧末通过 `pushSnapshot` 把只读快照推给 Zustand，UI 按需订阅。

## 2. 技术栈

- **前端**：React@18 + TypeScript@5 + Vite@5
- **样式**：TailwindCSS@3 + CSS Variables
- **状态**：Zustand（元状态）+ 引擎内部纯 JS（高频状态）
- **渲染**：原生 Canvas 2D API（多层离屏合成 + 加法光照 + CRT 后处理）
- **ECS**：自研轻量 ECS 内核（Entity = number, Component = typed pool, System = update(dt)）
- **存档**：localStorage（圣痕晶、永久天赋、图鉴）
- **无后端**：纯单机 Roguelite

## 3. 路由 / 页面

| 路由/Phase | 用途 |
|------------|------|
| `title` | 标题页（开始轮回/圣物殿/词鉴阁） |
| `sanctuary` | 圣物殿永久天赋树 |
| `codex` | 词鉴阁（图鉴） |
| `run-intro` | 一局开始过场 |
| `room-intro` | 进入房间短过场（显示房间类型） |
| `playing` | 战斗 |
| `altar` | 圣痕祭坛三选一（暂停战斗） |
| `shop` | 铁匠铺/商店 |
| `boss-intro` | Boss 出场 |
| `boss-defeated` | Boss 死亡结算 |
| `death` | 死亡结算 |
| `victory` | 通关结算 |

## 4. ECS 内核设计

```typescript
// Entity 仅是 id
type Entity = number;
// Component 是 typed pool（SoA，缓存友好）
interface ComponentPool<T> { data: Map<Entity, T>; }
// System 按优先级每帧 update
interface System { priority: number; update(dt: number): void; }

class World {
  entities: Set<Entity> = new Set();
  pools = new Map<string, ComponentPool<unknown>>();
  systems: System[] = [];
  spawn(): Entity { /* */ }
  attach<T>(e: Entity, kind: string, comp: T): void { /* */ }
  get<T>(e: Entity, kind: string): T | undefined { /* */ }
  query(...kinds: string[]): Entity[] { /* 交集查询 */ }
  update(dt: number) { for (const s of this.systems) s.update(dt); }
}
```

组件清单（数据驱动，组合决定行为）：
- `Transform { x, y, vx, vy, facing }`
- `Health { hp, maxHp, flash, dead }`
- `Combat { damage, knockback, crit, attackState, attackProgress }`
- `AI { kind, state, target, stateTime, patternTimer }`
- `Affixes { list: AffixInstance[] }` — 关键：词缀挂在实体上
- `Renderable { spriteKind, opts }`
- `Projectile { kind, life, radius, pierce, hitSet }`
- `PlayerCtrl { input, focus, cooldowns, passives }`
- `Collider { w, h, grounded }`

## 5. 词缀管线（核心创新）

```typescript
// 词缀定义表（数据驱动，40+ 条）
interface AffixDef {
  id: string;            // "sharp_edge"
  name: string;         // "锋利之刃"
  rarity: "common" | "rare" | "epic" | "legendary";
  tier: 1 | 2 | 3;
  mods: AffixMod[];     // 数值修饰
  trigger?: AffixTrigger; // 机制触发（暴击→雷击等）
}
interface AffixMod {
  stat: "attackSpeed" | "critRate" | "damage" | "moveSpeed" | "focusRegen" | ...;
  op: "add" | "mul";
  value: number;
}

// 聚合：遍历玩家所有 Affixes 组件 + 装备词缀 → 计算 final stats
function aggregateStats(base: BaseStats, affixes: AffixInstance[]): FinalStats {
  // 先 add 后 mul，按 stat 分组
}
```

词缀触发器（机制类词缀）通过事件总线：`onHit`、`onCrit`、`onKill`、`onHurt` 事件，词缀注册监听器。

## 6. 数据模型

### 6.1 数据模型 ER

```mermaid
erDiagram
    PLAYER_RUN ||--o{ ROOM_CLEAR : has
    PLAYER_RUN ||--|| BUILD : current
    BUILD ||--o{ AFFIX_INST : equipped
    BUILD ||--o{ EQUIPMENT_INST : equipped
    EQUIPMENT_INST ||--o{ AFFIX_INST : sockets
    AFFIX_INST }o--|| AFFIX_DEF : instance_of
    EQUIPMENT_INST }o--|| EQUIPMENT_DEF : instance_of
    PLAYER_META ||--|| PERMA_TREE : owns
    PLAYER_META {
        number stigmataShards
        json   codex
    }
    PERMA_TREE ||--o{ PERMA_NODE : unlocked
```

### 6.2 数据定义（核心表，TS const）

```typescript
// 30+ 技能（三系天赋树）
export const SKILLS: Record<SkillId, SkillDef>; // 圣光10/暗影10/狂战10

// 25+ 敌人（5 类基础 × 词缀变体）
export const ENEMIES: Record<EnemyKind, EnemyDef>;

// 8 Boss（6 主线 + 2 隐藏，多阶段）
export const BOSSES: Record<BossId, BossDef>;

// 12 武器 + 8 防具 + 6 圣物
export const EQUIPMENT: Record<EquipId, EquipDef>;

// 40+ 词缀（四档稀有度）
export const AFFIXES: Record<AffixId, AffixDef>;

// 6 章节 + 房间生成规则
export const CHAPTERS: ChapterDef[];

// 10 永久天赋节点
export const PERMA_NODES: PermaNode[];

// 存档结构
interface SaveData {
  stigmataShards: number;
  unlockedPermas: string[];
  codex: { affixes: string[]; enemies: string[]; bosses: string[]; };
  bestRun: { chapter: number; kills: number; combo: number };
}
```

## 7. 与第一代的核心架构差异

| 维度 | 第一代 | 第二代 |
|------|--------|--------|
| 实体模型 | 类继承状态机（Player/Enemy/Boss 各一类） | ECS（Entity + Component 组合） |
| 内容扩展 | 硬编码 | 数据驱动定义表 |
| 词缀 | 无 | AffixDef + StatAggregator 管线 |
| 装备 | 无 | EquipDef + 词缀插槽 |
| 进度 | 单次通关 | Roguelite run + 局外永久天赋 |
| 关卡 | 固定 4 章 | 6 章 + 房间随机生成 |
| 存档 | 无 | localStorage 永久进度 |
