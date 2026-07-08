## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层 (React + Vite)"
        "Router[路由层 React Router]" --> "Pages[页面组件]"
        "Pages" --> "Components[通用组件]"
        "Pages" --> "Store[Zustand 状态管理]"
    end
    subgraph "业务逻辑层"
        "Store" --> "Auth[认证模块]"
        "Store" --> "Progress[进度模块]"
        "Store" --> "Learning[学习模块]"
        "Store" --> "Community[社区模块]"
        "Store" --> "Achievement[成就模块]"
    end
    subgraph "数据层"
        "Auth" --> "LS1[(localStorage 用户态)]"
        "Progress" --> "DB[(IndexedDB 学习数据)]"
        "Learning" --> "DB"
        "Community" --> "DB"
        "Achievement" --> "DB"
    end
    subgraph "外部能力"
        "Learning" --> "TTS[Web Speech API 发音]"
        "Learning" --> "SR[MediaRecorder 录音]"
    end
```

## 2. 技术说明
- **前端框架**：React@18 + TypeScript + Vite@5
- **样式方案**：TailwindCSS@3 + CSS Variables（主题色 / 语言主题色管理）
- **状态管理**：Zustand（认证、进度、学习、社区、成就多 store 切分）
- **路由**：react-router-dom@7（嵌套路由 + 守卫）
- **数据持久化**：IndexedDB（通过 `idb` 封装课程进度、社区帖子、成就）+ localStorage（用户登录态、偏好）
- **多媒体能力**：Web Speech API（`SpeechSynthesis` 发音 / `SpeechRecognition` 口语评分模拟）、MediaRecorder API（录音波形）
- **图标**：lucide-react
- **初始化工具**：复用现有 Vite React TS 模板，重写业务代码
- **后端**：无（纯前端应用，模拟数据 + 浏览器持久化，注册登录为本地模拟）

## 3. 路由定义

| 路由 | 用途 | 守卫 |
|------|------|------|
| `/` | 首页落地页 | 公开 |
| `/login` | 登录 / 注册页 | 公开（已登录跳转 `/dashboard`） |
| `/dashboard` | 学习仪表盘 | 需登录 |
| `/courses` | 课程中心（分级课程体系） | 需登录 |
| `/courses/:courseId` | 课程详情（章节列表） | 需登录 |
| `/learn/:courseId/:lessonId` | 互动学习工作台 | 需登录 |
| `/community` | 社区广场 | 需登录 |
| `/profile` | 成就与个人中心 | 需登录 |
| `*` | 404 重定向至 `/` | 公开 |

## 4. API 定义

无后端 API。所有数据通过浏览器本地存取，封装为以下仓储模块：

```typescript
// 用户与认证（localStorage）
interface UserAccount {
  id: string;
  username: string;
  email: string;
  passwordHash: string;       // 简单 hash，仅模拟
  avatar: string;             // 颜色种子
  createdAt: number;
  targetLanguages: LanguageCode[];   // 注册时定级选择
  placement: Record<LanguageCode, CEFRLevel>;  // 自评等级
}

// 课程定义（内置静态数据）
interface Course {
  id: string;
  language: LanguageCode;
  level: CEFRLevel;            // A1-C2
  title: string;
  subtitle: string;
  description: string;
  cover: string;               // 渐变色定义
  estimatedHours: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  courseId: string;
  order: number;
  title: string;
  type: LessonType;            // vocabulary | grammar | speaking | listening
  items: LearnItem[];          // 题目项
}

interface LearnItem {
  id: string;
  prompt: string;              // 题干
  answer: string;              // 正确答案
  options?: string[];          // 选择题选项
  translation: string;         // 中文释义
  audio?: string;              // 发音文本（TTS）
  explanation?: string;        // 解析
}

// 学习进度（IndexedDB）
interface ProgressRecord {
  id: string;                  // `${userId}-${lessonId}`
  userId: string;
  lessonId: string;
  courseId: string;
  language: LanguageCode;
  status: 'not_started' | 'in_progress' | 'completed';
  accuracy: number;            // 0-100
  xpEarned: number;
  spentMinutes: number;
  lastStudiedAt: number;
}

// 每日打卡（IndexedDB）
interface StudyDay {
  id: string;                  // `${userId}-${YYYY-MM-DD}`
  userId: string;
  date: string;                // YYYY-MM-DD
  minutes: number;
  xp: number;
  lessonsCompleted: number;
}

// 社区帖子（IndexedDB）
interface Post {
  id: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  language: LanguageCode | 'general';
  content: string;
  topic: string;               // 话题标签
  likes: number;
  likedByMe: boolean;
  comments: Comment[];
  createdAt: number;
}

interface Comment {
  id: string;
  userId: string;
  authorName: string;
  content: string;
  createdAt: number;
}

// 成就（内置定义 + 解锁状态存 IndexedDB）
interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;                // lucide icon name
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  condition: AchievementCondition;
}

interface UnlockedAchievement {
  id: string;                  // `${userId}-${achievementId}`
  userId: string;
  achievementId: string;
  unlockedAt: number;
}

