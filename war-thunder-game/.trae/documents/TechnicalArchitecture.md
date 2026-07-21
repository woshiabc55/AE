# Technical Architecture - 战争雷霆 Web 版

## 1. 技术栈选型

| 层 | 技术 | 理由 |
|----|------|------|
| 构建工具 | Vite 5 + TypeScript 5 | 快速 HMR、类型安全、生态成熟 |
| UI 框架 | React 18 + React Three Fiber | 声明式 UI + 声明式 3D |
| 3D 渲染 | Three.js + R3F | 浏览器原生 WebGL，社区最大 |
| 状态管理 | Zustand + Immer | 轻量、可订阅、便于引擎状态外泄 |
| 样式 | Tailwind CSS + CSS Variables | 工业风设计系统快速搭建 |
| 字体 | Black Ops One / Saira Stencil One / JetBrains Mono | 军事模板风 |
| 持久化 | IndexedDB（通过 idb-keyval） | 离线存储玩家进度 |
| 测试 | Vitest | 引擎单元测试 |
| 数据格式 | JSON / TS 静态导入 | 数据驱动 |

## 2. 项目结构

```
war-thunder-game/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── .trae/documents/         # PRD & 技术文档
├── docs/                     # 设计资料
│   ├── research/             # 数据手册
│   └── logic-framework/      # 逻辑引擎设计
├── public/                   # 静态资源
└── src/
    ├── main.tsx              # 入口
    ├── App.tsx               # 路由
    ├── engine/               # === 逻辑引擎 ===
    │   ├── types.ts          # 核心类型
    │   ├── constants.ts      # 物理常量
    │   ├── vec3.ts           # 向量数学
    │   ├── physics.ts        # 物理引擎
    │   ├── projectile.ts     # 弹丸系统
    │   ├── armor.ts          # 装甲穿透
    │   ├── damage.ts         # 损伤分配
    │   ├── spall.ts          # 破片后效
    │   ├── crew.ts           # 乘员系统
    │   ├── fire.ts           # 起火灭火
    │   ├── combat.ts         # 武器装填射击
    │   ├── ai.ts             # AI 状态机
    │   ├── match.ts          # 战斗规则
    │   ├── progression.ts    # 研发经济
    │   ├── matchEngine.ts    # 主循环 step()
    │   └── __tests__/        # 单元测试
    ├── data/                 # === 数据驱动配置 ===
    │   ├── vehicles/
    │   ├── ammo/
    │   ├── techTree/
    │   └── maps/
    ├── renderer/             # === 3D 渲染层 ===
    │   ├── Scene.tsx
    │   ├── TankModel.tsx
    │   ├── Terrain.tsx
    │   ├── Projectiles.tsx
    │   ├── DamageOverlay.tsx
    │   └── effects/
    ├── ui/                   # === 2D UI 层 ===
    │   ├── HUD/
    │   ├── Hangar/
    │   ├── TechTree/
    │   ├── Results/
    │   └── Settings/
    ├── store/                # === 全局状态 ===
    │   ├── gameStore.ts
    │   ├── playerStore.ts
    │   └── uiStore.ts
    ├── hooks/
    ├── utils/
    └── styles/
        ├── index.css
        └── theme.css
```

## 3. 引擎与表现层解耦

### 3.1 纯函数式 step 接口

```typescript
// engine/matchEngine.ts
export interface MatchState {
  time: number;
  vehicles: VehicleInstance[];
  projectiles: Projectile[];
  events: GameEvent[];
  score: { red: number; blue: number };
  capturePoints: CapturePoint[];
  status: 'running' | 'red_win' | 'blue_win' | 'draw';
}

export function stepMatch(
  state: MatchState,
  dt: number,
  input: PlayerInput
): MatchState {
  // 1. 玩家输入
  // 2. AI
  // 3. 武器
  // 4. 弹丸
  // 5. 物理
  // 6. 命中检测 + 损伤
  // 7. 起火
  // 8. 乘员
  // 9. 据点
  // 10. 胜负
  return nextState;
}
```

### 3.2 渲染订阅

```typescript
// React 组件订阅 state，绝不反向修改
const vehicles = useGameStore(s => s.vehicles);
```

## 4. 物理引擎核心算法

### 4.1 弹丸步进（Verlet 积分）

```typescript
function stepProjectile(p: Projectile, dt: number): Projectile {
  const v = p.velocity;
  v.y -= GRAVITY * dt;
  v.multiply(1 - p.airDrag * dt);
  p.position.add(v.clone().multiply(dt));
  // 穿深随速度衰减
  const speed = v.length();
  p.penetration = p.basePenetration * Math.pow(speed / p.muzzleSpeed, 1.4);
  return p;
}
```

### 4.2 装甲穿透

```typescript
function resolvePenetration(ray, face, ammo, speed): PenetrationResult {
  const hitAngle = angle(-ray.dir, face.normal);
  if (hitAngle > ammo.ricochetAngle) return { ricochet: true };
  const los = face.thickness / Math.cos(hitAngle);
  const overmatch = ammo.caliber > 1.3 * face.thickness && hitAngle < 70;
  const pen = ammo.basePenetration * Math.pow(speed/ammo.muzzleSpeed, 1.4);
  if (overmatch || pen > los) {
    return { penetrated: true, residual: pen - los };
  }
  return { penetrated: false };
}
```

### 4.3 空间划分加速

使用网格 SpatialHash 加速弹丸 vs 载具碰撞检测：

```typescript
class SpatialHash {
  insert(entity, cellSize);
  query(range): Entity[];
}
```

## 5. 数据驱动载具模型

### 5.1 载具 JSON

