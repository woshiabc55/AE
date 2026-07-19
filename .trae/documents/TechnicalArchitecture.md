## 1. 架构设计

```mermaid
flowchart TB
    subgraph FE["前端层 (React + Vite)"]
        UI["页面与组件"]
        STORE["状态管理 Zustand"]
        ROUTER["路由 React Router"]
    end
    subgraph BE["后端层 (Node.js + Express)"]
        API["REST API"]
        SCRAPER["抓取引擎"]
        CLI_PROXY["CLI 代理（qwen/qoder/trae）"]
    end
    subgraph DATA["数据层"]
        DB["本地 JSON 数据库"]
        LOG["抓取日志"]
    end
    UI --> STORE
    STORE --> API
    API --> SCRAPER
    API --> CLI_PROXY
    SCRAPER --> DB
    SCRAPER --> LOG
    CLI_PROXY --> LOG
```

## 2. 技术选型
- **前端**：React@18 + Vite@5 + TypeScript + TailwindCSS@3 + Zustand + React Router v6
- **动效**：Framer Motion（卡片入场、终端切换、悬浮微交互）
- **图标**：lucide-react
- **初始化工具**：Vite
- **后端**：Node.js + Express@4（提供 CLI 代理与抓取 API）
- **数据存储**：本地 JSON 文件（`server/data/*.json`），低门槛可读可改
- **CLI 模拟**：后端使用 `child_process.spawn` 调用真实 CLI（若环境已安装），未安装时回退到内置模拟输出流

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 总览驾驶舱（技能卡片墙 + 终端预览 + 今日推荐） |
| `/terminal` | AI 终端（qwen / qoder / trae 切换） |
| `/skills` | 技能广场（全部技能卡片） |
| `/games` | 热门游戏库 |
| `/memes` | 热梗词典 |
| `/scraper` | 抓取中心（任务队列 + 日志） |

## 4. API 定义

### 4.1 CLI 代理
```ts
// POST /api/cli/run
interface RunRequest {
  cli: 'qwen' | 'qoder' | 'trae';
  command: string;
}
interface RunResponse {
  sessionId: string;
  output: string; // 流式分块返回
}
// GET /api/cli/stream/:sessionId  (SSE 流)
```

### 4.2 游戏与热梗
```ts
// GET /api/games?category=&q=
interface Game {
  id: string;
  name: string;          // 游戏名
  alias?: string;        // 英文名/别名
  category: string[];    // MOBA/FPS/RPG/二次元/沙盒/竞技
  cover: string;         // 封面图 URL
  hot: number;           // 热度 0-100
  desc: string;          // 简介
  platform: string[];    // PC/手游/主机
  tags: string[];
}
// GET /api/memes?category=&q=
interface Meme {
  id: string;
  name: string;          // 梗名
  meaning: string;       // 释义
  origin: string;        // 出处
  era: string;           // 年代/爆发期 e.g. 2024
  hot: number;           // 热度 0-100
  example: string;       // 示例用法
  emoji: string;         // 代表 emoji
}
```

### 4.3 抓取任务
```ts
// POST /api/scrape
interface ScrapeRequest {
  type: 'game' | 'meme';
  targetId: string;
}
// GET /api/scrape/tasks
interface ScrapeTask {
  id: string;
  type: 'game' | 'meme';
  target: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  progress: number;      // 0-100
  createdAt: number;
  log: string[];
}
// GET /api/scrape/stream  (SSE 实时日志)
```

## 5. 服务端架构图

```mermaid
flowchart LR
    CTRL["路由 Controller"] --> SVC["Service 层"]
    SVC --> REPO["Repository 层"]
    REPO --> DB[("JSON 数据库")]
    SVC --> CLI["CLI Spawn"]
    SVC --> LOG[("日志文件")]
```

### 5.1 模块职责
- **routes/**：HTTP 路由层，参数校验
- **services/**：业务编排（抓取流程、CLI 调用、数据聚合）
- **repositories/**：JSON 文件读写，提供 CRUD
- **cli/**：CLI 进程封装，统一 qwen/qoder/trae 调用接口

## 6. 数据模型

### 6.1 ER 图
```mermaid
erDiagram
    GAME ||--o{ TAG : has
    MEME ||--o{ EXAMPLE : has
    SKILL }o--|| CLI : belongs_to
    SCRAPE_TASK }o--|| GAME : targets
    SCRAPE_TASK }o--|| MEME : targets
```

### 6.2 数据初始化
- `server/data/games.json`：预置 40+ 款热门游戏（含国服与全球）
- `server/data/memes.json`：预置 60+ 条网络热梗（2023-2026）
- `server/data/skills.json`：预置 12+ 张技能卡片，关联到 qwen/qoder/trae
- `server/data/logs/scrape.log`：抓取日志（追加写入）

## 7. 目录结构

```
/workspace
├── server/                    # Node.js 后端
│   ├── index.ts
│   ├── routes/
│   │   ├── cli.ts
│   │   ├── games.ts
│   │   ├── memes.ts
│   │   ├── skills.ts
│   │   └── scrape.ts
│   ├── services/
│   │   ├── cliService.ts
│   │   ├── scrapeService.ts
│   │   └── dataService.ts
│   ├── data/
│   │   ├── games.json
│   │   ├── memes.json
│   │   └── skills.json
│   └── tsconfig.json
├── src/                       # React 前端
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TopBar.tsx
│   │   │   └── PageShell.tsx
│   │   ├── terminal/
│   │   │   ├── TerminalView.tsx
│   │   │   ├── CliTabs.tsx
│   │   │   ├── CommandInput.tsx
│   │   │   └── OutputPane.tsx
│   │   ├── cards/
│   │   │   ├── SkillCard.tsx
│   │   │   ├── GameCard.tsx
│   │   │   ├── MemeCard.tsx
│   │   │   └── StatCard.tsx
│   │   └── common/
│   │       ├── NeonButton.tsx
│   │       ├── GlowCard.tsx
│   │       └── ProgressBar.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Terminal.tsx
│   │   ├── Skills.tsx
│   │   ├── Games.tsx
│     │   ├── Memes.tsx
│   │   └── Scraper.tsx
│   ├── store/
│   │   └── useAppStore.ts
│   ├── api/
│   │   └── client.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── tsconfig.json
```
