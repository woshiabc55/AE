# 前置逻辑引擎设计（Logic Engine Design）

> 这是「战争雷霆」游戏的核心逻辑引擎蓝图，定义所有可独立测试的核心系统。
> 引擎与表现层（渲染/UI）解耦，所有模块均为纯 TypeScript 类，输入输出明确。

## 1. 引擎分层架构

```
┌────────────────────────────────────────────┐
│              表现层 Presentation            │
│   (React UI / Canvas Renderer / Input)     │
└──────────────┬─────────────────────────────┘
               │  read state / dispatch actions
┌──────────────▼─────────────────────────────┐
│            游戏层 Game Layer                │
│  MatchManager / PlayerController / AI       │
└──────────────┬─────────────────────────────┘
               │  entity queries / step commands
┌──────────────▼─────────────────────────────┐
│           逻辑引擎 Logic Engine             │
│  PhysicsEngine / DamageSystem / CombatSystem│
│  ProjectileSystem / CrewSystem / FireSystem  │
│  SpallSystem / MatchRules / Progression      │
└──────────────┬─────────────────────────────┘
               │  pure data ops
┌──────────────▼─────────────────────────────┐
│              数据层 Data Layer              │
│  VehicleDB / AmmoDB / ArmorDB / TechTreeDB   │
└────────────────────────────────────────────┘
```

## 2. 核心模块清单

| 模块 | 职责 | 输入 | 输出 |
|------|------|------|------|
| `PhysicsEngine` | 移动/碰撞/重力 | dt, entities | new positions |
| `ProjectileSystem` | 弹丸飞行与衰减 | dt, projectiles | updated projectiles |
| `ArmorSystem` | 等效装甲/跳弹/穿透 | ray, armor | PenetrationResult |
| `DamageSystem` | 模块损伤分配 | penetration, modules | damage events |
| `SpallSystem` | 破片锥后效 | penetration, residual | spall rays |
| `CrewSystem` | 乘员伤亡 | damage | crew state |
| `FireSystem` | 起火/灭火 | trigger, dt | fire state |
| `CombatSystem` | 武器装填/射击 | input, dt | projectile spawn |
| `AircraftFlightModel` | 飞机飞行 | controls, dt | new pose |
| `AISystem` | 敌方载具决策 | world state | AI commands |
| `MatchRules` | 胜负/计分/占领 | events | match state |
| `ProgressionSystem` | RP/SL/解锁 | match result | progression |

## 3. 关键数据结构

```typescript
// === 向量 ===
interface Vec3 { x: number; y: number; z: number; }

// === 载具定义 ===
interface VehicleDef {
  id: string;
  name: string;
  nation: Nation;
  type: VehicleType;        // 'medium_tank' | 'fighter' | ...
  br: number;
  mass: number;
  maxSpeed: number;          // km/h
  hp: number;
  crew: number;
  modules: ModuleDef[];
  armor: ArmorFace[];        // 外部装甲
  weapons: WeaponDef[];
  turret: TurretSpec;        // 坦克炮塔
}

interface ModuleDef {
  id: string;                // 'engine' | 'ammo_rack' | ...
  type: ModuleType;
  hp: number;
  position: AABB;            // 模块占据空间
  isCritical: boolean;       // 弹药架、引擎
}

interface ArmorFace {
  vertices: Vec3[];          // 多边形顶点
  thickness: number;         // mm
  ricochetAngle: number;
}

interface WeaponDef {
  id: string;
  type: WeaponType;          // 'cannon' | 'mg' | 'bomb'
  caliber: number;
  reloadTime: number;
  fireRate?: number;         // 机枪 RPM
  ammoTypes: AmmoType[];
  magazine: number;
}

// === 弹药 ===
interface AmmoDef {
  type: AmmoType;            // 'APCBC' | 'HEAT' | 'HE' | ...
  muzzleVelocity: number;    // m/s
  mass: number;              // kg
  basePenetration: number;   // mm
  postPenetration: number;   // 后效系数
  explosive?: number;        // HE 装药 kg
  airDrag: number;
  ricochetAngle: number;
}

// === 实例化的运行时状态 ===
interface VehicleInstance {
  def: VehicleDef;
  position: Vec3;
  velocity: Vec3;
  heading: number;           // 朝向 °
  turretAngle: number;       // 炮塔相对车体角度
  gunElevation: number;       // 炮管俯仰
  hp: number;
  moduleStates: Record<string, ModuleState>;
  crewState: CrewState[];
  weaponStates: Record<string, WeaponState>;
  fireState: FireState;
  isAlive: boolean;
  team: Team;
  isPlayer: boolean;
}
```

