// 皮肤/特效定义：第二代商城系统
export interface EffectDef {
  id: string;
  name: string;
  price: number;
  palette: {
    metalDark: string;
    metal: string;
    metalHigh: string;
    metalLight: string;
    accent: string;
  };
  muzzle: {
    core: string;
    mid: string;
    glow: string;
  };
  spark: string;
  tracer: string;
  desc: string;
}

export const EFFECTS: Record<string, EffectDef> = {
  default: {
    id: "default",
    name: "默认",
    price: 0,
    palette: { metalDark: "#0c0f12", metal: "#1c2228", metalHigh: "#36404a", metalLight: "#262e36", accent: "#a64fff" },
    muzzle: { core: "rgba(255,243,196,0.9)", mid: "rgba(255,216,107,0.5)", glow: "rgba(255,216,107,0)" },
    spark: "#ffe48a",
    tracer: "#ffe48a",
    desc: "标准战术配色。",
  },
  heretic: {
    id: "heretic",
    name: "异端紫",
    price: 2500,
    palette: { metalDark: "#1a0a2a", metal: "#2a1a4a", metalHigh: "#6a3aaa", metalLight: "#4a2a7a", accent: "#a64fff" },
    muzzle: { core: "rgba(201,138,255,0.9)", mid: "rgba(166,79,255,0.5)", glow: "rgba(166,79,255,0)" },
    spark: "#c98aff",
    tracer: "#c98aff",
    desc: "异端军紫色能量涂装。",
  },
  void: {
    id: "void",
    name: "虚空红",
    price: 4000,
    palette: { metalDark: "#2a0a14", metal: "#4a1a24", metalHigh: "#aa3a44", metalLight: "#7a2a34", accent: "#ff3b5c" },
    muzzle: { core: "rgba(255,106,130,0.9)", mid: "rgba(255,59,92,0.5)", glow: "rgba(255,59,92,0)" },
    spark: "#ff6a82",
    tracer: "#ff6a82",
    desc: "虚空能量血色涂装。",
  },
  quest: {
    id: "quest",
    name: "任务翠",
    price: 3500,
    palette: { metalDark: "#0a2a1a", metal: "#1a4a2a", metalHigh: "#3aaa6a", metalLight: "#2a7a4a", accent: "#3dffc2" },
    muzzle: { core: "rgba(127,255,212,0.9)", mid: "rgba(61,255,194,0.5)", glow: "rgba(61,255,194,0)" },
    spark: "#7fffd4",
    tracer: "#7fffd4",
    desc: "任务系统翠色涂装。",
  },
};

export const DEFAULT_EFFECT = "default";
export const EFFECT_LIST = Object.values(EFFECTS);
