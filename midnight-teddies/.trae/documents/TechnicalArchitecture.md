## 1. 架构设计

```mermaid
flowchart TD
    subgraph "表现层 (React + Canvas 2D)"
        UI["页面/菜单组件"] --> Store["Zustand 状态管理"]
        Canvas["Canvas 2D 渲染器"] --> Scene["场景合成器"]
    end
    subgraph "游戏引擎层"
        Store --> Engine["GameEngine 主循环"]
        Engine --> Night["夜晚时间系统"]
        Engine --> Power["电力系统"]
        Engine --> Door["门禁/门灯系统"]
        Engine --> Camera["监控系统"]
        Engine --> AI["玩偶 AI 系统"]
        Engine --> Jump["跳跃惊吓系统"]
    end
    subgraph "3D 素材层 (Three.js)"
        AssetFactory["玩偶模型工厂"] --> SpriteCache["精灵图缓存"]
        SpriteCache --> Canvas
    end
    subgraph "数据层"
        Store --> DB["IndexedDB 存档模块"]
        DB --> IDB[("IndexedDB")]
    end
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite@5（Node.js 生态）
- **样式方案**：TailwindCSS@3 + CSS Variables（恐怖主题色管理）
- **状态管理**：Zustand（轻量、无 boilerplate，适合游戏状态频繁更新）
- **2D 渲染**：原生 Canvas 2D API（办公室视图、监控画面、HUD 合成）
- **3D 素材**：Three.js（程序化构建玩偶低多边形模型，渲染到离屏 Canvas 后缓存为精灵图）
- **音频系统**：Web Audio API + 程序化生成（无法用外部音频文件时，用振荡器合成八音盒/噪音/尖叫）
- **数据库**：IndexedDB（通过 `idb` 库封装，存档进度与设置）
- **初始化工具**：`npm create vite@latest` React + TS 模板
- **后端**：无（纯前端应用，数据全部存浏览器）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 主菜单（开始/继续/自定义夜/图鉴/设置） |
| `/night/:id` | 夜晚生存玩法（核心游戏画面） |
| `/custom` | 自定义夜 AI 调节界面 |
| `/gallery` | 玩偶图鉴（3D 预览 + 档案） |

## 4. API 定义

无后端 API。所有数据通过 IndexedDB 本地存取，封装为 `db` 模块：

```typescript
// 存档数据接口
interface SaveRecord {
  id: string;                  // 固定为 "main"
  highestNight: number;        // 已通关最高夜晚 (0-6)
  nightsCompleted: number[];   // 已通关夜晚列表
  customConfig: AILevels;      // 上次自定义夜配置
  settings: GameSettings;      // 音量/震动等设置
  updatedAt: number;
}

interface AILevels {
  teddy: number;    // 0-20
  bunny: number;    // 0-20
  chickie: number;  // 0-20
  foxy: number;     // 0-20
}

interface GameSettings {
  masterVolume: number;   // 0-1
  sfxVolume: number;      // 0-1
  screenShake: boolean;
}

// 玩偶运行时状态
interface AnimatronicState {
  id: AnimatronicId;       // 'teddy' | 'bunny' | 'chickie' | 'foxy'
  aiLevel: number;         // 0-20
  location: LocationId;    // 当前所在房间
  pathIndex: number;       // 在路径中的索引
  isAtDoor: boolean;       // 是否在门口
  isAttacking: boolean;    // 是否正在攻击
  moveCooldown: number;    // 下次移动检查冷却 (ms)
}

// 监控摄像头定义
interface CameraDef {
  id: string;              // '1A' ~ '4B'
  name: string;            // "舞台" / "海盗窟" 等
  location: LocationId;    // 对应房间
  hasStatic: boolean;      // 是否带雪花
  viewAngle: 'wide' | 'corner' | 'hall';
}
```

## 5. 服务器架构图

无后端服务，跳过。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    SaveRecord ||--|| AILevels : has
    SaveRecord ||--|| GameSettings : has
    GameSession ||--o{ AnimatronicState : tracks
    GameSession ||--|| OfficeState : has
    GameSession ||--|| PowerState : has
    CameraDef ||--|| LocationId : views

    SaveRecord {
        string id PK
        number highestNight
        number[] nightsCompleted
        number updatedAt
    }
    AILevels {
        number teddy
        number bunny
        number chickie
        number foxy
    }
    AnimatronicState {
        string id PK
        number aiLevel
        string location
        number pathIndex
        boolean isAtDoor
        boolean isAttacking
    }
    OfficeState {
        boolean leftDoorClosed
        boolean rightDoorClosed
        boolean leftLightOn
        boolean rightLightOn
        boolean monitorUp
    }
    PowerState {
        number percent
        number drainRate
        boolean outage
    }
```

