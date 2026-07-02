// 武器配件系统：枪匠深度定制
//
// 设计：每个配件修改武器若干属性，组合后形成 build。
// 配件按槽位(type)分类，每把武器支持的槽位由 weaponType 决定。
// 所有 ID 均为字符串，可序列化同步联机。

export type AttachmentType = "scope" | "magazine" | "grip" | "barrel" | "stock";

// 配件稀有度（影响价格与外观强度）
export type AttachmentRarity = "common" | "rare" | "epic" | "legendary";

export const RARITY_COLOR: Record<AttachmentRarity, string> = {
  common: "#9aa89a",
  rare: "#3a8cff",
  epic: "#a866ff",
  legendary: "#ffd86b",
};

export const RARITY_LABEL: Record<AttachmentRarity, string> = {
  common: "普通",
  rare: "稀有",
  epic: "史诗",
  legendary: "传说",
};

// 配件对武器属性的修改（叠加到基础 WeaponDef）
// 数值含义：正负直接加减到对应字段；倍率字段标注 *Mult
export interface AttachmentMods {
  damage?: number; // 绝对值加成
  magSize?: number; // 弹匣加成(绝对值)
  reserveAmmo?: number; // 备弹加成
  fireDelay?: number; // 射击间隔变化(负=更快)
  baseSpread?: number; // 散布变化(负=更准)
  bloom?: number; // bloom 累积变化
  bloomMax?: number;
  recoil?: number; // 后坐力变化
  adsFov?: number; // 瞄准 FOV 变化(负=更高倍率)
  adsSpreadMult?: number; // 瞄准散布倍率(负=更准)
  moveSpreadMult?: number; // 移动散布倍率
  range?: number; // 射程
  reloadTime?: number; // 装弹时间(负=更快)
}

// 套装加成：装备 N 件同稀有度配件触发
export interface SetBonus {
  rarity: AttachmentRarity;
  minPieces: number; // 最少件数
  label: string;
  mods: AttachmentMods;
}

// 套装定义：2 件 / 3 件 / 4 件 / 5 件
export const SET_BONUSES: SetBonus[] = [
  { rarity: "rare", minPieces: 2, label: "稀有·协同 II", mods: { baseSpread: -0.002, recoil: -0.0008 } },
  { rarity: "rare", minPieces: 4, label: "稀有·协同 IV", mods: { baseSpread: -0.004, recoil: -0.0015, adsSpreadMult: -0.05 } },
  { rarity: "epic", minPieces: 3, label: "史诗·精锐 III", mods: { damage: 3, range: 6, bloom: -0.0006 } },
  { rarity: "epic", minPieces: 5, label: "史诗·精锐 V", mods: { damage: 6, range: 10, bloom: -0.0010, reloadTime: -0.2 } },
  { rarity: "legendary", minPieces: 3, label: "传说·王牌 III", mods: { damage: 8, baseSpread: -0.005, recoil: -0.002, adsSpreadMult: -0.08 } },
  { rarity: "legendary", minPieces: 5, label: "传说·王牌 V", mods: { damage: 12, baseSpread: -0.008, recoil: -0.003, adsSpreadMult: -0.12, reloadTime: -0.3, moveSpreadMult: -0.2 } },
];

export interface AttachmentDef {
  id: string;
  name: string;
  type: AttachmentType;
  tier: 1 | 2 | 3;
  rarity: AttachmentRarity;
  price: number; // 解锁价格
  desc: string;
  mods: AttachmentMods;
}

