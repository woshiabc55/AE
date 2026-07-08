# FlowForge — 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层 (React + Vite)"]
        UI["UI 组件层<br/>工作台/项目管理"]
        Store["状态层<br/>Zustand Stores"]
        Engine["引擎层<br/>蓝图引擎/AI生成器/代码同步"]
    end
    subgraph Data["数据层"]
        DB["IndexedDB<br/>(Dexie)"]
        FS["项目文件模型<br/>(内存态)"]
    end
    subgraph External["外部服务"]
        LLM["LLM 接口<br/>(预留, 可选)"]
    end
    UI --> Store
    Store --> Engine
    Engine --> FS
    Engine -.可选.-> LLM
    Store --> DB
```

纯前端架构，无后端服务。所有项目数据持久化在浏览器 IndexedDB，AI 生成默认走本地规则引擎，预留 LLM 接入点。

## 2. 技术说明
- **前端框架**：React@18 + TypeScript + Vite
- **样式**：Tailwind CSS@3 + CSS 变量主题
- **状态管理**：Zustand（轻量、无 boilerplate）
- **蓝图编辑器**：`@xyflow/react`（React Flow v12）— 提供节点画布、连线、缩放平移、小地图
- **代码编辑器**：CodeMirror@6（`@codemirror/state` + `@codemirror/view` + lang-javascript）— 轻量、可定制
- **持久化**：Dexie（IndexedDB 封装）
- **图标**：lucide-react
- **动画**：CSS + Framer Motion（节点生成/属性面板滑入）
- **AI 生成**：本地意图解析 + 节点模板引擎（数据驱动），预留 `generateBlueprint(prompt): Promise<Node[]>` 接口可替换为真实 LLM
- **工具函数**：clsx + tailwind-merge
- **初始化工具**：vite-init（React + TS 模板）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 重定向到 `/projects` |
| `/projects` | 项目管理列表页 |
| `/workspace/:id` | 指定项目工作台（双面板 + 蓝图 + AI） |

使用 `react-router-dom@6`。

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Project ||--o{ CodeFile : contains
    Project ||--o{ BlueprintNode : contains
    Project ||--o{ BlueprintEdge : contains
    Project {
        string id PK
        string name
        string description
        number createdAt
        number updatedAt
        string thumbnail
    }
    CodeFile {
        string id PK
        string projectId FK
        string name
        string language
        string content
    }
    BlueprintNode {
        string id PK
        string projectId FK
        string type
        string category
        string label
        json data
        number x
        number y
    }
    BlueprintEdge {
        string id PK
        string projectId FK
        string source
        string target
        string sourceHandle
        string targetHandle
        string kind
    }
```

### 4.2 TypeScript 类型定义

```typescript
export type NodeCategory = 'event' | 'function' | 'variable' | 'control' | 'ai';

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  thumbnail?: string;
}

export interface CodeFile {
  id: string;
  projectId: string;
  name: string;
  language: 'javascript' | 'typescript' | 'json';
  content: string;
}

export interface BlueprintNodeData {
  category: NodeCategory;
  label: string;
  params: Record<string, unknown>;
  inputs: PinDef[];
  outputs: PinDef[];
}

export interface PinDef {
  id: string;
  name: string;
  kind: 'exec' | 'data';
  dataType?: string;
}

export interface BlueprintNode {
  id: string;
  projectId: string;
  type: string;            // React Flow node type
  position: { x: number; y: number };
  data: BlueprintNodeData;
}

export interface BlueprintEdge {
  id: string;
  projectId: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  kind: 'exec' | 'data';
  animated?: boolean;
}
```

### 4.3 数据定义语言（IndexedDB / Dexie Schema）

```typescript
import Dexie, { Table } from 'dexie';

class FlowForgeDB extends Dexie {
  projects!: Table<Project, string>;
  codeFiles!: Table<CodeFile, string>;
  nodes!: Table<BlueprintNode, string>;
  edges!: Table<BlueprintEdge, string>;

  constructor() {
    super('flowforge');
    this.version(1).stores({
      projects: 'id, name, updatedAt',
      codeFiles: 'id, projectId, name',
      nodes: 'id, projectId, category',
      edges: 'id, projectId, source, target',
    });
  }
}
```

## 5. 目录结构

```
flowforge/
├── src/
│   ├── components/
│   │   ├── Workspace/          # 工作台
│   │   │   ├── Header.tsx
│   │   │   ├── CodePanel.tsx   # 左面板代码编辑
│   │   │   ├── BlueprintPanel.tsx # 右面板蓝图画布
│   │   │   ├── NodePalette.tsx # 节点库
│   │   │   ├── Inspector.tsx   # 属性检查器
│   │   │   ├── AIBar.tsx       # AI 输入栏
│   │   │   └── StatusBar.tsx
│   │   ├── Projects/           # 项目管理
│   │   │   ├── ProjectList.tsx
│   │   │   └── ProjectCard.tsx
│   │   ├── nodes/              # 蓝图节点渲染
│   │   │   ├── EventNode.tsx
│   │   │   ├── FunctionNode.tsx
│   │   │   ├── VariableNode.tsx
│   │   │   ├── ControlNode.tsx
│   │   │   └── AINode.tsx
│   │   └── common/
│   ├── engine/
│   │   ├── nodeRegistry.ts     # 节点定义注册表
│   │   ├── aiGenerator.ts      # AI 蓝图生成器
│   │   ├── codeSync.ts         # 蓝图↔代码同步
│   │   └── layout.ts           # 自动布局
│   ├── db/
│   │   └── database.ts         # Dexie 封装
│   ├── store/
│   │   ├── useProjectStore.ts
│   │   ├── useBlueprintStore.ts
│   │   └── useUIStore.ts
│   ├── types/
│   │   └── index.ts
│   ├── pages/
│   │   ├── Projects.tsx
│   │   └── Workspace.tsx
│   ├── lib/
│   │   └── utils.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── postcss.config.js
```

## 6. 关键引擎设计

### 6.1 节点注册表（nodeRegistry）
数据驱动的节点定义，所有节点类型在启动时注册，节点库与 AI 生成器均读取此表。

```typescript
interface NodeDefinition {
  type: string;
  category: NodeCategory;
  label: string;
  description: string;
  inputs: PinDef[];
  outputs: PinDef[];
  defaultParams: Record<string, unknown>;
}
```

### 6.2 AI 生成器（aiGenerator）
- 输入：自然语言 prompt
- 流程：关键词分词 → 意图匹配（抓取/下载/循环/分支等）→ 命中节点模板组合 → 自动连线 → 力导向布局
- 输出：`{ nodes: BlueprintNode[], edges: BlueprintEdge[] }`
- 接口签名预留 LLM 替换：`generateBlueprint(prompt: string): Promise<{nodes, edges}>`

### 6.3 代码同步（codeSync）
- 蓝图变更 → 拓扑排序节点 → 生成可读的 JavaScript/TypeScript 代码
- 代码手动编辑不回写蓝图（单向：蓝图→代码），避免双向解析复杂度

## 7. 约束与决策
- 不引入后端，保证"独立项目"可纯前端运行/部署
- React Flow v12 而非自研画布，保证节点交互成熟度与性能
- AI 默认本地引擎，避免依赖外部密钥；LLM 为可选增强
- 桌面优先，移动端只读
