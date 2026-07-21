## 1. 架构设计

```mermaid
flowchart TD
    subgraph "表现层 (React + Canvas 2D)"
        "UI[页面与组件]" --> "Store[Zustand 状态]"
        "Store" --> "EngineFacade[引擎门面]"
    end
    subgraph "前置逻辑引擎层 (engine/)"
        "EngineFacade" --> "Core[GameLoop + EventBus]"
        "Core" --> "Physics[Ballistics + Armor + Ricochet]"
        "Core" --> "Damage[DamageModel + Modules + Crew + Spalling]"
        "Core" --> "Vehicles[Vehicle + Tank + Aircraft + ShellTypes]"
        "Core" --> "AI[BehaviorTree + AimBot]"
        "EngineFacade" --> "Economy[TechTree + BR + Matchmaking + SpawnPoints]"
        "Vehicles" --> "Data[载具数据静态库]"
    end
    subgraph "数据层"
        "Store" --> "DB[IndexedDB 存取层]"
        "DB" --> "IDB[(IndexedDB)]"
    end
    subgraph "渲染层"
        "Core" --> "Renderer[Canvas 2D 渲染器]"
        "Renderer" --> "Canvas[(Canvas)]"
    end
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite@5
- **样式方案**：TailwindCSS@3 + CSS Variables（军事主题色管理）
- **状态管理**：Zustand（轻量、战斗态与机库态分离）
- **渲染方案**：原生 Canvas 2D API（战场俯视渲染 + 弹道粒子 + 载具 sprite）
- **物理引擎**：自研（DeMarr / Lanz-Odermatt 公式 + 转正 + 跳弹）
- **数据库**：IndexedDB（通过 `idb` 库封装，存档 / 改装 / 档案持久化）
- **路由**：React Router v6
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/hangar` | 机库主页：载具展示、出击队列、玩家档案 |
| `/techtree/:nation/:branch` | 科技树：按国家与兵种展示载具树 |
| `/vehicle/:id` | 载具详情：装甲、模块、弹药、改装 |
| `/battle/:mode` | 战斗界面：AB/RB/SB 三模式 |
| `/results/:battleId` | 战斗结算：战绩与奖励 |
| `/` | 重定向至 `/hangar` |

## 4. 引擎模块定义

### 4.1 engine/core 核心层
| 模块 | 职责 |
|------|------|
| `GameLoop.ts` | 60FPS 主循环，按顺序调度子系统 |
| `EventBus.ts` | 发布订阅，解耦战斗事件 |
| `EntityManager.ts` | 载具/弹丸/爆炸实体生命周期管理 |
| `Vector2.ts` | 二维向量与几何工具 |

### 4.2 engine/physics 物理层
| 模块 | 公式/算法 |
|------|----------|
| `Ballistics.ts` | 着速衰减 `v(d)=v0·exp(-k·d)`、弹道下坠、穿深插值 |
| `Armor.ts` | 视线厚度 `LoS = t/cos(θ)`、转正角修正 |
| `Ricochet.ts` | 跳弹角判定、口径修正、跳弹后方向 |
| `Penetration.ts` | DeMarr / Lanz-Odermatt / 化学能穿深 |
| `Spalling.ts` | 破片锥生成、模块命中扫描 |

### 4.3 engine/damage 损伤层
| 模块 | 职责 |
|------|------|
| `DamageModel.ts` | 命中 → 模块损伤总调度 |
| `Modules.ts` | 12 类模块状态机与效果触发 |
| `Crew.ts` | 乘员阵亡/替补/全员淘汰 |
| `Fire.ts` | 起火、燃烧伤害、灭火 |

### 4.4 engine/vehicles 载具层
| 模块 | 职责 |
|------|------|
| `Vehicle.ts` | 载具基类（位置、朝向、血量、模块状态） |
| `Tank.ts` | 坦克子类（履带、炮塔、主炮） |
| `Aircraft.ts` | 飞机子类（高度、速度、过载） |
| `ShellTypes.ts` | 12 种弹药定义与行为 |

### 4.5 engine/economy 经济层
| 模块 | 职责 |
|------|------|
| `TechTree.ts` | 10 国 × 3 兵种树结构、研发前置 |
| `BattleRating.ts` | 队列 BR 计算、匹配区间 |
| `Matchmaking.ts` | 模拟匹配、生成敌方队列 |
| `SpawnPoints.ts` | 出生点数获取与消耗 |
| `ResearchPoints.ts` | RP/SL 计算与发放 |
| `Modifications.ts` | 改装件解锁与效果应用 |