// 配件库
export const ATTACHMENTS: Record<string, AttachmentDef> = {
  // —— 瞄准镜 SCOPE ——
  scope_iron: {
    id: "scope_iron", name: "铁瞄具", type: "scope", tier: 1, rarity: "common", price: 0,
    desc: "原厂铁质瞄具，无加成但视野最大。",
    mods: {},
  },
  scope_red: {
    id: "scope_red", name: "红点瞄准镜", type: "scope", tier: 1, rarity: "common", price: 400,
    desc: "近距快速瞄准，略微降低散布。",
    mods: { baseSpread: -0.002, adsSpreadMult: -0.05, adsFov: 5 },
  },
  scope_holo: {
    id: "scope_holo", name: "全息瞄具", type: "scope", tier: 2, rarity: "rare", price: 900,
    desc: "中距全息投影，瞄准更稳。",
    mods: { baseSpread: -0.004, adsSpreadMult: -0.10, adsFov: -5 },
  },
  scope_reflex: {
    id: "scope_reflex", name: "反射瞄具", type: "scope", tier: 2, rarity: "rare", price: 850,
    desc: "快速开镜，移动散布轻微降低。",
    mods: { baseSpread: -0.003, adsSpreadMult: -0.06, adsFov: 3, moveSpreadMult: -0.1 },
  },
  scope_acog: {
    id: "scope_acog", name: "ACOG 4x", type: "scope", tier: 3, rarity: "epic", price: 1800,
    desc: "4 倍放大，远距精准但近战视野窄。",
    mods: { baseSpread: -0.006, adsSpreadMult: -0.15, adsFov: -18, moveSpreadMult: 0.3 },
  },
  scope_night: {
    id: "scope_night", name: "夜视瞄具", type: "scope", tier: 3, rarity: "epic", price: 2000,
    desc: "夜战增强视野，散布与瞄准散布下降。",
    mods: { baseSpread: -0.005, adsSpreadMult: -0.12, adsFov: -8 },
  },
  scope_sniper: {
    id: "scope_sniper", name: "高倍狙击镜", type: "scope", tier: 3, rarity: "legendary", price: 2200,
    desc: "8 倍远距狙杀，移动惩罚极大。",
    mods: { baseSpread: -0.005, adsSpreadMult: -0.20, adsFov: -30, moveSpreadMult: 1.0 },
  },
  scope_thermal: {
    id: "scope_thermal", name: "热成像瞄准镜", type: "scope", tier: 3, rarity: "legendary", price: 2600,
    desc: "热成像穿透雾气，全方位强化瞄准。",
    mods: { baseSpread: -0.007, adsSpreadMult: -0.18, adsFov: -22, moveSpreadMult: 0.2 },
  },

  // —— 弹匣 MAGAZINE ——
  mag_ext: {
    id: "mag_ext", name: "扩容弹匣", type: "magazine", tier: 1, rarity: "common", price: 500,
    desc: "弹匣容量 +30%。",
    mods: { magSize: 0.3 },
  },
  mag_poly: {
    id: "mag_poly", name: "聚合物弹匣", type: "magazine", tier: 1, rarity: "common", price: 550,
    desc: "轻量化，移动散布减小，弹匣略扩。",
    mods: { magSize: 0.15, moveSpreadMult: -0.15 },
  },
  mag_drum: {
    id: "mag_drum", name: "弹鼓", type: "magazine", tier: 2, rarity: "rare", price: 1100,
    desc: "弹匣 +60%，但移动散布略增。",
    mods: { magSize: 0.6, moveSpreadMult: 0.15 },
  },
  mag_quick: {
    id: "mag_quick", name: "快速弹匣", type: "magazine", tier: 2, rarity: "rare", price: 1000,
    desc: "装弹速度 +35%。",
    mods: { reloadTime: -0.35 },
  },
  mag_ap: {
    id: "mag_ap", name: "穿甲弹匣", type: "magazine", tier: 3, rarity: "epic", price: 1700,
    desc: "伤害 +5，射程 +8。",
    mods: { damage: 5, range: 8 },
  },
  mag_inc: {
    id: "mag_inc", name: "燃烧弹匣", type: "magazine", tier: 3, rarity: "legendary", price: 2100,
    desc: "高伤燃烧弹，伤害 +8，但射程略减。",
    mods: { damage: 8, range: -4, fireDelay: 0.005 },
  },

  // —— 握把 GRIP ——
  grip_stub: {
    id: "grip_stub", name: "短握把", type: "grip", tier: 1, rarity: "common", price: 350,
    desc: "轻便，移动散布略减。",
    mods: { moveSpreadMult: -0.15 },
  },
  grip_vert: {
    id: "grip_vert", name: "垂直握把", type: "grip", tier: 1, rarity: "common", price: 450,
    desc: "降低垂直后坐力。",
    mods: { recoil: -0.0015 },
  },
  grip_angle: {
    id: "grip_angle", name: "角式握把", type: "grip", tier: 2, rarity: "rare", price: 850,
    desc: "降低 bloom 累积，移动散布减小。",
    mods: { bloom: -0.0010, moveSpreadMult: -0.2 },
  },
  grip_tactical: {
    id: "grip_tactical", name: "战术握把", type: "grip", tier: 2, rarity: "rare", price: 900,
    desc: "全面轻微降低后坐力与散布。",
    mods: { recoil: -0.0008, baseSpread: -0.0015 },
  },
  grip_laser: {
    id: "grip_laser", name: "激光握把", type: "grip", tier: 3, rarity: "epic", price: 1500,
    desc: "显著降低散布与瞄准散布。",
    mods: { baseSpread: -0.003, adsSpreadMult: -0.08 },
  },
  grip_taclight: {
    id: "grip_taclight", name: "战术灯握把", type: "grip", tier: 3, rarity: "legendary", price: 1900,
    desc: "集成战术灯，全方位降低散布并加快开镜。",
    mods: { baseSpread: -0.004, adsSpreadMult: -0.10, adsFov: 4, moveSpreadMult: -0.1 },
  },

  // —— 枪管 BARREL ——
  barrel_long: {
    id: "barrel_long", name: "长枪管", type: "barrel", tier: 1, rarity: "common", price: 500,
    desc: "射程 +10，但移动散布略增。",
    mods: { range: 10, moveSpreadMult: 0.1 },
  },
  barrel_flash: {
    id: "barrel_flash", name: "消焰器", type: "barrel", tier: 1, rarity: "common", price: 480,
    desc: "降低 bloom 与轻微散布。",
    mods: { bloom: -0.0006, baseSpread: -0.001 },
  },
  barrel_comp: {
    id: "barrel_comp", name: "补偿器", type: "barrel", tier: 2, rarity: "rare", price: 950,
    desc: "降低后坐力与 bloom。",
    mods: { recoil: -0.0010, bloom: -0.0008 },
  },
  barrel_sup: {
    id: "barrel_sup", name: "消音器", type: "barrel", tier: 3, rarity: "epic", price: 1600,
    desc: "降低散布与射程，隐蔽射击。",
    mods: { baseSpread: -0.003, range: -6, damage: -2 },
  },
  barrel_heavy: {
    id: "barrel_heavy", name: "重型枪管", type: "barrel", tier: 3, rarity: "epic", price: 1700,
    desc: "伤害 +3，射程 +12，但射速略降。",
    mods: { damage: 3, range: 12, fireDelay: 0.01 },
  },
  barrel_chrome: {
    id: "barrel_chrome", name: "镀铬枪管", type: "barrel", tier: 3, rarity: "legendary", price: 2000,
    desc: "高精度镀铬，伤害 +4 射程 +10，散布降低。",
    mods: { damage: 4, range: 10, baseSpread: -0.002, fireDelay: 0.008 },
  },

  // —— 枪托 STOCK ——
  stock_light: {
    id: "stock_light", name: "轻型枪托", type: "stock", tier: 1, rarity: "common", price: 400,
    desc: "移动散布减小。",
    mods: { moveSpreadMult: -0.3 },
  },
  stock_folding: {
    id: "stock_folding", name: "折叠枪托", type: "stock", tier: 1, rarity: "common", price: 420,
    desc: "紧凑机动，移动散布与开镜略降。",
    mods: { moveSpreadMult: -0.25, adsFov: 2 },
  },
  stock_heavy: {
    id: "stock_heavy", name: "重型枪托", type: "stock", tier: 2, rarity: "rare", price: 900,
    desc: "后坐力大幅降低，移动散布增加。",
    mods: { recoil: -0.0025, moveSpreadMult: 0.3 },
  },
  stock_cheek: {
    id: "stock_cheek", name: "可调贴腮枪托", type: "stock", tier: 2, rarity: "rare", price: 950,
    desc: "贴腮稳定，瞄准散布与后坐力降低。",
    mods: { recoil: -0.0012, adsSpreadMult: -0.04 },
  },
  stock_tactical: {
    id: "stock_tactical", name: "战术枪托", type: "stock", tier: 3, rarity: "epic", price: 1500,
    desc: "全面提升稳定性。",
    mods: { recoil: -0.0015, bloom: -0.0006, moveSpreadMult: -0.15 },
  },
  stock_compact: {
    id: "stock_compact", name: "传奇紧凑枪托", type: "stock", tier: 3, rarity: "legendary", price: 1900,
    desc: "极致平衡：后坐力、散布、移动散布全面降低。",
    mods: { recoil: -0.002, bloom: -0.0008, moveSpreadMult: -0.25, adsSpreadMult: -0.04 },
  },
};

