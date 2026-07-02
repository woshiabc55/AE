// 皮肤与特效系统定义
//
// 设计目标：
// - 皮肤（Skin）：改变武器 viewmodel 的色调调色板（替换 METAL/弹匣色等）
// - 特效（Effect）：改变开火视觉（枪口火光颜色、击中粒子色）
// - 全部为纯外观，不影响武器属性，保持游戏平衡
// - 可序列化 ID（联机同步用）

import type { WeaponType } from "./operators";

// —— 皮肤：调色板替换方案 ——
// weaponTint: 整体金属色调替换（覆盖 METAL/METAL_H/METAL_L/METAL_D）
// accentColor: 武器上的装饰色（弹匣条/准星等）替换
export interface SkinDef {
  id: string;
  name: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  weaponType: WeaponType | "all"; // 适配的武器类型，all=全武器通用
  price: number;
  // 调色板替换（hex 字符串）
  palette: {
    metalDark?: string; // 替换 METAL_D
    metal?: string; // 替换 METAL
    metalHigh?: string; // 替换 METAL_H
    metalLight?: string; // 替换 METAL_L
    accent?: string; // 替换武器装饰色（弹匣条/准星）
  };
  desc: string;
}

// —— 特效：开火视觉 ——
export interface EffectDef {
  id: string;
  name: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  price: number;
  // 枪口火光颜色（rgba 内核/中圈/外圈）
  muzzle: {
    core: string; // 火光中心色
    mid: string; // 中圈色
    glow: string; // 外圈色
  };
  // 击中粒子色（命中/爆头飞溅）
  spark: string;
  desc: string;
}

// 稀有度配色（用于 UI 边框/文字）
export const RARITY_COLOR: Record<SkinDef["rarity"], { text: string; border: string; label: string; glow: string }> = {
  common: { text: "text-tac-400", border: "border-tac-600", label: "普通", glow: "rgba(79,214,194,0.35)" },
  rare: { text: "text-alpha-400", border: "border-alpha-500", label: "稀有", glow: "rgba(58,140,255,0.45)" },
  epic: { text: "text-warn-500", border: "border-warn-500", label: "史诗", glow: "rgba(255,138,61,0.5)" },
  legendary: { text: "text-gold", border: "border-gold-500", label: "传说", glow: "rgba(255,216,107,0.55)" },
};

// 默认皮肤 ID（无皮肤，使用武器原色）
export const DEFAULT_SKIN = "skin_default";

// —— 皮肤库 ——
export const SKINS: Record<string, SkinDef> = {
  skin_default: {
    id: "skin_default",
    name: "原厂涂装",
    rarity: "common",
    weaponType: "all",
    price: 0,
    palette: {}, // 空调色板=使用原色
    desc: "武器出厂默认涂装，无任何修改。",
  },
  // —— 通用皮肤（适用所有武器）——
  skin_arctic: {
    id: "skin_arctic",
    name: "极地白",
    rarity: "rare",
    weaponType: "all",
    price: 1200,
    palette: {
      metalDark: "#2a3038",
      metal: "#4a5260",
      metalHigh: "#7a8290",
      metalLight: "#5a6270",
      accent: "#bfd6e8",
    },
    desc: "雪地作战白色涂装，金属件偏冷灰白。",
  },
  skin_desert: {
    id: "skin_desert",
    name: "沙漠黄",
    rarity: "rare",
    weaponType: "all",
    price: 1200,
    palette: {
      metalDark: "#3a2e18",
      metal: "#6a5838",
      metalHigh: "#9a8858",
      metalLight: "#7a6848",
      accent: "#ffd86b",
    },
    desc: "沙地战场黄褐涂装，适合干旱环境。",
  },
  skin_stealth: {
    id: "skin_stealth",
    name: "暗影黑",
    rarity: "rare",
    weaponType: "all",
    price: 1500,
    palette: {
      metalDark: "#050608",
      metal: "#0e1014",
      metalHigh: "#1e2028",
      metalLight: "#14161c",
      accent: "#4fd6c2",
    },
    desc: "全黑特种作战涂装，仅留青色准星点缀。",
  },
  // —— 突击步枪专属 ——
  skin_crimson: {
    id: "skin_crimson",
    name: "血色猩红",
    rarity: "epic",
    weaponType: "ar",
    price: 2400,
    palette: {
      metalDark: "#2a0a10",
      metal: "#5a1a24",
      metalHigh: "#8a2a34",
      metalLight: "#6a2028",
      accent: "#ff3b5c",
    },
    desc: "猩红金属涂装，突击步枪专属，杀气外露。",
  },
  // —— 狙击枪专属 ——
  skin_emerald: {
    id: "skin_emerald",
    name: "翡翠绿",
    rarity: "epic",
    weaponType: "sniper",
    price: 2400,
    palette: {
      metalDark: "#0a1a14",
      metal: "#1a3a2a",
      metalHigh: "#2a5a44",
      metalLight: "#224a36",
      accent: "#4fd6c2",
    },
    desc: "翡翠绿狙击涂装，丛林潜伏者首选。",
  },
  // —— 传说皮肤 ——
  skin_gold: {
    id: "skin_gold",
    name: "黄金尊享",
    rarity: "legendary",
    weaponType: "all",
    price: 5000,
    palette: {
      metalDark: "#3a2a08",
      metal: "#8a6a18",
      metalHigh: "#ffd86b",
      metalLight: "#aa8a28",
      accent: "#fff3c4",
    },
    desc: "纯金镀层传说涂装，尊贵身份象征。",
  },
  skin_plasma: {
    id: "skin_plasma",
    name: "等离子紫",
    rarity: "legendary",
    weaponType: "all",
    price: 5500,
    palette: {
      metalDark: "#1a0a2a",
      metal: "#3a1858",
      metalHigh: "#7a38a8",
      metalLight: "#4a2088",
      accent: "#c87aff",
    },
    desc: "未来科技等离子涂装，紫色能量纹路。",
  },
};

