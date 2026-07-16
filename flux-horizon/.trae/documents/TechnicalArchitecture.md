# Flux Horizon 技术架构

## 1. 架构概览

```mermaid
flowchart TD
    subgraph "表现层 (React + Vite)"
        "App[App.tsx]" --> "HUD[HUD 覆盖层]"
        "App" --> "Canvas[Canvas 渲染器]"
        "HUD" --> "Controls[播放控制组件]"
        "HUD" --> "Progress[进度条组件]"
    end
    subgraph "动画引擎"
        "Canvas" --> "Loop[主循环 Loop]"
        "Loop" --> "Clock[全局时钟 Clock]"
        "Loop" --> "ChapterMixer[章节混合器]"
        "ChapterMixer" --> "C1[Genesis]"
        "ChapterMixer" --> "C2[Pulse]"
        "ChapterMixer" --> "C3[Fission]"
        "ChapterMixer" --> "C4[Tides]"
        "ChapterMixer" --> "C5[Crystallization]"
        "ChapterMixer" --> "C6[Dissolution]"
        "ChapterMixer" --> "C7[Return to Zero]"
    end
    subgraph "工具库"
        "Loop" --> "Pool[对象池]"
        "Loop" --> "Noise[噪声函数]"
        "Loop" --> "Palette[调色板管理]"
    end
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite@5
- **构建工具**：Vite（快速 HMR、生产优化）
- **渲染方案**：原生 HTML5 Canvas 2D API
- **样式方案**：CSS Modules + CSS Variables（无 Tailwind，保持影像项目轻量）
- **状态管理**：React `useRef` + `useState`（动画状态用 ref，UI 状态用 state）
- **动画驱动**：`requestAnimationFrame` + 全局 `elapsed` 时间（毫秒）
- **包管理**：npm
- **后端**：无，纯前端静态站点

## 3. 项目目录结构

```
flux-horizon/
├── .trae/
│   └── documents/
│       ├── PRD.md
│       └── TechnicalArchitecture.md
├── public/
│   └── favicon.svg
├── src/
│   ├── chapters/              # 七章渲染器
│   │   ├── index.ts           # 章节注册与混合器
│   │   ├── chapter01_genesis.ts
│   │   ├── chapter02_pulse.ts
│   │   ├── chapter03_fission.ts
│   │   ├── chapter04_tides.ts
│   │   ├── chapter05_crystallization.ts
│   │   ├── chapter06_dissolution.ts
│   │   └── chapter07_return.ts
│   ├── engine/                # 动画引擎核心
│   │   ├── loop.ts            # 主循环
│   │   ├── clock.ts           # 全局时钟
│   │   ├── renderer.ts        # Canvas 尺寸与 DPR 管理
│   │   └── easings.ts         # 缓动函数
│   ├── lib/                   # 工具库
│   │   ├── noise.ts           # 简单噪声
│   │   ├── palette.ts         # 章节调色板
│   │   └── pool.ts            # 粒子对象池
│   ├── components/            # React 组件
│   │   ├── CanvasStage.tsx    # 画布舞台
│   │   ├── HUD.tsx            # 顶部信息
│   │   └── Controls.tsx       # 底部控制栏
│   ├── hooks/                 # 自定义 Hooks
│   │   └── useAnimationLoop.ts
│   ├── types/                 # TypeScript 类型
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 4. 核心数据模型

```typescript
// 全局时间线定义（秒）
interface Timeline {
  totalDuration: number; // 1800
  chapters: ChapterDef[];
}

interface ChapterDef {
  id: string;
  name: string;
  nameEn: string;
  start: number; // 开始秒数
  end: number;   // 结束秒数
  color: string; // 主题色
}

// 章节渲染器接口
interface ChapterRenderer {
  id: string;
  setup(ctx: CanvasRenderingContext2D, width: number, height: number): void;
  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    localTime: number,
    progress: number,
    pool: ObjectPool
  ): void;
}

// 播放状态
interface PlaybackState {
  playing: boolean;
  elapsed: number; // 已播放毫秒
  lastFrameTime: number;
}
```

## 5. 章节时间线

| 章节 ID | 开始 (s) | 结束 (s) | 主题色 |
|---------|----------|----------|--------|
| genesis | 0 | 120 | `#ff4d00` |
| pulse | 120 | 300 | `#00d2ff` |
| fission | 300 | 540 | `#bd00ff` |
| tides | 540 | 840 | `#00ffb3` |
| crystallization | 840 | 1200 | `#ffe600` |
| dissolution | 1200 | 1560 | `#ff5e98` |
| return | 1560 | 1800 | `#ffffff` |

交叉淡化窗口：章节切换前后各 10 秒。

## 6. 渲染管线

1. **初始化**：根据 DPR 设置 Canvas 内部尺寸与 CSS 尺寸。
2. **每帧**：
   - 计算当前 `elapsed`（秒）。
   - 确定激活章节与过渡权重。
   - 清空画布。
   - 依次调用前一章、当前章渲染器（按透明度混合）。
   - 绘制覆盖层（可选暗角、颗粒）。
3. **性能优化**：
   - 使用 `globalCompositeOperation` 控制混合模式。
   - 粒子使用对象池复用，避免 GC。
   - 正弦/余弦值每帧预计算一次复用。

## 7. 部署

- 通过 `npm run build` 生成静态文件到 `dist/`。
- 可直接部署到任意静态托管（Vercel、Netlify、GitHub Pages）。