type LanguageCode = 'en' | 'ja' | 'ko';
type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
type LessonType = 'vocabulary' | 'grammar' | 'speaking' | 'listening';
```

## 5. 服务器架构图

无后端服务，跳过。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    UserAccount ||--o{ ProgressRecord : owns
    UserAccount ||--o{ StudyDay : has
    UserAccount ||--o{ Post : authors
    UserAccount ||--o{ UnlockedAchievement : earns
    Course ||--o{ Lesson : contains
    Lesson ||--o{ LearnItem : contains
    ProgressRecord }o--|| Lesson : tracks
    Post ||--o{ Comment : has

    UserAccount {
        string id PK
        string username
        string email
        string passwordHash
        string avatar
        number createdAt
    }
    Course {
        string id PK
        LanguageCode language
        CEFRLevel level
        string title
    }
    Lesson {
        string id PK
        string courseId FK
        number order
        LessonType type
        string title
    }
    ProgressRecord {
        string id PK
        string userId FK
        string lessonId FK
        string status
        number accuracy
        number xpEarned
    }
    StudyDay {
        string id PK
        string userId FK
        string date
        number minutes
        number xp
    }
    Post {
        string id PK
        string userId FK
        string content
        number likes
        number createdAt
    }
    Achievement {
        string id PK
        string name
        string tier
    }
    UnlockedAchievement {
        string id PK
        string userId FK
        string achievementId FK
        number unlockedAt
    }
```

### 6.2 数据定义语言（IndexedDB Schema）

```javascript
// IndexedDB 数据库结构
db = {
  name: "LinguaVerseDB",
  version: 1,
  stores: {
    progress: {
      keyPath: "id",
      indexes: [
        { name: "by_user", keyPath: "userId" },
        { name: "by_lesson", keyPath: "lessonId" },
        { name: "by_language", keyPath: "language" }
      ]
    },
    studyDays: {
      keyPath: "id",
      indexes: [
        { name: "by_user", keyPath: "userId" },
        { name: "by_user_date", keyPath: ["userId", "date"] }
      ]
    },
    posts: {
      keyPath: "id",
      indexes: [
        { name: "by_created", keyPath: "createdAt" },
        { name: "by_language", keyPath: "language" }
      ]
    },
    achievements: {
      keyPath: "id",
      indexes: [
        { name: "by_user", keyPath: "userId" }
      ]
    }
  }
}
```

## 7. 项目目录结构

```
linguaverse/
├── src/
│   ├── components/                 # UI 组件层
│   │   ├── layout/                 # 布局组件
│   │   │   ├── AppLayout.tsx           # 已登录布局（顶栏+侧栏+内容）
│   │   │   ├── TopBar.tsx              # 顶部导航
│   │   │   └── SideNav.tsx             # 侧边导航
│   │   ├── home/                   # 首页组件
│   │   │   ├── Hero.tsx
│   │   │   ├── LanguageShowcase.tsx
│   │   │   ├── FeatureGrid.tsx
│   │   │   ├── StatsBand.tsx
│   │   │   └── CoursePreview.tsx
│   │   ├── dashboard/              # 仪表盘组件
│   │   │   ├── TodayPlan.tsx
│   │   │   ├── Heatmap.tsx
│   │   │   ├── ProgressRings.tsx
│   │   │   └── RecommendedPath.tsx
│   │   ├── courses/                # 课程组件
│   │   │   ├── CourseCard.tsx
│   │   │   ├── LevelRail.tsx
│   │   │   └── LessonAccordion.tsx
│   │   ├── learn/                  # 学习工作台组件
│   │   │   ├── LearnShell.tsx          # 工作台外壳
│   │   │   ├── VocabularyModule.tsx
│   │   │   ├── GrammarModule.tsx
│   │   │   ├── SpeakingModule.tsx
│   │   │   └── ListeningModule.tsx
│   │   ├── community/              # 社区组件
│   │   │   ├── PostCard.tsx
│   │   │   ├── PostComposer.tsx
│   │   │   └── TopicFilter.tsx
│   │   ├── profile/                # 个人中心组件
│   │   │   ├── BadgeWall.tsx
│   │   │   ├── StatsChart.tsx
│   │   │   └── Leaderboard.tsx
│   │   └── common/                 # 通用组件
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Modal.tsx
│   │       ├── ProgressBar.tsx
│   │       └── Avatar.tsx
│   ├── pages/                      # 页面层
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Courses.tsx
│   │   ├── CourseDetail.tsx
│   │   ├── Learn.tsx
│   │   ├── Community.tsx
│   │   └── Profile.tsx
│   ├── store/                      # 状态管理
│   │   ├── useAuthStore.ts
│   │   ├── useProgressStore.ts
│   │   ├── useLearnStore.ts
│   │   ├── useCommunityStore.ts
│   │   └── useAchievementStore.ts
│   ├── data/                       # 内置静态数据
│   │   ├── courses.ts                  # 课程体系数据
│   │   ├── achievements.ts             # 成就定义
│   │   ├── seedPosts.ts                # 社区种子帖子
│   │   └── leaderboard.ts              # 排行榜种子
│   ├── db/                         # IndexedDB 持久化
│   │   ├── database.ts
│   │   ├── progressRepo.ts
│   │   ├── studyDayRepo.ts
│   │   ├── postRepo.ts
│   │   └── achievementRepo.ts
│   ├── lib/                        # 工具
│   │   ├── speech.ts                   # TTS / 录音封装
│   │   ├── utils.ts                    # cn 等通用工具
│   │   ├── date.ts                     # 日期处理
│   │   └── hash.ts                     # 简单密码 hash
│   ├── types/                      # TypeScript 类型
│   │   └── index.ts
│   ├── App.tsx                     # 路由 + 守卫
│   ├── main.tsx
│   └── index.css                   # Tailwind + 主题变量 + 字体
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```