### 6.2 数据定义语言（IndexedDB Schema）

```javascript
db = {
  name: "MidnightTeddies",
  version: 1,
  stores: {
    saves: {
      keyPath: "id"     // 固定 "main"
    }
  }
}
```

## 7. 游戏机制详细设计

### 7.1 玩偶 AI 移动机制（致敬 FNAF 原作）
- 每 ~3 秒（302 ticks）游戏随机取 1-20，若小于玩偶 AI 等级则进入「可能移动」
- 进入「可能移动」后启动计时器，到时沿固定路径前进一格
- 监控打开时玩偶移动暂停（除 Freddy 在东厅角落、Foxy 在海盗窟外）
- 各玩偶路径：
  - **Teddy（熊）**：舞台 → 就餐区 → 洗手间 → 厨房 → 东厅 → 东厅角 → 办公室（右门）
  - **Bunny（兔）**：舞台 → 就餐区 → 后台 → 西厅 → 西厅角 → 办公室（左门）
  - **Chickie（鸡）**：舞台 → 就餐区 → 洗手间 → 厨房 → 东厅 → 东厅角 → 办公室（右门）
  - **Foxy（狐）**：海盗窟（4 阶段幕布）→ 西厅冲刺 → 办公室（左门）

### 7.2 电力消耗机制
- 基础消耗：每秒 -0.1%（待机）
- 监控打开：额外 -0.2%/秒
- 单扇门关闭：额外 -0.3%/秒
- 单盏门灯：额外 -0.2%/秒
- 电力归零：触发停电事件 → Freddy 八音盒倒计时（5-20s 随机）→ 跳跃惊吓

### 7.3 攻击判定
- 玩偶到达门口（左/右）→ 玩家未关门 → 下次移动检查时进入办公室 → 5-10s 后跳跃惊吓
- Foxy 冲刺：海盗窟幕布全开 → 玩家未及时关左门 → 冲刺撞击，扣电力 1%/6%/11%... 递增
- 停电后 Freddy 必定从左门来袭，仅靠 6 点报时幸存

### 7.4 夜晚 AI 等级表

| 夜晚 | Teddy | Bunny | Chickie | Foxy |
|------|-------|-------|---------|------|
| 1 | 0 | 0 | 0 | 0 |
| 2 | 0 | 3 | 1 | 1 |
| 3 | 1 | 0 | 5 | 2 |
| 4 | 1-2 | 2 | 4 | 6 |
| 5 | 3 | 5 | 7 | 5 |
| 6 | 4 | 10 | 12 | 6 |
| 自定义 | 0-20 | 0-20 | 0-20 | 0-20 |

### 7.5 时间系统
- 每个夜晚 6 小时（12AM→6AM）
- 每小时现实 60 秒（共 6 分钟/夜，平衡难度与节奏）
- 6 点报时：钟声 6 响 + 通关音效

## 8. 3D 素材渲染方案

### 8.1 玩偶 3D 模型构建（Three.js 程序化）
- **Teddy 熊**：球形头部 + 圆耳朵 + 圆身 + 黑色礼帽 + 麦克风，棕色绒毛材质
- **Bunny 兔**：长椭圆头 + 长耳朵 + 紫色身躯 + 红色领结 + 吉他，紫色绒毛材质
- **Chickie 鸡**：黄色圆头 + 橙色喙 + 围嘴 + 杯子蛋糕道具，黄色绒毛材质
- **Foxy 狐**：尖吻 + 眼罩 + 铁钩 + 破损露骨架，暗红色破损材质
- 共同特征：暴露金属内骨架（关节/胸口）、恐怖空洞眼睛、锋利牙齿