// —— 特效库 ——
export const DEFAULT_EFFECT = "fx_default";

export const EFFECTS: Record<string, EffectDef> = {
  fx_default: {
    id: "fx_default",
    name: "标准火光",
    rarity: "common",
    price: 0,
    muzzle: { core: "rgba(255,243,196,0.9)", mid: "rgba(255,216,107,0.5)", glow: "rgba(255,216,107,0)" },
    spark: "#ffd86b",
    desc: "默认金黄枪口火光。",
  },
  fx_crimson: {
    id: "fx_crimson",
    name: "猩红火舌",
    rarity: "rare",
    price: 1000,
    muzzle: { core: "rgba(255,196,196,0.95)", mid: "rgba(255,59,92,0.55)", glow: "rgba(255,59,92,0)" },
    spark: "#ff3b5c",
    desc: "血红色枪口火光，凶狠凌厉。",
  },
  fx_emerald: {
    id: "fx_emerald",
    name: "翡翠焰",
    rarity: "rare",
    price: 1000,
    muzzle: { core: "rgba(191,247,238,0.95)", mid: "rgba(79,214,194,0.55)", glow: "rgba(79,214,194,0)" },
    spark: "#4fd6c2",
    desc: "翡翠青绿火光，冷冽精准。",
  },
  fx_electric: {
    id: "fx_electric",
    name: "电弧蓝",
    rarity: "epic",
    price: 2000,
    muzzle: { core: "rgba(191,210,255,0.95)", mid: "rgba(58,140,255,0.6)", glow: "rgba(58,140,255,0)" },
    spark: "#3a8cff",
    desc: "电弧蓝枪口火光，能量武器质感。",
  },
  fx_plasma: {
    id: "fx_plasma",
    name: "等离子",
    rarity: "legendary",
    price: 4500,
    muzzle: { core: "rgba(232,191,255,0.95)", mid: "rgba(200,122,255,0.6)", glow: "rgba(200,122,255,0)" },
    spark: "#c87aff",
    desc: "紫色等离子火光，传说级能量特效。",
  },
  fx_inferno: {
    id: "fx_inferno",
    name: "地狱火",
    rarity: "legendary",
    price: 4800,
    muzzle: { core: "rgba(255,232,191,0.95)", mid: "rgba(255,138,61,0.65)", glow: "rgba(255,59,92,0)" },
    spark: "#ff8a3d",
    desc: "橙红双色地狱火光，传说级炽焰特效。",
  },
};

export const SKIN_LIST = Object.values(SKINS);
export const EFFECT_LIST = Object.values(EFFECTS);

// 判断皮肤是否适用于某武器类型
export function skinAppliesTo(skin: SkinDef, weaponType: WeaponType): boolean {
  return skin.weaponType === "all" || skin.weaponType === weaponType;
}

// 获取某武器类型可用的皮肤列表（含默认）
export function skinsForWeapon(weaponType: WeaponType): SkinDef[] {
  return SKIN_LIST.filter((s) => skinAppliesTo(s, weaponType));
}
