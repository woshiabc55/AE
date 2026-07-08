## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层 (React + R3F)"
        "UI[页面组件]" --> "Store[Zustand 状态管理]"
        "Store" --> "Engine[VRM 引擎核心]"
    end
    subgraph "VRM 引擎层"
        "Engine" --> "Load[模型加载模块]"
        "Engine" --> "Rig[骨骼控制模块]"
        "Engine" --> "Anim[动作驱动模块]"
        "Engine" --> "Expr[表情控制模块]"
        "Engine" --> "Render[渲染导出模块]"
    end
    subgraph "Three.js 渲染层"
        "Load" --> "GLTF[GLTFLoader]"
        "Load" --> "VRMLoader[@pixiv/three-vrm]"
        "Anim" --> "BVH[BVHLoader]"
        "Rig" --> "Scene[Three.js Scene]"
        "Scene" --> "R3F[@react-three/fiber Canvas]"
    end
    subgraph "数据层"
        "Store" --> "DB[IndexedDB 存储模块]"
        "DB" --> "IDB[(IndexedDB)]"
    end
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite@6
- **样式方案**：TailwindCSS@3 + CSS Variables（主题色管理）
- **状态管理**：Zustand（轻量、无 boilerplate）
- **3D 渲染**：three@0.160 + @react-three/fiber@8 + @react-three/drei@9（React 风格的 Three.js 声明式渲染）
- **VRM 加载**：@pixiv/three-vrm@3（支持 VRM 1.0 与 0.x，含 humanoid、expression、lookAt、springBone 模块）
- **BVH 加载**：three/examples/jsm/loaders/BVHLoader（Three.js 官方 BVH 解析器）
- **glTF 加载**：three/examples/jsm/loaders/GLTFLoader（Three.js 官方 glTF 解析器）
- **后处理**：@react-three/postprocessing@2（Bloom、色调映射，可选启用）
- **图标库**：lucide-react（线性图标，与科技感统一）
- **数据库**：IndexedDB（通过 `idb` 库封装，支持项目元数据、姿态、关键帧持久化，不存储模型本体）
- **初始化工具**：`npm create vite@latest` react-ts 模板
- **后端**：无（纯前端应用，所有数据存浏览器）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 3D 视口工作台（默认进入，含视口/动作/骨骼/表情/时间轴/导出六模式切换） |
| `/projects` | 项目存档管理面板（项目列表、导入导出） |

## 4. API 定义

无后端 API。所有数据通过 IndexedDB 本地存取，封装为 `db` 模块：

```typescript
// 项目记录接口定义
interface ProjectRecord {
  id: string;                          // UUID
  name: string;                        // 项目名称
  thumbnail: string;                   // Base64 缩略图（当前姿态截图）
  modelMeta: ModelMeta;                // VRM 模型元数据（不含模型本体）
  pose: PoseData;                      // 当前姿态（骨骼旋转 + 表情值）
  keyframes: Keyframe[];               // 关键帧数组
  timelineConfig: TimelineConfig;      // 时间轴配置（时长、帧率、循环）
  createdAt: number;
  updatedAt: number;
}

interface ModelMeta {
  vrmVersion: string;                  // "1.0" | "0.x"
  name: string;                        // 模型名称
  author: string;                      // 作者
  copyright: string;                   // 许可证信息
  thumbnail: string;                   // VRM 元数据中的缩略图（Base64）
  boneCount: number;                   // 骨骼数量
  expressionCount: number;             // 表情数量
}

interface PoseData {
  boneRotations: Record<string, Quaternion>;  // 骨骼名 -> 四元数旋转
  expressionValues: Record<string, number>;    // 表情名 -> 0~1 权重
}

interface Keyframe {
  id: string;
  time: number;                        // 0~1 归一化时间
  pose: PoseData;                      // 该时刻的完整姿态
  interpolation: 'linear' | 'step' | 'cubic';  // 插值方式
}

interface TimelineConfig {
  duration: number;                    // 总时长（秒）
  fps: number;                         // 帧率（24/30/60）
  loop: boolean;                       // 是否循环
  speed: number;                       // 播放速度倍率
}

interface Quaternion {
  x: number; y: number; z: number; w: number;
}
```

## 5. 服务器架构图

