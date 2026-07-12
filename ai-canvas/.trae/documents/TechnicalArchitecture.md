# AI FlowMind — 技术架构文档

## 1. 技术栈选型

| 层 | 选型 | 理由 |
|----|------|------|
| 构建工具 | Vite 6 | 与 /workspace 现有项目对齐，HMR 快，零配置 TS |
| 框架 | React 18 + TypeScript | 生态成熟，类型安全，与工作区既有项目一致 |
| 路由 | react-router-dom 7 | 存档多视图（工作台 / 存档列表 / 设置） |
| 画布引擎 | ReactFlow 12 (@xyflow/react) | 业界事实标准，节点/边/小地图/布局算法开箱即用 |
| 自动布局 | dagre + 前端实现 tree/radial | dagre 处理有向图，自定义算法覆盖思维导图场景 |
| 状态管理 | Zustand 5 | 轻量、无 Provider、与现有项目风格一致 |
| 样式 | Tailwind CSS 3 + CSS 变量 | 原子化 + 主题变量便于深色科技风 |
| 图标 | lucide-react | 线性风格契合科技感 |
| 本地存储 | idb 8 (IndexedDB 封装) | 容量大、异步、结构化存档 |
| HTTP | 原生 fetch + SSE | 无需额外依赖，支持流式 |
| 工具库 | clsx + tailwind-merge | 类名组合 |

## 2. 目录结构

```
ai-canvas/
├── .trae/documents/         # PRD 与技术文档
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Canvas/           # 画布相关
│   │   │   ├── FlowCanvas.tsx        # ReactFlow 主画布
│   │   │   ├── nodes/
│   │   │   │   ├── ProcessNode.tsx   # 流程节点
│   │   │   │   ├── DecisionNode.tsx  # 判断节点
│   │   │   │   ├── NoteNode.tsx      # 注释节点
│   │   │   │   └── MindNode.tsx      # 思维导图节点
│   │   │   ├── Toolbar.tsx           # 顶部工具栏
│   │   │   └── ContextMenu.tsx       # 右键菜单
│   │   ├── Chat/             # AI 对话面板
│   │   │   ├── ChatPanel.tsx         # 对话主面板
│   │   │   ├── MessageList.tsx       # 消息列表
│   │   │   ├── MessageBubble.tsx     # 单条消息气泡
│   │   │   ├── CommandCard.tsx       # 命令执行结果卡片
│   │   │   ├── ModeTabs.tsx          # 模式切换
│   │   │   └── ChatInput.tsx         # 输入区
│   │   ├── Archive/          # 存档管理
│   │   │   └── ArchiveDrawer.tsx
│   │   ├── Settings/         # 设置弹窗
│   │   │   └── SettingsDialog.tsx
│   │   └── common/           # 通用组件
│   │       ├── Button.tsx
│   │       ├── Dialog.tsx
│   │       └── Tooltip.tsx
│   ├── engine/               # 核心引擎
│   │   ├── commandBridge.ts  # AI 命令解析与执行
│   │   ├── layout.ts         # 自动布局算法
│   │   ├── serialize.ts      # 画布序列化/反序列化
│   │   └── export.ts         # PNG / Markdown 导出
│   ├── ai/                   # AI 相关
│   │   ├── client.ts         # OpenAI 兼容客户端
│   │   ├── prompts.ts        # 各模式系统提示词
│   │   ├── proxies.ts        # 免费公共代理列表
│   │   └── types.ts          # 命令与消息类型
│   ├── store/                # Zustand 状态
│   │   ├── useCanvasStore.ts # 画布状态（节点/边/选中）
│   │   ├── useChatStore.ts   # 对话历史与模式
│   │   ├── useConfigStore.ts # AI 配置（Key/模型/代理）
│   │   └── useArchiveStore.ts# 存档列表与当前存档
│   ├── db/
│   │   └── database.ts       # IndexedDB 封装
│   ├── pages/
│   │   ├── Studio.tsx        # 主工作台
│   │   └── Home.tsx          # 入口/最近存档
│   ├── lib/
│   │   └── utils.ts          # cn / id 生成 / 工具函数
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 3. 核心架构图

```mermaid
flowchart LR
    "subgraph 前端纯静态应用"
    "UI[React UI 层]" --> "Store[Zustand Store]"
    "Store --> CanvasStore[画布状态]"
    "Store --> ChatStore[对话状态]"
    "Store --> ConfigStore[AI 配置]"
    "UI --> Engine[Engine 引擎层]"
    "Engine --> CommandBridge[命令桥]"
    "Engine --> Layout[布局算法]"
    "Engine --> Serialize[序列化]"
    "ChatStore --> AIClient[AI Client]"
    "AIClient -->|fetch/SSE| Proxy{免费公共代理 / 自填 Key}"
    "Proxy --> Model[OpenAI 兼容模型]"
    "Model -->|JSON 命令| AIClient"
    "AIClient --> CommandBridge"
    "CommandBridge --> CanvasStore"
    "CanvasStore --> ReactFlow[ReactFlow 渲染]"
    "Serialize --> IndexedDB[(IndexedDB)]"
    "end"
