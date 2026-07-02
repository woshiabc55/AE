// 仓库数据层：可序列化 schema（为联机模式预留）
//
// 设计目标：所有数据均为纯 JSON 可序列化，无 Three/类实例引用，
// 未来联机同步时可直接 JSON.stringify 通过 WebSocket 传输，或
// 作为玩家档案在服务端持久化。

import { storage } from "./storage";
import {
  WEAPONS,
  OPERATOR_WEAPONS,
  type OperatorClass,
} from "@/game/operators";
import {
  ATTACHMENTS,
  WEAPON_SLOTS,
  NO_ATTACHMENT,
  emptyAttachmentConfig,
  type AttachmentType,
  type WeaponAttachmentConfig,
} from "@/game/attachments";

// 玩家档案（联机同步单元）
export interface PlayerProfile {
  version: 1; // schema 版本，便于未来迁移
  playerId: string; // 临时本地 UUID，联机时由服务端签发
  displayName: string;
  level: number;
  xp: number;
  currency: number; // 通用货币（解锁武器/升级用）
  // 装备配置：每个干员装备的武器 ID
  loadout: Record<OperatorClass, string>;
  // 已解锁武器 ID 列表
  unlockedWeapons: string[];
  // —— 枪匠：配件系统 ——
  unlockedAttachments: string[]; // 已解锁配件 ID
  // 每把武器的配件配置：weaponId -> { slot -> attachmentId }
  weaponAttachments: Record<string, WeaponAttachmentConfig>;
  // 统计快照（详细战绩仍存 career）
  stats: {
    extractions: number; // 撤离成功次数
    lootValue: number; // 累计物资价值
  };
}

const KEY_PROFILE = "delta_profile";

const DEFAULT_PROFILE: PlayerProfile = {
  version: 1,
  playerId: genId(),
  displayName: "OPERATOR",
  level: 1,
  xp: 0,
  currency: 1500,
  loadout: {
    assault: "ar_vk12",
    recon: "dmr_sr7",
    support: "lmg_mgx",
  },
  unlockedWeapons: ["ar_vk12", "dmr_sr7", "lmg_mgx", "smg_vex", "shotgun_ks12", "pistol_p9"],
  unlockedAttachments: ["scope_iron", "scope_red", "mag_ext", "mag_poly", "grip_vert", "grip_stub", "barrel_long", "barrel_flash", "stock_light", "stock_folding"],
  weaponAttachments: {},
  stats: { extractions: 0, lootValue: 0 },
};

function genId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return "p_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// 读取档案（合并默认值，兼容旧存档缺字段）
function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(KEY_PROFILE);
    if (!raw) return { ...DEFAULT_PROFILE, weaponAttachments: {} };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      loadout: { ...DEFAULT_PROFILE.loadout, ...(parsed.loadout || {}) },
      unlockedWeapons: parsed.unlockedWeapons || DEFAULT_PROFILE.unlockedWeapons,
      unlockedAttachments: parsed.unlockedAttachments || DEFAULT_PROFILE.unlockedAttachments,
      weaponAttachments: parsed.weaponAttachments || {},
      stats: { ...DEFAULT_PROFILE.stats, ...(parsed.stats || {}) },
    };
  } catch {
    return { ...DEFAULT_PROFILE, weaponAttachments: {} };
  }
}

