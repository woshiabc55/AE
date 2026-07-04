// 五维属性
export interface Stats {
  service: number;  // 服务
  cooking: number;  // 烹饪
  social: number;   // 沟通
  cute: number;     // 可爱
  charm: number;    // 魅力
}

export type StatKey = keyof Stats;

export type Personality = 'tsundere' | 'kuudere' | 'deredere' | 'shy';

// 换装部件
export type OutfitSlot = 'dress' | 'hair' | 'accessory';

export interface OutfitSet {
  dress: string;
  hair: string;
  accessory: string;
}

export interface OutfitItem {
  id: string;
  slot: OutfitSlot;
  name: string;
  rarity: 'common' | 'rare' | 'epic';
  color: string;     // 主题色
  accent: string;    // 装饰色
  desc: string;
  cost: number;
}

// 剧情节点
export interface StoryChoice {
  text: string;
  affection: number;  // 选择此项的好感度变化
  next?: string;      // 下一节点 id
  reply?: string;     // 女仆回应
  ending?: boolean;   // 是否为结局节点
}

export interface StoryNode {
  id: string;
  maidId: string;
  affectionReq: number;   // 解锁所需好感度
  title: string;
  background: 'day' | 'sunset' | 'night' | 'festival';
  speaker: string;
  text: string;
  expression: 'smile' | 'shy' | 'happy' | 'think' | 'surprise' | 'sad';
  choices: StoryChoice[];
  ending?: boolean;
}

// 女仆档案
export interface Maid {
  id: string;
  name: string;
  nameJp: string;
  tagline: string;
  personality: Personality;
  baseStats: Stats;
  growth: Stats;
  defaultOutfit: OutfitSet;
  voicePitch: number;
  hairColor: string;
  eyeColor: string;
  themeColor: string;
  storyIds: string[];
}

// 女仆档案（玩家持有）
export interface MaidProfile extends Maid {
  level: number;
  exp: number;
  affection: number;
  unlockedStories: string[];
  currentOutfit: OutfitSet;
  skills: Record<StatKey, number>;
}

// 菜品
export interface Recipe {
  id: string;
  name: string;
  emoji: string;
  category: 'coffee' | 'tea' | 'dessert' | 'meal';
  price: number;
  cookTime: number;     // 制作耗时(秒)
  unlockCost: number;
  desc: string;
}

// 顾客
export interface Customer {
  id: string;
  name: string;
  avatar: string;
  patience: number;
  preferredMaid?: string;
  orderRecipeId: string;
  modifiers: string[];
  tipMultiplier: number;
}

// 店铺装饰
export interface Decoration {
  id: string;
  name: string;
  emoji: string;
  category: 'table' | 'wall' | 'floor' | 'accent';
  ambience: number;     // 氛围值
  cost: number;
  desc: string;
}

// 迷你游戏
export type MiniGameId = 'brew' | 'dessert' | 'memory' | 'latte';

export interface MiniGame {
  id: MiniGameId;
  name: string;
  emoji: string;
  desc: string;
  duration: number;
  baseReward: number;
  bestKey: string;      // localStorage 最佳成绩 key
}