无后端服务，跳过。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Project ||--|| ModelMeta : has
    Project ||--|| PoseData : "current pose"
    Project ||--o{ Keyframe : has
    Project ||--|| TimelineConfig : has
    PoseData ||--o{ BoneRotation : stores
    PoseData ||--o{ ExpressionValue : stores
    Keyframe ||--|| PoseData : "frame pose"

    Project {
        string id PK
        string name
        string thumbnail
        number createdAt
        number updatedAt
    }
    ModelMeta {
        string vrmVersion
        string name
        string author
        string copyright
        number boneCount
        number expressionCount
    }
    PoseData {
        string id PK
    }
    Keyframe {
        string id PK
        number time
        string interpolation
    }
    TimelineConfig {
        number duration
        number fps
        boolean loop
        number speed
    }
```

### 6.2 数据定义语言（IndexedDB Schema）

```javascript
// IndexedDB 数据库结构
db = {
  name: "VRMStudio",
  version: 1,
  stores: {
    projects: {
      keyPath: "id",
      indexes: [
        { name: "by_updatedAt", keyPath: "updatedAt" },
        { name: "by_name", keyPath: "name" }
      ]
    },
    settings: {
      keyPath: "key"
      // 存储用户偏好：主题、默认光源、导出设置等
    }
  }
}
```

## 7. 项目目录结构（整理框架）

```
vrm-studio/
├── src/
│   ├── components/              # UI 组件层
│   │   ├── Viewport/            # 3D 视口
│   │   │   ├── ViewportCanvas.tsx     # R3F Canvas 主容器
│   │   │   ├── VRMModel.tsx          # VRM 模型渲染组件
│   │   │   ├── SceneEnvironment.tsx  # 网格地面、光源、坐标轴
│   │   │   ├── BoneGizmo.tsx         # 骨骼可视化
│   │   │   └── CameraControls.tsx    # 相机控制
│   │   ├── Panels/             # 侧边面板
│   │   │   ├── ScenePanel.tsx        # 场景配置面板
│   │   │   ├── ActionPanel.tsx       # 动作驱动面板
│   │   │   ├── BonePanel.tsx         # 骨骼控制面板
│   │   │   ├── ExpressionPanel.tsx   # 表情控制面板
│   │   │   └── ExportPanel.tsx       # 渲染导出面板
│   │   ├── Timeline/           # 时间轴
│   │   │   ├── Timeline.tsx          # 时间轴主容器
│   │   │   ├── TrackList.tsx         # 轨道列表
│   │   │   ├── KeyframeBar.tsx       # 关键帧轨道
│   │   │   └── PlaybackControls.tsx  # 播放控制
│   │   ├── Projects/          # 项目存档
│   │   │   ├── ProjectList.tsx       # 项目列表
│   │   │   └── ProjectCard.tsx      # 项目卡片
│   │   └── common/            # 通用组件
│   │       ├── Panel.tsx
│   │       ├── Slider.tsx
│   │       └── Button.tsx
│   ├── engine/                 # VRM 引擎核心层
│   │   ├── VRMLoader.ts        # VRM/glTF 加载与解析
│   │   ├── BoneController.ts  # 骨骼层级与旋转控制
│   │   ├── AnimationDriver.ts # 动作驱动（预设/BVH/手动）
│   │   ├── ExpressionController.ts  # 表情 BlendShape 控制
│   │   ├── BVHRetargeter.ts    # BVH 骨骼重定向
│   │   ├── PoseSerializer.ts   # 姿态序列化/反序列化
│   │   └── RenderExporter.ts  # PNG/WebM 渲染导出
│   ├── presets/                # 预设数据
│   │   ├── animations.ts       # 预设动作库（Idle/Walk/Wave/Jump/Dance）
│   │   └── expressions.ts      # 预设表情组合
│   ├── store/                  # 状态管理层
│   │   ├── useModelStore.ts    # 模型状态
│   │   ├── usePoseStore.ts     # 姿态状态
│   │   ├── useTimelineStore.ts # 时间轴状态
│   │   └── useUIStore.ts       # UI 状态
│   ├── db/                     # 数据持久化层
│   │   ├── database.ts         # IndexedDB 初始化
│   │   └── projectRepo.ts     # 项目 CRUD
│   ├── types/                  # TypeScript 类型
│   │   └── index.ts
│   ├── utils/                  # 工具函数
│   │   ├── math.ts             # 四元数/欧拉角转换
│   │   └── file.ts             # 文件处理
│   ├── pages/
│   │   ├── Studio.tsx          # 主工作台
│   │   └── Projects.tsx        # 项目存档页
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```