function saveProfile(p: PlayerProfile) {
  try {
    localStorage.setItem(KEY_PROFILE, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

// 武器解锁价格（按 tier）
const TIER_PRICE: Record<number, number> = { 1: 800, 2: 1600, 3: 3000 };

export interface WeaponOwnership {
  def: (typeof WEAPONS)[string];
  owned: boolean;
  price: number;
}

export const inventory = {
  load(): PlayerProfile {
    return loadProfile();
  },
  save(p: PlayerProfile) {
    saveProfile(p);
  },
  // 列出所有武器及拥有状态
  listWeapons(): WeaponOwnership[] {
    const p = loadProfile();
    return Object.values(WEAPONS).map((def) => ({
      def,
      owned: p.unlockedWeapons.includes(def.id),
      price: TIER_PRICE[def.tier] ?? 1000,
    }));
  },
  // 解锁武器
  unlock(weaponId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (p.unlockedWeapons.includes(weaponId)) return { ok: false, reason: "已拥有" };
    const def = WEAPONS[weaponId];
    if (!def) return { ok: false, reason: "武器不存在" };
    const price = TIER_PRICE[def.tier] ?? 1000;
    if (p.currency < price) return { ok: false, reason: "货币不足" };
    p.currency -= price;
    p.unlockedWeapons.push(weaponId);
    saveProfile(p);
    return { ok: true };
  },
  // 设置某干员的装备武器
  equip(op: OperatorClass, weaponId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (!p.unlockedWeapons.includes(weaponId)) return { ok: false, reason: "未解锁" };
    if (!OPERATOR_WEAPONS[op].includes(weaponId)) return { ok: false, reason: "该干员无法使用" };
    p.loadout[op] = weaponId;
    saveProfile(p);
    return { ok: true };
  },
  // 获取某干员当前装备武器 ID
  equippedWeapon(op: OperatorClass): string {
    return loadProfile().loadout[op];
  },
  // —— 枪匠：配件系统 ——
  // 解锁配件
  unlockAttachment(attachmentId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (p.unlockedAttachments.includes(attachmentId)) return { ok: false, reason: "已拥有" };
    const att = ATTACHMENTS[attachmentId];
    if (!att) return { ok: false, reason: "配件不存在" };
    if (p.currency < att.price) return { ok: false, reason: "货币不足" };
    p.currency -= att.price;
    p.unlockedAttachments.push(attachmentId);
    saveProfile(p);
    return { ok: true };
  },
  // 获取某武器的配件配置（不存在则返回空配置）
  getAttachments(weaponId: string): WeaponAttachmentConfig {
    const p = loadProfile();
    if (p.weaponAttachments[weaponId]) return p.weaponAttachments[weaponId];
    const w = WEAPONS[weaponId];
    if (!w) return {} as WeaponAttachmentConfig;
    return emptyAttachmentConfig(w.weaponType);
  },
  // 装备配件到某武器的某槽位
  equipAttachment(
    weaponId: string,
    slot: AttachmentType,
    attachmentId: string,
  ): { ok: boolean; reason?: string } {
    const p = loadProfile();
    const w = WEAPONS[weaponId];
    if (!w) return { ok: false, reason: "武器不存在" };
    const slots = WEAPON_SLOTS[w.weaponType] || [];
    if (!slots.includes(slot)) return { ok: false, reason: "该武器不支持此槽位" };
    if (attachmentId !== NO_ATTACHMENT) {
      if (!p.unlockedAttachments.includes(attachmentId)) return { ok: false, reason: "配件未解锁" };
      const att = ATTACHMENTS[attachmentId];
      if (!att || att.type !== slot) return { ok: false, reason: "配件类型不匹配" };
    }
    if (!p.weaponAttachments[weaponId]) {
      p.weaponAttachments[weaponId] = emptyAttachmentConfig(w.weaponType);
    }
    p.weaponAttachments[weaponId][slot] = attachmentId;
    saveProfile(p);
    return { ok: true };
  },
  // 一键清空某武器的配件
  clearAttachments(weaponId: string) {
    const p = loadProfile();
    const w = WEAPONS[weaponId];
    if (!w) return;
    p.weaponAttachments[weaponId] = emptyAttachmentConfig(w.weaponType);
    saveProfile(p);
  },
  // 判断配件是否已解锁
  ownsAttachment(attachmentId: string): boolean {
    return loadProfile().unlockedAttachments.includes(attachmentId);
  },
  // 撤离成功结算：奖励货币 + 物资价值统计
  rewardExtraction(lootValue: number) {
    const p = loadProfile();
    const reward = Math.floor(lootValue * 0.5);
    p.currency += reward;
    p.xp += lootValue;
    p.stats.extractions += 1;
    p.stats.lootValue += lootValue;
    // 每 1000 xp 升一级
    p.level = Math.floor(p.xp / 1000) + 1;
    saveProfile(p);
  },
  reset() {
    saveProfile({ ...DEFAULT_PROFILE, playerId: genId() });
  },
};