### 8.2 精灵图生成流水线
1. Three.js 离屏场景构建玩偶模型
2. 多角度（正面/左 45°/右 45°/门口特写/跳跃惊吓特写）渲染到 WebGLRenderTarget
3. `readPixels` 提取像素 → 写入 Canvas → 导出为 `ImageBitmap`
4. 缓存到 `SpriteCache`，游戏运行时 Canvas 2D 直接 `drawImage`
5. 图鉴页保留实时 3D 场景供旋转预览

## 9. 项目目录结构

```
midnight-teddies/
├── src/
│   ├── components/              # React UI 组件层
│   │   ├── Menu/                # 主菜单
│   │   │   ├── MainMenu.tsx
│   │   │   └── MenuBackground.tsx
│   │   ├── Game/                # 游戏画面
│   │   │   ├── OfficeView.tsx        # 办公室第一人称视图
│   │   │   ├── MonitorPanel.tsx      # 监控面板
│   │   │   ├── CameraView.tsx        # 单摄像头画面
│   │   │   ├── HUD.tsx               # 电力/时钟/夜晚 HUD
│   │   │   ├── DoorControls.tsx      # 门禁门灯控制
│   │   │   └── JumpscareOverlay.tsx  # 跳跃惊吓覆盖层
│   │   ├── NightIntro/          # 夜晚过场
│   │   │   └── PhoneCall.tsx         # 电话男打字机
│   │   ├── CustomNight/         # 自定义夜
│   │   │   └── AISliders.tsx
│   │   ├── Gallery/             # 玩偶图鉴
│   │   │   ├── ModelViewer.tsx       # 3D 实时预览
│   │   │   └── CharacterCard.tsx
│   │   └── common/
│   │       ├── CRTFilter.tsx         # CRT 滤镜效果
│   │       └── StaticNoise.tsx       # 雪花噪点
│   ├── engine/                  # 游戏引擎核心层
│   │   ├── GameEngine.ts        # 主循环 (requestAnimationFrame)
│   │   ├── NightClock.ts        # 时间推进
│   │   ├── PowerSystem.ts       # 电力消耗
│   │   ├── DoorSystem.ts        # 门禁门灯
│   │   ├── CameraSystem.ts      # 监控切换
│   │   ├── AnimatronicAI.ts     # 玩偶 AI 调度
│   │   ├── Jumpscare.ts         # 跳跃惊吓触发
│   │   └── Renderer.ts          # Canvas 2D 场景合成
│   ├── assets3d/                # 3D 素材层
│   │   ├── AssetFactory.ts      # 玩偶模型工厂
│   │   ├── models/
│   │   │   ├── TeddyModel.ts
│   │   │   ├── BunnyModel.ts
│   │   │   ├── ChickieModel.ts
│   │   │   └── FoxyModel.ts
│   │   └── SpriteCache.ts       # 精灵图缓存
│   ├── audio/                   # 程序化音频
│   │   ├── AudioEngine.ts       # Web Audio 封装
│   │   ├── MusicBox.ts          # Freddy 八音盒
│   │   ├── Noise.ts             # 雪花/脚步噪音
│   │   └── Scream.ts            # 跳跃惊吓尖叫
│   ├── store/                   # 状态管理层
│   │   ├── useGameStore.ts      # 游戏运行时状态
│   │   ├── useSaveStore.ts      # 存档状态
│   │   └── useUIStore.ts        # UI 状态
│   ├── data/                    # 静态数据
│   │   ├── cameras.ts           # 摄像头定义
│   │   ├── paths.ts             # 玩偶移动路径
│   │   ├── nights.ts            # 夜晚 AI 等级表
│   │   └── phoneCalls.ts        # 电话男台词
│   ├── db/                      # 数据持久化层
│   │   ├── database.ts          # IndexedDB 初始化
│   │   └── saveRepo.ts          # 存档 CRUD
│   ├── types/                   # TypeScript 类型
│   │   └── index.ts
│   ├── utils/                   # 工具函数
│   │   ├── rng.ts               # 可种子随机数
│   │   └── format.ts            # 时间/数字格式化
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```