export const ATTACHMENT_LIST = Object.values(ATTACHMENTS);

// 各武器类型支持的配件槽位
export const WEAPON_SLOTS: Record<string, AttachmentType[]> = {
  ar: ["scope", "magazine", "grip", "barrel"],
  dmr: ["scope", "magazine", "barrel", "stock"],
  lmg: ["magazine", "barrel", "grip", "stock"],
  smg: ["scope", "magazine", "grip"],
  sniper: ["scope", "magazine", "barrel", "stock"],
  shotgun: ["magazine", "grip", "stock"],
  pistol: ["scope", "magazine", "barrel"],
};

export const SLOT_LABEL: Record<AttachmentType, string> = {
  scope: "瞄准镜",
  magazine: "弹匣",
  grip: "握把",
  barrel: "枪管",
  stock: "枪托",
};

export const SLOT_ICON: Record<AttachmentType, string> = {
  scope: "◎",
  magazine: "▥",
  grip: "⊣",
  barrel: "═",
  stock: "╡",
};

// 空槽位标识（表示不装配件）
export const NO_ATTACHMENT = "__none__";

// 装备配置：weaponId -> { slotType -> attachmentId | none }
export type WeaponAttachmentConfig = Record<AttachmentType, string>;

export function emptyAttachmentConfig(weaponType: string): WeaponAttachmentConfig {
  const slots = WEAPON_SLOTS[weaponType] || [];
  const cfg = {} as WeaponAttachmentConfig;
  for (const s of slots) cfg[s] = NO_ATTACHMENT;
  return cfg;
}

