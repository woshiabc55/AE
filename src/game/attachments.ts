// 武器配件系统：枪匠深度定制
//
// 设计：每个配件修改武器若干属性，组合后形成 build。
// 配件按槽位(type)分类，每把武器支持的槽位由 weaponType 决定。
// 所有 ID 均为字符串，可序列化同步联机。

export type AttachmentType = "scope" | "magazine" | "grip" | "barrel" | "stock";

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

export interface AttachmentDef {
  id: string;
  name: string;
  type: AttachmentType;
  tier: 1 | 2 | 3;
  price: number; // 解锁价格
  desc: string;
  mods: AttachmentMods;
}

// 配件库
export const ATTACHMENTS: Record<string, AttachmentDef> = {
  // —— 瞄准镜 SCOPE ——
  scope_red: {
    id: "scope_red", name: "红点瞄准镜", type: "scope", tier: 1, price: 400,
    desc: "近距快速瞄准，略微降低散布。",
    mods: { baseSpread: -0.002, adsSpreadMult: -0.05, adsFov: 5 },
  },
  scope_holo: {
    id: "scope_holo", name: "全息瞄具", type: "scope", tier: 2, price: 900,
    desc: "中距全息投影，瞄准更稳。",
    mods: { baseSpread: -0.004, adsSpreadMult: -0.10, adsFov: -5 },
  },
  scope_acog: {
    id: "scope_acog", name: "ACOG 4x", type: "scope", tier: 3, price: 1800,
    desc: "4 倍放大，远距精准但近战视野窄。",
    mods: { baseSpread: -0.006, adsSpreadMult: -0.15, adsFov: -18, moveSpreadMult: 0.3 },
  },
  scope_sniper: {
    id: "scope_sniper", name: "高倍狙击镜", type: "scope", tier: 3, price: 2200,
    desc: "8 倍远距狙杀，移动惩罚极大。",
    mods: { baseSpread: -0.005, adsSpreadMult: -0.20, adsFov: -30, moveSpreadMult: 1.0 },
  },

  // —— 弹匣 MAGAZINE ——
  mag_ext: {
    id: "mag_ext", name: "扩容弹匣", type: "magazine", tier: 1, price: 500,
    desc: "弹匣容量 +30%。",
    mods: { magSize: 0.3 }, // 倍率(由 applyAttachments 处理)
  },
  mag_drum: {
    id: "mag_drum", name: "弹鼓", type: "magazine", tier: 2, price: 1100,
    desc: "弹匣 +60%，但移动散布略增。",
    mods: { magSize: 0.6, moveSpreadMult: 0.15 },
  },
  mag_quick: {
    id: "mag_quick", name: "快速弹匣", type: "magazine", tier: 2, price: 1000,
    desc: "装弹速度 +35%。",
    mods: { reloadTime: -0.35 },
  },
  mag_ap: {
    id: "mag_ap", name: "穿甲弹匣", type: "magazine", tier: 3, price: 1700,
    desc: "伤害 +5，射程 +8。",
    mods: { damage: 5, range: 8 },
  },

  // —— 握把 GRIP ——
  grip_vert: {
    id: "grip_vert", name: "垂直握把", type: "grip", tier: 1, price: 450,
    desc: "降低垂直后坐力。",
    mods: { recoil: -0.0015 },
  },
  grip_angle: {
    id: "grip_angle", name: "角式握把", type: "grip", tier: 2, price: 850,
    desc: "降低 bloom 累积，移动散布减小。",
    mods: { bloom: -0.0010, moveSpreadMult: -0.2 },
  },
  grip_laser: {
    id: "grip_laser", name: "激光握把", type: "grip", tier: 3, price: 1500,
    desc: "显著降低散布与瞄准散布。",
    mods: { baseSpread: -0.003, adsSpreadMult: -0.08 },
  },

  // —— 枪管 BARREL ——
  barrel_long: {
    id: "barrel_long", name: "长枪管", type: "barrel", tier: 1, price: 500,
    desc: "射程 +10，但移动散布略增。",
    mods: { range: 10, moveSpreadMult: 0.1 },
  },
  barrel_comp: {
    id: "barrel_comp", name: "补偿器", type: "barrel", tier: 2, price: 950,
    desc: "降低后坐力与 bloom。",
    mods: { recoil: -0.0010, bloom: -0.0008 },
  },
  barrel_sup: {
    id: "barrel_sup", name: "消音器", type: "barrel", tier: 3, price: 1600,
    desc: "降低散布与射程，隐蔽射击。",
    mods: { baseSpread: -0.003, range: -6, damage: -2 },
  },
  barrel_heavy: {
    id: "barrel_heavy", name: "重型枪管", type: "barrel", tier: 3, price: 1700,
    desc: "伤害 +3，射程 +12，但射速略降。",
    mods: { damage: 3, range: 12, fireDelay: 0.01 },
  },

  // —— 枪托 STOCK ——
  stock_light: {
    id: "stock_light", name: "轻型枪托", type: "stock", tier: 1, price: 400,
    desc: "移动散布减小。",
    mods: { moveSpreadMult: -0.3 },
  },
  stock_heavy: {
    id: "stock_heavy", name: "重型枪托", type: "stock", tier: 2, price: 900,
    desc: "后坐力大幅降低，移动散布增加。",
    mods: { recoil: -0.0025, moveSpreadMult: 0.3 },
  },
  stock_tactical: {
    id: "stock_tactical", name: "战术枪托", type: "stock", tier: 3, price: 1500,
    desc: "全面提升稳定性。",
    mods: { recoil: -0.0015, bloom: -0.0006, moveSpreadMult: -0.15 },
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

export function applyAttachments(
  base: WeaponDef,
  cfg: Partial<WeaponAttachmentConfig>,
): WeaponDef {
  const out: WeaponDef = { ...base };
  // 弹匣倍率需要特殊处理（magSize 是倍率）
  let magMult = 0;
  for (const slot of Object.keys(cfg) as AttachmentType[]) {
    const aid = cfg[slot];
    if (!aid || aid === NO_ATTACHMENT) continue;
    const att = ATTACHMENTS[aid];
    if (!att) continue;
    const m = att.mods;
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
    // magSize 倍率累积
    if (m.magSize) magMult += m.magSize;
  }
  if (magMult !== 0) out.magSize = Math.round(out.magSize * (1 + magMult));
  return out;
}
