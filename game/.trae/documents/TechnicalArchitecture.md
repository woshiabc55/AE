# 像素特遣队 · PIXEL STRIKE — 技术架构文档

> 纯前端第一人称像素 FPS。React 18 管理外壳 UI/菜单/HUD，自研 Canvas2D 光线投射引擎负责战场渲染，Zustand 管理游戏状态。无后端，离线可玩。

---

## 1. 架构设计

系统分为四层：**UI 外壳层**（React 菜单/HUD/结算）、**游戏逻辑层**（玩家/敌人/武器/子弹/拾取物）、**渲染引擎层**（光线投射/精灵渲染/后处理）、**数据/资源层**（程序化纹理/地图/音效）。React 仅渲染覆盖在 Canvas 之上的 DOM UI；战斗画面完全由引擎绘制到 Canvas。

```mermaid
flowchart TD
    subgraph "UI 外壳层 (React)"
        "A[App 路由/状态机]" --> "B[主菜单]"
        "A --> C[暂停菜单]"
        "A --> D[结算界面]"
        "A --> E[HUD 覆盖层]"
    end
    subgraph "游戏逻辑层"
        "F[Game 主循环]" --> "G[Player]"
        "F --> H[Enemy AI]"
        "F --> I[Weapon]"
        "F --> J[Projectile]"
        "F --> K[Pickup]"
        "F --> L[关卡数据]"
    end
    subgraph "渲染引擎层"
        "M[Raycaster 光线投射]" --> "N[Renderer 像素绘制]"
        "O[Sprite 精灵渲染]" --> "N"
        "P[PostFX 后处理]" --> "N"
        "Q[Texture 纹理生成]" --> "M"
        "Q --> O"
    end
    subgraph "数据/资源层"
        "R[maps 地图数据]"
        "S[textures 程序化纹理]"
        "T[sprites 程序化精灵]"
        "U[sounds WebAudio 音效]"
    end
    "E --> F"
    "F --> M"
    "F --> O"
    "L --> R"
    "M --> Q"
    "N --> P"
```

### 关键架构决策

- **渲染与逻辑解耦**：引擎层只负责"把世界状态画出来"，不持有游戏规则；游戏逻辑层每帧更新世界状态后调用引擎渲染。
- **React 不参与每帧渲染**：战斗画面 100% Canvas2D；React 只在状态切换（菜单/HUD 数字变化）时更新，避免 reconciliation 开销。
- **HUD 混合策略**：静态/低频 HUD（血量条、弹药数）用 React DOM 覆盖；高频特效（命中标记、震动）用引擎直接画到 Canvas。
- **固定时间步长**：游戏逻辑用固定 dt（如 1/60s）更新，渲染用 requestAnimationFrame 插值，保证不同帧率下手感一致。

---

## 2. 技术说明

- **前端**：React 18 + TypeScript 5 + Vite 5
- **样式**：TailwindCSS 3（仅用于菜单/HUD 布局，Canvas 内不用）
- **状态管理**：Zustand（游戏状态机 + 设置 + 存档）
- **渲染**：自研 Canvas2D 光线投射引擎（无 Three.js / WebGL 依赖）
- **音效**：WebAudio API 程序化合成（射击/换弹/受击/脚步），无音频文件
- **存储**：localStorage（最高分、设置）
- **初始化工具**：vite-init（React + TS 模板）
- **后端**：无（纯静态部署）
- **数据库**：无

---

## 3. 路由 / 场景状态

> 无 URL 路由（单页应用），用 Zustand 状态机管理场景切换。

| 场景状态 | 说明 |
|----------|------|
| `MENU` | 主菜单 |
| `LOADING` | 关卡加载过渡 |
| `PLAYING` | 战斗进行中 |
| `PAUSED` | 暂停菜单 |
| `VICTORY` | 胜利结算 |
| `DEFEAT` | 失败结算 |

状态机：`MENU → LOADING → PLAYING ↔ PAUSED → (VICTORY | DEFEAT) → MENU`

---

## 4. 渲染引擎核心算法

### 4.1 光线投射 (Raycasting)

- 内部分辨率 `RW × RH`（默认 320×200），逐列投射光线。
- 每条光线用 DDA 算法在 2D 网格地图中前进，记录最近墙体命中。
- 墙体高度 = `RH / distance`，按纹理坐标采样贴图竖列，垂直居中绘制。
- 南北墙与东西墙用不同明度区分朝向，模拟简单方向光。
- 距离衰减：`brightness = clamp(1 - dist/maxView, 0, 1)`，远处压暗。

