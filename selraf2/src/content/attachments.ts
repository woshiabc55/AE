// 配件库：第二代枪匠深度改装系统
// 7 类配件槽：scope/magazine/barrel/grip/stock/muzzle/laser/underbarrel
import type { AttachmentDef, AttachmentSlot, WeaponStats } from "@/types";

export const ATTACHMENTS: Record<string, AttachmentDef> = {
  // ============ 瞄准镜 scope ============
  scope_red_dot: {
    id: "scope_red_dot", name: "红点瞄准镜", slot: "scope", tier: 1, price: 800,
    stats: { adsFov: -4, adsSpreadMult: -0.05, swayBase: -0.001 },
    desc: "中距红点瞄准镜，开镜更清晰。",
  },
  scope_holo: {
    id: "scope_holo", name: "全息瞄准镜", slot: "scope", tier: 2, price: 1500,
    stats: { adsFov: -6, adsSpreadMult: -0.08, swayBase: -0.0015 },
    desc: "全息投影瞄准，视野与精度更佳。",
  },
  scope_2x: {
    id: "scope_2x", name: "2 倍瞄准镜", slot: "scope", tier: 2, price: 2000,
    stats: { adsFov: -10, adsSpreadMult: -0.12, swayBase: -0.002 },
    desc: "2 倍放大，中远距首选。",
  },
  scope_4x: {
    id: "scope_4x", name: "4 倍瞄准镜", slot: "scope", tier: 3, price: 3500,
    stats: { adsFov: -18, adsSpreadMult: -0.18, swayBase: -0.003 },
    desc: "4 倍放大，远距精确射击。",
  },
  // ============ 弹匣 magazine ============
  mag_extended: {
    id: "mag_extended", name: "扩容弹匣", slot: "magazine", tier: 1, price: 1200,
    stats: { magSize: 0.25, reloadTime: 0.1 },
    desc: "弹匣容量 +25%，换弹稍慢。",
  },
  mag_extended_lg: {
    id: "mag_extended_lg", name: "大型扩容弹匣", slot: "magazine", tier: 3, price: 3000,
    stats: { magSize: 0.5, reloadTime: 0.2 },
    desc: "弹匣容量 +50%，换弹更慢。",
  },
  mag_quick: {
    id: "mag_quick", name: "快速弹匣", slot: "magazine", tier: 1, price: 1000,
    stats: { reloadTime: -0.3, magSize: -0.1 },
    desc: "换弹速度 +30%，容量 -10%。",
  },
  mag_incendiary: {
    id: "mag_incendiary", name: "燃烧弹匣", slot: "magazine", tier: 4, price: 5000,
    stats: { damage: 0.15 },
    desc: "特殊弹药，伤害 +15%，命中附带燃烧效果。",
  },
  // ============ 枪管 barrel ============
  barrel_long: {
    id: "barrel_long", name: "长枪管", slot: "barrel", tier: 2, price: 1800,
    stats: { range: 15, baseSpread: -0.002, adsSpeed: -0.1 },
    desc: "射程 +15m，精度提升，开镜略慢。",
  },
  barrel_short: {
    id: "barrel_short", name: "短枪管", slot: "barrel", tier: 1, price: 800,
    stats: { range: -8, baseSpread: 0.003, adsSpeed: 0.15 },
    desc: "射程 -8m，开镜更快，精度略降。",
  },
  barrel_compensator: {
    id: "barrel_compensator", name: "制退枪管", slot: "barrel", tier: 2, price: 2000,
    stats: { recoil: -0.002, recoilYaw: -0.0008 },
    desc: "垂直/水平后坐力降低。",
  },
  // ============ 握把 grip ============
  grip_angle: {
    id: "grip_angle", name: "角形握把", slot: "grip", tier: 1, price: 900,
    stats: { recoil: -0.0015, bloomRecover: 0.04 },
    desc: "后坐力略降，准星恢复更快。",
  },
  grip_vertical: {
    id: "grip_vertical", name: "垂直握把", slot: "grip", tier: 2, price: 1500,
    stats: { recoil: -0.003, bloom: -0.001 },
    desc: "显著降低后坐力与散布增长。",
  },
  grip_laser: {
    id: "grip_laser", name: "激光握把", slot: "grip", tier: 3, price: 2800,
    stats: { baseSpread: -0.004, adsSpreadMult: -0.05 },
    desc: "内置激光指示，腰射与开镜精度双提升。",
  },
  // ============ 枪托 stock ============
  stock_heavy: {
    id: "stock_heavy", name: "重型枪托", slot: "stock", tier: 2, price: 1600,
    stats: { swayBase: -0.002, recoil: -0.001 },
    desc: "降低开镜晃动与后坐力。",
  },
  stock_light: {
    id: "stock_light", name: "轻型枪托", slot: "stock", tier: 1, price: 700,
    stats: { swayBase: 0.001, adsSpeed: 0.1 },
    desc: "开镜更快，但晃动略增。",
  },
  // ============ 枪口 muzzle ============
  muzzle_suppressor: {
    id: "muzzle_suppressor", name: "消音器", slot: "muzzle", tier: 3, price: 3500,
    stats: { range: -5, baseSpread: -0.001, damage: -0.05 },
    desc: "射击不触发敌人警戒，适合潜行。射程 -5m，伤害 -5%。",
  },
  muzzle_brake: {
    id: "muzzle_brake", name: "制退器", slot: "muzzle", tier: 2, price: 1800,
    stats: { recoil: -0.0025, recoilYaw: -0.0010 },
    desc: "显著降低水平后坐力。",
  },
  muzzle_flash: {
    id: "muzzle_flash", name: "消焰器", slot: "muzzle", tier: 1, price: 600,
    stats: { baseSpread: -0.001 },
    desc: "隐藏枪口火光，略微提升精度。",
  },
  // ============ 激光 laser ============
  laser_dot: {
    id: "laser_dot", name: "激光指示器", slot: "laser", tier: 1, price: 800,
    stats: { baseSpread: -0.002, adsSpreadMult: -0.03 },
    desc: "腰射精度提升。",
  },
  laser_tac: {
    id: "laser_tac", name: "战术激光", slot: "laser", tier: 2, price: 1500,
    stats: { baseSpread: -0.003, adsSpreadMult: -0.05, adsSpeed: 0.05 },
    desc: "腰射与开镜精度双提升，开镜略快。",
  },
  // ============ 下挂 underbarrel ============
  underbarrel_grip: {
    id: "underbarrel_grip", name: "下挂握把", slot: "underbarrel", tier: 2, price: 1400,
    stats: { recoil: -0.002, moveSpreadMult: -0.2 },
    desc: "降低移动散布与后坐力。",
  },
};