## 4. 主要算法签名

```typescript
// 装甲穿透
function resolvePenetration(
  ray: Ray,
  face: ArmorFace,
  ammo: AmmoDef,
  speed: number
): PenetrationResult;

interface PenetrationResult {
  penetrated: boolean;
  ricochet: boolean;
  overmatch: boolean;
  entryPoint: Vec3;
  exitPoint?: Vec3;
  residualEnergy: number;
}

// 模块损伤分配
function applyDamage(
  vehicle: VehicleInstance,
  penetration: PenetrationResult,
  ammo: AmmoDef
): DamageEvent[];

// 破片锥
function generateSpall(
  penetration: PenetrationResult,
  ammo: AmmoDef
): SpallRay[];

// 弹丸飞行步进
function stepProjectile(p: Projectile, dt: number): Projectile;

// 主循环
function stepMatch(state: MatchState, dt: number, input: PlayerInput): MatchState;
```

## 5. 主循环（Game Loop）

```typescript
function gameLoop(state: MatchState) {
  const dt = clock.tick();          // 固定步长 1/60s

  // 1. 输入处理
  const input = inputCollector.collect();

  // 2. 玩家载具控制
  playerController.update(state.player, input, dt);

  // 3. AI 决策
  aiSystem.update(state.enemies, state, dt);

  // 4. 武器系统（装填、射击）
  combatSystem.update(state.allVehicles, dt);

  // 5. 弹丸步进
  projectileSystem.stepAll(state.projectiles, dt);

  // 6. 物理（移动、碰撞）
  physicsEngine.step(state.allVehicles, state.terrain, dt);

  // 7. 命中检测 + 损伤分配
  damageSystem.resolveHits(state.projectiles, state.allVehicles);

  // 8. 起火/灭火
  fireSystem.update(state.allVehicles, dt);

  // 9. 乘员状态
  crewSystem.update(state.allVehicles, dt);

  // 10. 胜负判定
  matchRules.check(state);
}
```

## 6. 测试驱动开发

每个引擎模块都附带单元测试（Vitest）：

```
engine/__tests__/
├── armor.test.ts        // 等效装甲、跳弹、穿透
├── damage.test.ts       // 模块损伤、殉爆
├── projectile.test.ts   // 弹道、距离衰减
├── physics.test.ts      // 移动、碰撞
└── ai.test.ts           // AI 状态机
```

## 7. 性能预算

| 系统 | 每帧预算 |
|------|---------|
| 物理 | 2ms |
| 弹丸 | 1ms（≤500 弹丸） |
| 命中检测 | 2ms |
| AI | 1ms |
| 渲染 | 8ms |
| 总计 | ≤16ms (60 FPS) |

## 8. 数据驱动设计

所有载具/弹药/装甲数据以 JSON 配置，便于扩展和平衡调整：

```
src/data/
├── vehicles/
│   ├── ussr_medium_t34_85.json
│   ├── germany_heavy_tiger_h1.json
│   └── ...
├── ammo/
│   ├── apcbc_85mm.json
│   └── ...
├── tech_tree/
│   └── ussr_ground.json
└── maps/
    └── poland.json
```

## 9. 解耦原则

- 引擎不引用任何 DOM / Canvas / React
- 引擎只暴露 `step(state, dt, input) => state` 纯函数式接口
- 渲染层订阅 `state` 变化并绘制
- 网络同步预留：未来可把 `state diff` 序列化传输