### 4.2 地板/天花板

- 地板/天花板用横向渐变填充（顶部深、近处亮），不做逐像素透视地板（性能权衡），近地处叠一层渐变带增强纵深感。

### 4.3 精灵渲染 (Billboard)

- 敌人/拾取物作为竖直 billboard 精灵。
- 精灵按距离与玩家排序（远→近），逐一绘制。
- 用 Z-buffer（每列墙体距离）做精灵遮挡剔除：精灵某列若墙体更近则跳过该列。
- 精灵同样受距离衰减影响。

### 4.4 后处理 (PostFX)

- **像素化**：在低分辨率离屏 Canvas 绘制后，整数倍放大到主 Canvas（`imageSmoothingEnabled=false`）。
- **CRT 扫描线**：每隔一行叠一层半透明黑。
- **暗角**：径向渐变 alpha 蒙版压暗四角。
- **震动**：被击中时随机偏移主 Canvas 绘制原点，持续数帧衰减。
- **受击红边**：屏幕边缘红色 alpha 渐变叠加，随血量降低常驻。

---

## 5. 游戏逻辑设计

### 5.1 玩家

- 位置 `(x, y)`、朝向角 `dir`、眼高固定。
- 移动：WASD 相对朝向位移，含墙壁碰撞检测（圆形碰撞体 + 滑墙）。
- 转向：鼠标 X 累积改变 `dir`；鼠标 Y 改变 `pitch`（钳制 ±0.3）影响天花板/地板偏移与准星。
- 属性：血量 100、护甲 0-100、当前武器、弹药库。

### 5.2 武器系统

| 武器 | 伤害 | 射速(ms) | 弹匣 | 备弹 | 散布 | 特点 |
|------|------|----------|------|------|------|------|
| 手枪 | 25 | 350 | 12 | 48 | 低 | 起始武器，稳定 |
| 步枪 | 18 | 110 | 30 | 120 | 中 | 全自动，主力 |
| 霰弹枪 | 12×6 | 800 | 6 | 24 | 高 | 近距离爆发 |

- 射击为 hitscan（即时命中），从准星中心投射一条光线，与精灵/墙体求交，最近精灵受击。
- 换弹动画期间不可射击。

### 5.3 敌人 AI

- 状态机：`IDLE（巡逻）→ ALERT（发现玩家）→ CHASE（追击）→ ATTACK（射击/近战）→ DEAD`。
- 视野：玩家在敌人朝向锥形范围内且无墙遮挡 → 进入 ALERT。
- 追击：朝玩家方向移动（A* 简化为直线 + 墙体绕行）。
- 攻击：距离近走近战，远走远程射击（有冷却与散布，非百发百中）。
- 死亡：播放倒地精灵帧，掉落概率拾取物。

### 5.4 拾取物

- 弹药包（补当前武器备弹）、医疗包（+25 血）、护甲片（+25 护甲）。
- 走到 0.5 格内自动拾取，播放拾取反馈。

### 5.5 关卡数据

- 2D 网格地图（数值数组），不同数字代表不同墙纹理/实体类型。
- 含玩家出生点、敌人出生点列表、拾取物列表、出口（可选）。
- 第一版内置 1-2 张地图（军事基地室内 + 庭院）。

---

## 6. 数据模型

### 6.1 核心 TypeScript 类型

```typescript
// 2D 向量
interface Vec2 { x: number; y: number; }

// 玩家状态
interface Player {
  pos: Vec2; dir: number; pitch: number;
  hp: number; armor: number;
  weapon: WeaponId; ammo: Record<WeaponId, number>;
  magAmmo: Record<WeaponId, number>;
}

// 敌人
interface Enemy {
  id: number; pos: Vec2; dir: number;
  hp: number; state: 'IDLE'|'ALERT'|'CHASE'|'ATTACK'|'DEAD';
  type: 'grunt'|'rifleman'|'shotgunner';
  fireCooldown: number; hurtFlash: number;
}

// 拾取物
interface Pickup {
  id: number; pos: Vec2; type: 'ammo'|'med'|'armor'; taken: boolean;
}

// 武器定义
interface WeaponDef {
  id: WeaponId; name: string; damage: number; fireRate: number;
  magSize: number; spread: number; auto: boolean; pellets?: number;
}

// 关卡
interface LevelData {
  name: string; grid: number[][];
  wallTex: number[];   // 网格值 → 纹理 id 映射
  spawn: Vec2; spawnDir: number;
  enemies: { pos: Vec2; type: Enemy['type']; }[];
  pickups: { pos: Vec2; type: Pickup['type']; }[];
}

// 存档
interface SaveData {
  bestTime: Record<string, number>;   // 关卡名 → 最佳通关秒数
  bestKills: Record<string, number>;
  settings: { sensitivity: number; pixelScale: number; sound: boolean; };
}
```