```json
{
  "id": "t34_85",
  "name": "T-34-85",
  "nation": "ussr",
  "type": "medium_tank",
  "br": 5.7,
  "mass": 32000,
  "maxSpeed": 55,
  "hp": 100,
  "crew": 4,
  "armor": [
    { "id": "glacis", "thickness": 45, "angle": 60, "vertices": [...] },
    { "id": "turret_front", "thickness": 90, "angle": 0, "vertices": [...] }
  ],
  "modules": [
    { "id": "engine", "hp": 80, "position": {...}, "critical": false },
    { "id": "ammo_rack", "hp": 50, "position": {...}, "critical": true }
  ],
  "weapons": [
    {
      "id": "ziS_s53",
      "caliber": 85,
      "reloadTime": 7.5,
      "turretSpeed": 18,
      "ammoTypes": ["APCBC", "APHE", "HE"],
      "magazine": 60
    }
  ]
}
```

### 5.2 弹药 JSON

```json
{
  "id": "apcbc_85mm",
  "type": "APCBC",
  "muzzleVelocity": 800,
  "mass": 9.2,
  "basePenetration": 135,
  "postPenetration": 1.0,
  "airDrag": 0.0008,
  "ricochetAngle": 70
}
```

## 6. 状态管理

### 6.1 GameStore（战斗态）

```typescript
interface GameStore {
  state: MatchState;
  step: (dt: number, input: PlayerInput) => void;
  subscribe: (cb: () => void) => void;
}
```

### 6.2 PlayerStore（玩家进度）

```typescript
interface PlayerStore {
  silver: number;
  gold: number;
  rp: { [vehicleId: string]: number };     // 每车研发进度
  ownedVehicles: string[];
  crewSkills: Record<string, number>;
  loadState: () => Promise<void>;
  saveState: () => Promise<void>;
}
```

## 7. 渲染架构

### 7.1 R3F 场景

```tsx
<Canvas>
  <Scene>
    <Terrain mapData={map} />
    {vehicles.map(v => <TankModel key={v.id} vehicle={v} />)}
    <Projectiles list={state.projectiles} />
    <Effects events={state.events} />
  </Scene>
</Canvas>
```

### 7.2 坦克模型

简化为程序化几何：
- 车体：BoxGeometry + 装甲面 mesh
- 炮塔：CylinderGeometry + 炮管 CylinderGeometry
- 模块可视化：每个模块独立 mesh，按损伤状态变色

### 7.3 损伤透视

- 击中时全屏遮罩 + 中央线框图
- 弹道射线用 LineSegments + 发光材质
- 模块按状态色：绿/黄/红/黑

## 8. 输入系统

```typescript
class InputCollector {
  private keys: Set<string>;
  private mouse: { x, y, buttons };

  constructor(canvas) {
    window.addEventListener('keydown', ...);
    canvas.addEventListener('mousemove', ...);
    canvas.addEventListener('mousedown', ...);
  }

  collect(): PlayerInput {
    return {
      throttle: this.keys.has('KeyW') ? 1 : 0,
      brake: this.keys.has('KeyS') ? 1 : 0,
      steer: (this.keys.has('KeyA') ? -1 : 0) + (this.keys.has('KeyD') ? 1 : 0),
      turretTarget: this.mouse,
      fire: this.mouse.buttons & 1,
      aim: this.mouse.buttons & 2,
    };
  }
}
```

## 9. 性能优化

| 技术 | 应用 |
|------|------|
| 固定步长循环 | 60Hz 物理 + 60Hz 渲染分离 |
| SpatialHash | 弹丸碰撞加速 |
| 实例化渲染 | 同型载具共享几何 |
| 状态切片订阅 | 仅订阅变化字段避免全量重渲染 |
| Web Worker | 未来可把引擎放入 worker |
| 内存池 | 弹丸/事件对象池化 |

## 10. 持久化设计

### IndexedDB Schema

```
DB: warthunder_web
Stores:
  - player_profile   { silver, gold, settings }
  - owned_vehicles    [vehicleId]
  - vehicle_rp        { vehicleId: rp }
  - crew_skills       { vehicleId: skills }
```

## 11. 测试策略

### 11.1 引擎单元测试

```typescript
// armor.test.ts
describe('resolvePenetration', () => {
  it('穿透：APCBC 100mm 穿深 vs 60mm 60° 等效装甲 120mm', () => {
    const result = resolvePenetration(ray, face60mm60deg, ammoAPCBC100, 800);
    expect(result.penetrated).toBe(false);
  });
  it('跳弹：80° 入射 AP 必跳', () => {
    const result = resolvePenetration(ray80deg, face, ammoAP, 800);
    expect(result.ricochet).toBe(true);
  });
});
```

### 11.2 集成测试

模拟一场 1v1 战斗，断言胜负、损伤、计分正确。

## 12. 部署

- 静态构建 `vite build` → `dist/`
- 可部署 GitHub Pages / 任意静态托管
- 单文件 HTML 可离线运行（未来目标）

## 13. Mermaid 架构图

```mermaid
flowchart TB
    A["InputCollector"] --> GS["GameStore.step"]
    GS --> ME["matchEngine.stepMatch"]
    ME --> P["Physics"]
    ME --> PR["Projectile"]
    ME --> AR["Armor"]
    ME --> DM["Damage"]
    ME --> SP["Spall"]
    ME --> CR["Crew"]
    ME --> FR["Fire"]
    ME --> AI["AI"]
    ME --> MR["MatchRules"]
    P --> S["MatchState"]
    PR --> S
    AR --> S
    DM --> S
    SP --> S
    CR --> S
    FR --> S
    AI --> S
    MR --> S
    S --> R3F["R3F Renderer"]
    S --> UI["React UI"]
    R3F --> CV["Canvas"]
    UI --> HUD["HUD"]
    UI --> HN["Hangar"]
    UI --> TT["TechTree"]
```