### 4.6 engine/ai 人工智能
| 模块 | 职责 |
|------|------|
| `BehaviorTree.ts` | 通用行为树框架 |
| `TankAI.ts` | 敌方坦克决策（瞄准、占点、撤退） |
| `AimBot.ts` | 瞄准收敛、提前量计算 |

### 4.7 engine/data 静态数据
| 模块 | 内容 |
|------|------|
| `vehicles.ts` | 各国代表载具定义（30+ 辆起步） |
| `shells.ts` | 弹药定义库 |
| `maps.ts` | 战场地图与占领点 |
| `techTrees.ts` | 科技树拓扑 |

## 5. 核心类型定义

```ts
// 载具大类
type VehicleClass = 'light_tank' | 'medium_tank' | 'heavy_tank'
  | 'tank_destroyer' | 'spaa' | 'spg'
  | 'fighter' | 'attacker' | 'bomber' | 'jet' | 'heli';

// 装甲板
interface ArmorPlate {
  thickness: number;   // mm
  angle: number;       // 倾角 0-90
  type: 'homogeneous' | 'composite' | 'era';
}

// 弹药
interface ShellDefinition {
  type: ShellKind;
  caliber: number;
  mass: number;
  muzzleVelocity: number;
  penetration: Array<{ distance: number; pen: number }>;
  explosiveMass: number;
  normalization: number;
  ricochetAngle: { 0: number; 50: number; 100: number };
}

// 模块
interface VehicleModule {
  id: string;
  type: ModuleType;
  hp: number;
  maxHp: number;
  state: 'intact' | 'damaged' | 'destroyed';
  position: { x: number; y: number };  // 载具本地坐标
}

// 乘员
interface CrewMember {
  role: 'commander' | 'gunner' | 'driver' | 'loader' | 'mgunner';
  alive: boolean;
  skill: number;  // 0-100
}
```

## 6. 数据模型

### 6.1 ER 图
```mermaid
erDiagram
    Player ||--o{ OwnedVehicle : owns
    Player ||--o{ BattleHistory : plays
    Player ||--|| Profile : has
    Vehicle ||--o{ OwnedVehicle : instantiated
    Vehicle ||--{ Modification : has
    Vehicle ||--{ Shell : uses
    OwnedVehicle ||--o{ CrewSkill : trained
    TechTree ||--{ Vehicle : contains
    BattleHistory ||--o{ BattleEvent : records
```

### 6.2 IndexedDB 表 DDL

```ts
// 玩家档案
db.store('profile', { keyPath: 'id' });
// { id: 'main', silverLions, goldenEagles, researchPoints }

// 已购买载具
db.store('ownedVehicles', { keyPath: 'vehicleId' });
// { vehicleId, purchasedAt, modifications: string[] }

// 已研发载具
db.store('researchedVehicles', { keyPath: 'vehicleId' });

// 乘员技能
db.store('crewSkills', { keyPath: ['vehicleId', 'role'] });
// { vehicleId, role, level }

// 出击队列配置
db.store('loadouts', { keyPath: 'id' });
// { id, name, vehicles: string[] }

// 战斗记录
db.store('battles', { keyPath: 'battleId' });
// { battleId, mode, result, kills, caps, rp, sl, timestamp }
```

## 7. 性能预算

| 指标 | 目标 | 手段 |
|------|------|------|
| 帧率 | 60 FPS | 纯 Canvas 2D，避免重渲染 |
| 单帧逻辑 | < 12ms | 实体分区扫描、AI 降频 |
| 弹丸并发 | ≤ 200 | 对象池复用 |
| 同屏载具 | ≤ 32 | 视野剔除 |
| 初始包体 | < 800KB | 载具数据懒加载 |

## 8. 工程结构

```
war-thunder/
├── .trae/documents/        # PRD 与技术文档
├── docs/                   # 资料与逻辑框架
├── engine/                 # 前置逻辑引擎（与 UI 解耦）
│   ├── core/
│   ├── physics/
│   ├── damage/
│   ├── vehicles/
│   ├── economy/
│   ├── ai/
│   └── data/
├── src/                    # React 前端
│   ├── components/
│   ├── pages/
│   ├── store/
│   ├── db/
│   └── render/
└── public/
```