### 6.2 持久化

- `localStorage` key: `pixel_strike_save`
- 序列化 `SaveData` 为 JSON，主菜单/结算时读写。

---

## 7. 项目结构

```
game/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── .trae/documents/         # 本文档
└── src/
    ├── main.tsx             # 入口
    ├── App.tsx              # 顶层场景状态机
    ├── index.css            # 全局像素样式 / 字体
    ├── engine/              # 渲染引擎层
    │   ├── Raycaster.ts        # 光线投射 + DDA
    │   ├── Renderer.ts         # 像素绘制主流程
    │   ├── SpriteRenderer.ts   # billboard 精灵 + Z-buffer
    │   ├── PostFX.ts           # 像素化/扫描线/暗角/震动
    │   └── TextureAtlas.ts     # 程序化纹理生成
    ├── game/                # 游戏逻辑层
    │   ├── Game.ts             # 主循环 + 固定步长
    │   ├── Player.ts           # 玩家控制/碰撞
    │   ├── Enemy.ts            # 敌人实体 + AI 状态机
    │   ├── EnemyAI.ts          # AI 决策
    │   ├── Weapon.ts           # 武器定义/射击 hitscan
    │   ├── Projectile.ts       # 投射物（可选，命中扫描可视化）
    │   ├── Pickup.ts           # 拾取物
    │   ├── Level.ts            # 关卡加载/状态
    │   └── Combat.ts           # 命中判定/伤害结算
    ├── input/               # 输入系统
    │   ├── InputManager.ts     # 键鼠状态采集 + 指针锁
    │   └── keymap.ts           # 按键映射
    ├── render/              # 渲染辅助
    │   ├── WeaponSprite.ts     # 第一人称武器手精灵
    │   ├── Minimap.ts          # 小地图绘制
    │   └── ScreenFX.ts         # 屏幕震动/红边/命中标记
    ├── data/                # 数据/资源
    │   ├── textures.ts         # 像素纹理定义
    │   ├── sprites.ts          # 精灵帧定义
    │   ├── maps.ts             # 关卡地图数据
    │   ├── weapons.ts          # 武器数据表
    │   └── sound.ts            # WebAudio 程序化音效
    ├── state/               # Zustand 状态
    │   ├── gameStore.ts        # 场景状态机 + 玩家状态镜像
    │   ├── settingsStore.ts    # 设置
    │   └── saveStore.ts        # 存档读写
    ├── components/          # React UI 外壳
    │   ├── GameCanvas.tsx      # Canvas 容器 + rAF 桥接
    │   ├── HUD.tsx             # 战斗 HUD 覆盖层
    │   ├── Crosshair.tsx       # 准星
    │   ├── MainMenu.tsx        # 主菜单
    │   ├── PauseMenu.tsx       # 暂停菜单
    │   ├── ResultScreen.tsx    # 胜利/失败结算
    │   ├── SettingsPanel.tsx   # 设置面板
    │   ├── LoadingScreen.tsx   # 加载过渡
    │   └── ui/                 # 通用像素 UI 组件
    │       ├── PixelButton.tsx
    │       ├── PixelPanel.tsx
    │       └── BarGauge.tsx
    ├── utils/               # 工具
    │   ├── math.ts             # 向量/三角/插值
    │   ├── collision.ts        # 圆-墙碰撞
    │   ├── rng.ts              # 种子随机
    │   └── color.ts            # 像素调色板/明暗
    └── types/
        └── index.ts           # 全局类型定义
```

---

## 8. 性能策略

- 内部分辨率 320×200，光线投射每帧 ~320 列 DDA，单帧渲染 < 4ms。
- 精灵排序 + Z-buffer 遮挡，避免过绘。
- 纹理/精灵预生成到离屏 Canvas，运行时只做像素拷贝（drawImage 切片）。
- React HUD 仅在数值变化时 setState（用 zustand selector 订阅）。
- 固定逻辑步长 + 渲染插值，防止帧率波动影响手感。

---

## 9. 部署

- `npm run build` 产出静态 `dist/`，可托管于任何静态服务 / GitHub Pages。
- 纯前端，无环境变量、无 API。
