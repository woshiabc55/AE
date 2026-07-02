// 像素骑士 II：圣痕纪元 — 全局配置常量与调色板

// 逻辑分辨率（固定 16:9）
export const VIEW_W = 1280;
export const VIEW_H = 720;

// 世界地面 Y
export const GROUND_Y = 600;
export const WORLD_LEFT = -200;
export const WORLD_RIGHT = 3000;

// 物理
export const GRAVITY = 2600;
export const PIXEL = 3; // 程序化像素块尺寸

// 调色板（精灵 + 场景共用）
export const PAL = {
  outline: "#05070f",
  // 骑士
  armorDark: "#2b2540",
  armorMid: "#4b4366",
  armorLight: "#aab4d6",
  visorDark: "#15131f",
  visorGlow: "#5fd0ff",
  capeRed: "#b8323c",
  capeDark: "#6e1c24",
  plumeRed: "#e8404a",
  gold: "#e8c47a",
  blade: "#dce4f4",
  bladeShadow: "#6b7280",
  leather: "#6b4423",
  white: "#ffffff",
  // 骷髅
  bone: "#d8d4c4",
  boneShadow: "#9a9580",
  boneDark: "#5c5848",
  ghoulGlow: "#3ddc84",
  // 场景
  skyTop: "#05070f",
  skyMid: "#0a0e1c",
  skyHorizon: "#1e2b4a",
  moon: "#cfe0f0",
  moonGlow: "#8ab4c4",
  castleFar: "#131c33",
  castleMid: "#1a2540",
  pillar: "#222c46",
  pillarLight: "#2e3a58",
  ground: "#0a0e1c",
  groundTop: "#2a2d3e",
  fog: "#1a2038",
  torchFire: "#ff8a3c",
  torchCore: "#ffd23f",
  blood: "#c01828",
  spark: "#e8c47a",
  dust: "#6b6480",
} as const;

// 骑士基础数值（被词缀修饰前的 base）
export const PLAYER_BASE = {
  maxHp: 100,
  width: 42,
  height: 78,
  speed: 330,
  jumpVel: -820,
  airControl: 0.7,
  doubleJumpVel: -720,
  dashSpeed: 760,
  dashTime: 0.16,
  dashCooldown: 0.5,
  invincibleDash: 0.18,
  // 三段连斩
  attackDamage: [16, 20, 28] as const,
  attackDuration: [0.26, 0.28, 0.34] as const,
  attackHitStart: [0.06, 0.06, 0.08] as const,
  attackHitEnd: [0.18, 0.2, 0.26] as const,
  attackReach: 78,
  attackHeight: 76,
  comboWindow: 0.4,
  hurtInvincible: 0.7,
  knockbackResist: 0.4,
  // 基础战斗数值（词缀 base）
  baseCritRate: 0.05,
  baseCritDamage: 1.5,
  baseAttackSpeed: 1.0,
  baseArmor: 0,
  baseLifesteal: 0,
  baseKnockback: 360,
} as const;

// 专注值（技能资源）
export const FOCUS = {
  max: 100,
  regenPerSec: 8,
  perHit: 2,
  perKill: 8,
} as const;

// 稀有度配色
export const RARITY_COLOR: Record<string, string> = {
  common: "#9aa0b0",
  rare: "#5fd0ff",
  epic: "#b989ff",
  legendary: "#e8c47a",
};

export const RARITY_NAME: Record<string, string> = {
  common: "凡品",
  rare: "良品",
  epic: "珍品",
  legendary: "神品",
};

// 稀有度权重（祭坛/掉落用）
export const RARITY_WEIGHT: Record<string, number> = {
  common: 50,
  rare: 30,
  epic: 15,
  legendary: 5,
};

// 武器类型属性表：剑（均衡）/ 斧（重击）/ 矛（长柄）/ 杖（法器）
import type { WeaponType, WeaponTypeProps } from "./types";
export const WEAPON_TYPE: Record<WeaponType, WeaponTypeProps> = {
  sword: {
    damageMult: 1.0, speedMult: 1.0, reachMult: 1.0, knockbackMult: 1.0,
    critBonus: 0.03, hits: 3, cleave: true,
    label: "长剑", desc: "三段连斩，攻守均衡，可横扫跃敌。",
  },
  axe: {
    damageMult: 1.45, speedMult: 0.8, reachMult: 0.9, knockbackMult: 1.8,
    critBonus: 0.02, hits: 2, cleave: true,
    label: "巨斧", desc: "重劈破甲，击退惊人，攻速较慢。",
  },
  spear: {
    damageMult: 0.85, speedMult: 1.2, reachMult: 1.6, knockbackMult: 0.7,
    critBonus: 0.05, hits: 3, cleave: false,
    label: "长矛", desc: "突刺如风，攻速极快，攻击距离最远。",
  },
  staff: {
    damageMult: 0.7, speedMult: 0.95, reachMult: 1.1, knockbackMult: 0.5,
    critBonus: 0.0, hits: 1, cleave: true,
    label: "法杖", desc: "单段轻击，但专注回复+50%，技能伤害+20%。",
  },
};

export const COMBO_TIMEOUT = 1.6;
export const SCORE_PER_HIT = 10;

// 默认装备槽技能键映射（8 技能）
export const SKILL_KEYS = ["KeyQ", "KeyE", "KeyR", "KeyF", "KeyV", "KeyC", "KeyX", "KeyZ"] as const;