```

## 4. 关键模块设计

### 4.1 命令桥 (commandBridge.ts)

命令桥是 AI 与画布之间的「沟通桥梁」，职责：
1. 校验 AI 返回的 `commands` 数组结构与字段
2. 对节点 ID 做唯一性检查，冲突时自动重命名并记录映射
3. 调用 Zustand store 的 action 执行变更
4. 收集执行结果（成功/失败/跳过）返回给对话面板展示

```typescript
interface CommandResult {
  action: string;
  success: boolean;
  message: string;
  affected?: string[]; // 受影响的节点/边 ID
}

async function executeCommands(
  commands: AICommand[],
  store: CanvasStore
): Promise<CommandResult[]>
```

### 4.2 AI 客户端 (ai/client.ts)

- 接口形态：OpenAI Chat Completions 兼容（`/v1/chat/completions`）
- 请求方式：先非流式拿完整 JSON（便于解析命令）；后续可升级 SSE 流式
- 默认接入「免费公共代理」列表（`ai/proxies.ts`），失败自动切换下一个
- 用户可在设置中填入自己的 Key 与接口地址，覆盖默认代理

```typescript
interface AIRequest {
  messages: ChatMessage[];
  mode: 'operate' | 'ask' | 'generate' | 'analyze';
  temperature?: number;
}

interface AIResponse {
  reply: string;          // 给用户看的自然语言回复
  commands?: AICommand[]; // 结构化命令
}
```

### 4.3 四种 AI 模式 (ai/prompts.ts)

| 模式 | 系统提示词要点 | 期望返回 |
|------|---------------|---------|
| operate（操作） | 把用户指令翻译为最小命令集，必须返回 commands | reply + commands |
| ask（问答） | 作为画布助手，回答问题，不修改画布 | reply |
| generate（生成） | 根据需求描述生成完整结构，返回大量 add_node/add_edge | reply + commands |
| analyze（分析） | 读取当前画布摘要，给出评估与优化建议命令 | reply + commands(可选) |

### 4.4 画布状态 (useCanvasStore.ts)

```typescript
interface CanvasState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedIds: string[];
  viewport: { x: number; y: number; zoom: number };
  history: HistorySnapshot[]; // 撤销栈
  // actions
  addNode, updateNode, removeNode,
  addEdge, removeEdge,
  setViewport, select, clear,
  undo, redo, applyCommands
}
```

### 4.5 自动布局 (engine/layout.ts)

- `dagre`：有向分层布局，适合流程图
- `tree`：自定义水平/垂直树形，适合思维导图
- `radial`：径向放射，适合中心主题发散

### 4.6 存档序列化 (engine/serialize.ts + db/database.ts)

IndexedDB 库 `ai-flowmind-db`，对象仓库 `archives`：
```typescript
interface Archive {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  thumbnail: string;     // dataURL
  data: {
    nodes: FlowNode[];
    edges: FlowEdge[];
    viewport: Viewport;
    messages: ChatMessage[];
  };
}
```

## 5. 数据流

1. **用户拖拽节点** → ReactFlow 触发 `onNodesChange` → `useCanvasStore` 更新 → ReactFlow 重渲染
2. **用户发送 AI 消息** → `useChatStore.addMessage(user)` → `ai/client.call()` → 返回 `AIResponse` → `commandBridge.executeCommands()` → `useCanvasStore.applyCommands()` → `useChatStore.addMessage(ai, results)`
3. **保存存档** → `serialize.toJSON(state)` → `db.put(archive)` → `useArchiveStore.refresh()`

## 6. 免费公共 AI 代理策略

`ai/proxies.ts` 维护一个代理列表（运行时可切换）：

```typescript
export const FREE_PROXIES = [
  {
    name: 'chatanywhere',
    baseUrl: 'https://api.chatanywhere.tech/v1',
    apiKey: 'free-key-xxx',  // 公共免费 key
    model: 'gpt-4o-mini',
  },
  // 其他公共代理...
];
```

**降级策略**：
1. 优先用用户自填配置（若有 Key）
2. 否则按顺序尝试免费代理列表
3. 全部失败时返回友好错误提示，引导用户在设置中填入自己的 Key

**法律与稳定性提示**：免费公共代理仅用于演示，生产环境强烈建议用户填入自有 Key（DeepSeek、智谱、Kimi 等国内厂商均有免费额度）。

## 7. 部署架构

- 纯前端静态产物（Vite build → `dist/`）
- 可托管至 GitHub Pages（与 /workspace 现有项目一致）、Vercel、Netlify
- 无需任何后端服务，AI 调用直连第三方接口
- 构建产物包含 WASM-free 的纯 JS，体积预计 < 1MB（gzip）

## 8. 性能优化

- ReactFlow 节点 memo 化，避免无关重渲染
- 节点数 > 100 时启用 `onlyRenderVisibleElements`
- AI 响应流式渲染（首字节后逐步显示）
- IndexedDB 操作批量提交，避免频繁 IO
- 历史栈限制 50 步，超出丢弃最旧

## 9. 安全与隐私

- API Key 仅存 localStorage，不明文打印
- 所有 AI 调用走 HTTPS
- 不收集任何用户数据，不上报埋点
- 导出 JSON 不含 API Key

## 10. 与 /workspace 现有项目的关系

- 物理隔离：新项目位于 `/workspace/ai-canvas/`，独立 `package.json`、独立构建
- 技术栈对齐：复用 Vite + React + TS + Tailwind + Zustand + idb 选型，降低维护成本
- 部署独立：可单独推送至不同 GitHub Pages 子路径
