## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层 (React + Vite)"
        "UI[页面组件]" --> "Store[Zustand 状态管理]"
        "Store" --> "Audio[音频引擎]"
        "Store" --> "Scene[3D 场景管理]"
    end
    subgraph "3D 渲染层"
        "Scene" --> "Piano3D[3D 钢琴组件]"
        "Scene" --> "Particles[粒子律动系统]"
        "Scene" --> "PostFX[后处理效果]"
    end
    subgraph "音频处理层"
        "Audio" --> "Synth[钢琴合成器]"
        "Audio" --> "Player[音频播放器]"
        "Audio" --> "Analyzer[频谱分析器]"
        "Audio" --> "EQ[均衡器模块]"
        "Audio" --> "Mixer[混音模块]"
    end
    subgraph "渲染层"
        "ThreeJS[Three.js / R3F]" --> "Canvas[WebGL Canvas]"
    end
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite@5
- **样式方案**：TailwindCSS@3 + CSS Variables（霓虹主题色管理）
- **状态管理**：Zustand（音频状态、UI 面板状态、粒子模式）
- **3D 渲染**：@react-three/fiber + @react-three/drei + @react-three/postprocessing
- **音频处理**：Web Audio API（OscillatorNode 合成、AudioContext 分析、BiquadFilterNode EQ）
- **后处理**：Bloom 辉光效果（UnrealBloomPass）
- **初始化工具**：`npm init vite-init@latest` React + TS 模板
- **后端**：无（纯前端应用）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 主界面（3D 场景 + 钢琴 + 粒子 + 播放控制 + 面板） |

## 4. 核心模块定义

### 4.1 音频引擎模块

```typescript
// 音频上下文管理
interface AudioEngineState {
  audioContext: AudioContext | null;
  masterGain: GainNode;
  analyzer: AnalyserNode;
  eqNodes: BiquadFilterNode[];  // 5段EQ
  pianoGain: GainNode;
  audioPlayerGain: GainNode;
}

// 钢琴合成器
interface PianoSynth {
  playNote(note: number, velocity: number): void;
  releaseNote(note: number): void;
  setWaveform(type: OscillatorType): void;
}

// EQ 配置
interface EQConfig {
  low: number;       // 60Hz ±12dB
  lowMid: number;    // 250Hz ±12dB
  mid: number;       // 1kHz ±12dB
  highMid: number;   // 4kHz ±12dB
  high: number;      // 8kHz ±12dB
}
```

### 4.2 3D 场景模块

```typescript
// 钢琴键数据
interface PianoKey {
  note: number;        // MIDI 音符编号
  isBlack: boolean;
  label: string;       // 显示标签如 "C4"
  position: [number, number, number];
  width: number;
  height: number;
}

// 粒子系统配置
interface ParticleConfig {
  mode: 'nebula' | 'wave' | 'spiral' | 'pulse';
  count: number;
  spread: number;
  speed: number;
  colorBase: [number, number, number];
}

// 频谱数据
interface SpectrumData {
  frequencies: Uint8Array;
  lowEnergy: number;
  midEnergy: number;
  highEnergy: number;
}
```

### 4.3 状态管理

```typescript
interface AppStore {
  // 音频状态
  isPlaying: boolean;
  volume: number;
  pianoVolume: number;
  audioPlayerVolume: number;
  
  // EQ 状态
  eqConfig: EQConfig;
  
  // 粒子状态
  particleMode: 'nebula' | 'wave' | 'spiral' | 'pulse';
  
  // UI 状态
  showEQPanel: boolean;
  showMixerPanel: boolean;
  
  // 频谱数据（实时更新）
  spectrumData: SpectrumData | null;
}
```

## 5. 服务器架构图

无后端服务，纯前端单页应用。

## 6. 数据模型

本项目不涉及持久化数据存储，所有状态为运行时内存状态。

## 7. 项目目录结构

```
particle-piano/
├── src/
│   ├── components/
│   │   ├── Piano3D/              # 3D 钢琴组件
│   │   │   ├── Piano3D.tsx            # 钢琴主组件
│   │   │   ├── WhiteKey.tsx           # 白键组件
│   │   │   └── BlackKey.tsx           # 黑键组件
│   │   ├── Particles/            # 粒子系统
│   │   │   ├── ParticleField.tsx      # 粒子场主组件
│   │   │   └── ParticleShaders.ts     # 粒子着色器
│   │   ├── AudioControls/        # 播放控制
│   │   │   ├── PlaybackBar.tsx        # 播放控制栏
│   │   │   └── FileLoader.tsx         # 文件加载器
│   │   ├── EQPanel/              # EQ 调频面板
│   │   │   ├── EQPanel.tsx            # EQ 面板主组件
│   │   │   └── EQSlider.tsx           # EQ 滑块
│   │   ├── MixerPanel/           # 混音面板
│   │   │   └── MixerPanel.tsx         # 混音面板
│   │   └── UI/                   # 通用 UI
│   │       ├── Panel.tsx               # 滑出面板容器
│   │       └── SpectrumVisualizer.tsx  # 频谱可视化
│   ├── audio/                    # 音频引擎
│   │   ├── AudioEngine.ts             # 音频引擎核心
│   │   ├── PianoSynth.ts              # 钢琴合成器
│   │   ├── AudioPlayer.ts             # 音频播放器
│   │   └── EQModule.ts                # 均衡器模块
│   ├── store/                    # 状态管理
│   │   └── useAppStore.ts             # 全局状态
│   ├── types/                    # 类型定义
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```