export const ATTACHMENT_LIST = Object.values(ATTACHMENTS);

export function attachmentsBySlot(slot: AttachmentSlot): AttachmentDef[] {
  return ATTACHMENT_LIST.filter((a) => a.slot === slot);
}

export const NO_ATTACHMENT = "none";

// 默认空配件配置
export function emptyAttachmentConfig(): Record<AttachmentSlot, string> {
  return {
    scope: NO_ATTACHMENT,
    magazine: NO_ATTACHMENT,
    barrel: NO_ATTACHMENT,
    grip: NO_ATTACHMENT,
    stock: NO_ATTACHMENT,
    muzzle: NO_ATTACHMENT,
    laser: NO_ATTACHMENT,
    underbarrel: NO_ATTACHMENT,
  };
}

// 将配件词条应用到武器基础属性，生成最终属性
export function applyAttachments(
  base: WeaponStats,
  attCfg: Partial<Record<AttachmentSlot, string>>,
): WeaponStats {
  const result: WeaponStats = { ...base };
  for (const slot of Object.keys(attCfg) as AttachmentSlot[]) {
    const attId = attCfg[slot];
    if (!attId || attId === NO_ATTACHMENT) continue;
    const att = ATTACHMENTS[attId];
    if (!att) continue;
    for (const [key, val] of Object.entries(att.stats)) {
      const k = key as keyof WeaponStats;
      const cur = result[k] as number;
      const v = val as number;
      // 比例属性：magSize / adsSpeed / adsSpreadMult 以乘法叠加
      if (k === "magSize" || k === "adsSpeed" || k === "adsSpreadMult" || k === "moveSpreadMult") {
        // 比例修正：val 为增量比例（如 0.25 = +25%）
        (result[k] as number) = cur * (1 + v);
      } else {
        (result[k] as number) = cur + v;
      }
    }
  }
  return result;
}
