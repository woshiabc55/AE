// 核心类型定义

export type LanguageCode = 'en' | 'ja' | 'ko';
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type LessonType = 'vocabulary' | 'grammar' | 'speaking' | 'listening';
export type LessonStatus = 'not_started' | 'in_progress' | 'completed';
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  avatar: string; // 颜色种子
  createdAt: number;
  targetLanguages: LanguageCode[];
  placement: Partial<Record<LanguageCode, CEFRLevel>>;
}

export interface LearnItem {
  id: string;
  prompt: string;
  answer: string;
  options?: string[];
  translation: string;
  audio?: string; // 发音文本（TTS）
  explanation?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  order: number;
  title: string;
  type: LessonType;
  description: string;
  items: LearnItem[];
}

export interface Course {
  id: string;
  language: LanguageCode;
  level: CEFRLevel;
  title: string;
  subtitle: string;
  description: string;
  cover: string; // 渐变色定义
  estimatedHours: number;
  audience: string;
  goal: string;
  lessons: Lesson[];
}

export interface ProgressRecord {
  id: string;
  userId: string;
  lessonId: string;
  courseId: string;
  language: LanguageCode;
  status: LessonStatus;
  accuracy: number;
  xpEarned: number;
  spentMinutes: number;
  lastStudiedAt: number;
}

export interface StudyDay {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  xp: number;
  lessonsCompleted: number;
}

export interface Comment {
  id: string;
  userId: string;
  authorName: string;
  content: string;
  createdAt: number;
}

export interface Post {
  id: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  language: LanguageCode | 'general';
  content: string;
  topic: string;
  likes: number;
  likedByMe: boolean;
  comments: Comment[];
  createdAt: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  tier: AchievementTier;
  goal: number;
  metric: 'lessonsCompleted' | 'streakDays' | 'xpTotal' | 'languagesStudied' | 'minutesTotal';
}

export interface UnlockedAchievement {
  id: string;
  userId: string;
  achievementId: string;
  unlockedAt: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  isCurrentUser?: boolean;
}

export interface LanguageMeta {
  code: LanguageCode;
  name: string; // 中文名
  nativeName: string; // 原文
  tagline: string;
  blurb: string;
  characters: string[]; // 装饰字符
  accent: 'cambridge' | 'cinnabar' | 'indigo';
  ttsLang: string;
}
