# 二次元女仆咖啡厅 · 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层 (React + Vite + TS)"]
        UI["页面/组件层"]
        State["状态层 (Zustand)"]
        Engine["游戏引擎层"]
    end

    subgraph Data["数据层"]
        LocalStorage["localStorage 持久化"]
        StaticData["静态游戏数据 (TS)"]
    end

    subgraph External["外部资源"]
        Fonts["Google Fonts"]
        Emoji["Emoji 字符"]
    end

    UI --> State
    UI --> Engine
    State --> LocalStorage
    Engine --> StaticData
    UI --> Fonts
    UI --> Emoji
```

应用为纯前端单页应用，无后端服务。所有玩家数据通过 localStorage 本地持久化，游戏内容数据（女仆、菜品、剧情、关卡）以 TypeScript 模块静态导入。Live2D 效果通过 CSS 变形 + SVG 分层呼吸动画模拟实现，避免引入重量级 Live2D SDK。

## 2. 技术说明

- **前端框架**：React 18 + TypeScript 5
- **构建工具**：Vite 5（vite-init）
- **样式方案**：TailwindCSS 3 + CSS 变量主题系统
- **状态管理**：Zustand 4（轻量、无 boilerplate）
- **路由**：React Router 6（hash 路由，部署友好）
- **动画**：Framer Motion 10（页面切换/立绘/动效）
- **音效**：Web Audio API 原生封装（无外部音频文件，使用合成音）
- **图形**：自绘 SVG 立绘 + CSS 渐变 + Canvas（仅迷你游戏）
- **后端**：无（纯前端）
- **数据库**：localStorage（玩家存档）+ TS 静态数据（游戏内容）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 重定向到 `/home` |
| `/home` | 店长主页（咖啡馆主界面） |
| `/service` | 经营模拟（接客台） |
| `/dressing` | 女仆养成（更衣室） |
| `/lounge` | 对话剧情（休息室） |
| `/games` | 迷你游戏（活动室选择） |
| `/games/brew` | 泡咖啡节奏游戏 |
| `/games/dessert` | 做甜点连线游戏 |
| `/games/memory` | 记忆点单挑战 |
| `/games/latte` | 拉花绘画游戏 |
| `/shop` | 店铺升级（装饰商店） |

## 4. API 定义

无后端 API。前端通过 Zustand store 提供内部接口：

```typescript
// 玩家状态接口
interface PlayerState {
  gold: number;            // 金币
  sakuraCoins: number;     // 樱花币（高级货币）
  reputation: number;      // 好评度 0-100
  day: number;             // 游戏内天数
  timeSlot: 'morning' | 'noon' | 'evening';
  ownedMaids: string[];    // 已招募女仆 ID
  activeMaid: string | null;
  decorations: string[];   // 已购装饰
  unlockedRecipes: string[];
  // actions
  earnGold: (n: number) => void;
  spendGold: (n: number) => boolean;
  addReputation: (n: number) => void;
  advanceTime: () => void;
}

// 女仆养成接口
interface MaidState {
  maids: Record<string, MaidProfile>;
  setOutfit: (maidId: string, slot: 'dress' | 'hair' | 'accessory', itemId: string) => void;
  upgradeSkill: (maidId: string, skill: SkillKey) => boolean;
  addAffection: (maidId: string, n: number) => void;
}
```

## 5. 服务器架构

无后端服务，跳过。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Player ||--o{ MaidOwnership : owns
    MaidOwnership ||--|| Maid : is
    Maid ||--o{ Outfit : wears
    Maid ||--o{ Skill : has
    Maid ||--o{ StoryNode : unlocks
    Customer ||--o{ Order : places
    Order ||--|| Recipe : contains
    MiniGame ||--o{ ScoreRecord : records
```

### 6.2 数据定义语言（TypeScript 接口）

```typescript
// 女仆档案
interface Maid {
  id: string;
  name: string;           // 中文名
  nameJp: string;         // 假名
  tagline: string;        // 一句话人设
  personality: 'tsundere' | 'kuudere' | 'yandere' | 'deredere' | 'shy';
  baseStats: Stats;       // 基础五维
  growthRates: Stats;     // 成长率
  defaultOutfit: OutfitSet;
  storyTree: StoryNode[]; // 好感度剧情树
  portraitSvg: string;    // SVG 立绘路径标识
  voicePitch: number;     // 合成音频率
}

interface Stats {
  service: number;    // 服务
  cooking: number;    // 烹饪
  social: number;     // 沟通
  cute: number;       // 可爱
  charm: number;      // 魅力
}

interface MaidProfile extends Maid {
  level: number;
  exp: number;
  affection: number;     // 0-100
  unlockedStories: string[];
  currentOutfit: OutfitSet;
  skills: Record<SkillKey, number>; // 技能等级
}

// 顾客与订单
interface Customer {
  id: string;
  name: string;
  avatar: string;       // emoji
  patience: number;     // 耐心秒数
  preferredMaid?: string;
  order: Order;
  tipMultiplier: number;
}

interface Order {
  recipeId: string;
  modifiers: string[];  // 加糖/去冰等
  price: number;
}

interface Recipe {
  id: string;
  name: string;
  emoji: string;
  price: number;
  cookTime: number;     // 制作耗时秒
  unlockCost: number;
}

// 迷你游戏
interface MiniGame {
  id: 'brew' | 'dessert' | 'memory' | 'latte';
  name: string;
  description: string;
  duration: number;
  rewards: { gold: number; affectionItem?: string };
}

interface ScoreRecord {
  gameId: string;
  score: number;
  date: number;
}
```

### 6.3 初始数据

游戏内置 4 位初始女仆、12 道菜品、4 款迷你游戏、每位女仆 8 个好感度剧情节点。所有静态数据存放在 `src/data/` 下：

```
src/data/
  maids.ts        // 4 位女仆档案
  recipes.ts      // 12 道菜品
  stories.ts      // 32 个剧情节点
  customers.ts    // 顾客生成器
  outfits.ts      // 换装项目
  decorations.ts  // 店铺装饰
  minigames.ts    // 迷你游戏配置
```