// 将配件配置应用到武器基础属性，返回新的 WeaponDef（不修改原对象）
import type { WeaponDef } from "./operators";

// 应用单个 mods 到 WeaponDef（共享逻辑，套装也复用）
function applyMods(out: WeaponDef, m: AttachmentMods, magMultRef: { v: number }) {
  if (m.damage) out.damage += m.damage;
  if (m.reserveAmmo) out.reserveAmmo += m.reserveAmmo;
  if (m.fireDelay) out.fireDelay = Math.max(0.03, out.fireDelay + m.fireDelay);
  if (m.baseSpread) out.baseSpread = Math.max(0.0005, out.baseSpread + m.baseSpread);
  if (m.bloom) out.bloom = Math.max(0, out.bloom + m.bloom);
  if (m.bloomMax) out.bloomMax = Math.max(0.005, out.bloomMax + m.bloomMax);
  if (m.recoil) out.recoil = Math.max(0, out.recoil + m.recoil);
  if (m.adsFov) out.adsFov = Math.max(15, out.adsFov + m.adsFov);
  if (m.adsSpreadMult) out.adsSpreadMult = Math.max(0.02, out.adsSpreadMult + m.adsSpreadMult);
  if (m.moveSpreadMult) out.moveSpreadMult = Math.max(0.5, out.moveSpreadMult + m.moveSpreadMult);
  if (m.range) out.range = Math.max(8, out.range + m.range);
  if (m.reloadTime) out.reloadTime = Math.max(0.6, (out.reloadTime || 1.8) + m.reloadTime);
  if (m.magSize) magMultRef.v += m.magSize;
}

// 计算当前配置激活的套装加成（返回命中的 SetBonus 列表）
export function activeSetBonuses(cfg: Partial<WeaponAttachmentConfig>): SetBonus[] {
  // 统计每个稀有度已装备件数
  const counts: Partial<Record<AttachmentRarity, number>> = {};
  for (const slot of Object.keys(cfg) as AttachmentType[]) {
    const aid = cfg[slot];
    if (!aid || aid === NO_ATTACHMENT) continue;
    const att = ATTACHMENTS[aid];
    if (!att) continue;
    counts[att.rarity] = (counts[att.rarity] || 0) + 1;
  }
  const active: SetBonus[] = [];
  for (const b of SET_BONUSES) {
    const n = counts[b.rarity] || 0;
    if (n >= b.minPieces) active.push(b);
  }
  return active;
}

export function applyAttachments(
  base: WeaponDef,
  cfg: Partial<WeaponAttachmentConfig>,
): WeaponDef {
  const out: WeaponDef = { ...base };
  const magMultRef = { v: 0 };
  // 1) 应用每个配件的 mods
  for (const slot of Object.keys(cfg) as AttachmentType[]) {
    const aid = cfg[slot];
    if (!aid || aid === NO_ATTACHMENT) continue;
    const att = ATTACHMENTS[aid];
    if (!att) continue;
    applyMods(out, att.mods, magMultRef);
  }
  // 2) 应用套装加成
  for (const b of activeSetBonuses(cfg)) {
    applyMods(out, b.mods, magMultRef);
  }
  // 3) 弹匣倍率汇总
  if (magMultRef.v !== 0) out.magSize = Math.round(out.magSize * (1 + magMultRef.v));
  return out;
}
