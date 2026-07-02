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
import {
  ALL_OPS,
  OPS_BY_ID,
  todayKey,
  type OpType,
} from "@/game/operations";
import {
  SKINS,
  EFFECTS,
  DEFAULT_SKIN,
  DEFAULT_EFFECT,
  type SkinDef,
  type EffectDef,
} from "@/game/skins";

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
  // —— 行动系统 ——
  operationProgress: Record<string, number>; // opId -> 当前进度
  operationClaimed: string[]; // 已领取奖励的 opId(战役行动)
  operationDay: string; // 每日行动所属日期(YYYY-MM-DD)，跨日重置
  operationDailyClaimed: string[]; // 今日已领取的每日行动 opId
  // —— 商城：皮肤 + 特效 ——
  unlockedSkins: string[]; // 已解锁皮肤 ID
  unlockedEffects: string[]; // 已解锁特效 ID
  equippedSkin: string; // 当前装备的皮肤 ID（全局，作用于所有武器）
  equippedEffect: string; // 当前装备的特效 ID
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
  operationProgress: {},
  operationClaimed: [],
  operationDay: todayKey(),
  operationDailyClaimed: [],
  unlockedSkins: ["skin_default"],
  unlockedEffects: ["fx_default"],
  equippedSkin: "skin_default",
  equippedEffect: "fx_default",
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
      operationProgress: parsed.operationProgress || {},
      operationClaimed: parsed.operationClaimed || [],
      operationDay: parsed.operationDay || todayKey(),
      operationDailyClaimed: parsed.operationDailyClaimed || [],
      unlockedSkins: parsed.unlockedSkins || ["skin_default"],
      unlockedEffects: parsed.unlockedEffects || ["fx_default"],
      equippedSkin: parsed.equippedSkin || "skin_default",
      equippedEffect: parsed.equippedEffect || "fx_default",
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
  // 撤离成功结算：奖励货币 + 物资价值统计 + 行动追踪
  rewardExtraction(lootValue: number) {
    const p = loadProfile();
    const reward = Math.floor(lootValue * 0.5);
    p.currency += reward;
    p.xp += lootValue;
    p.stats.extractions += 1;
    p.stats.lootValue += lootValue;
    // 每 1000 xp 升一级
    p.level = Math.floor(p.xp / 1000) + 1;
    // 行动追踪：撤离成功
    this.applyOp(p, "extractions", 1);
    saveProfile(p);
  },
  // —— 行动系统 ——
  // 跨日重置每日行动进度
  rollDailyIfNeeded(p: PlayerProfile) {
    const today = todayKey();
    if (p.operationDay !== today) {
      p.operationDay = today;
      p.operationDailyClaimed = [];
      // 重置每日行动进度
      for (const op of ALL_OPS) {
        if (op.daily) p.operationProgress[op.id] = 0;
      }
    }
  },
  // 内部：对某类型行动累积进度
  applyOp(p: PlayerProfile, type: OpType, amount: number) {
    this.rollDailyIfNeeded(p);
    for (const op of ALL_OPS) {
      if (op.type !== type) continue;
      // 战役行动：已领取则跳过
      if (!op.daily && p.operationClaimed.includes(op.id)) continue;
      // 每日行动：今日已领取则跳过
      if (op.daily && p.operationDailyClaimed.includes(op.id)) continue;
      const cur = p.operationProgress[op.id] || 0;
      p.operationProgress[op.id] = Math.min(op.goal, cur + amount);
    }
  },
  // 外部调用：追踪行动进度（击杀/爆头/占领/胜利/伤害等）
  trackOperation(type: OpType, amount: number) {
    const p = loadProfile();
    this.applyOp(p, type, amount);
    saveProfile(p);
  },
  // 返回所有行动及其当前状态（用于 UI 展示）
  listOperations(): {
    def: (typeof ALL_OPS)[number];
    progress: number;
    completed: boolean;
    claimed: boolean;
    claimable: boolean;
  }[] {
    const p = loadProfile();
    this.rollDailyIfNeeded(p);
    saveProfile(p);
    return ALL_OPS.map((def) => {
      const progress = p.operationProgress[def.id] || 0;
      const completed = progress >= def.goal;
      const claimed = def.daily
        ? p.operationDailyClaimed.includes(def.id)
        : p.operationClaimed.includes(def.id);
      return {
        def,
        progress,
        completed,
        claimed,
        claimable: completed && !claimed,
      };
    });
  },
  // 领取已完成行动的奖励
  claimOperation(opId: string): { ok: boolean; reward?: number; reason?: string } {
    const p = loadProfile();
    this.rollDailyIfNeeded(p);
    const op = OPS_BY_ID[opId];
    if (!op) return { ok: false, reason: "行动不存在" };
    const progress = p.operationProgress[opId] || 0;
    if (progress < op.goal) return { ok: false, reason: "未完成" };
    if (op.daily) {
      if (p.operationDailyClaimed.includes(opId)) return { ok: false, reason: "已领取" };
      p.operationDailyClaimed.push(opId);
    } else {
      if (p.operationClaimed.includes(opId)) return { ok: false, reason: "已领取" };
      p.operationClaimed.push(opId);
    }
    p.currency += op.reward;
    p.xp += op.reward;
    p.level = Math.floor(p.xp / 1000) + 1;
    saveProfile(p);
    return { ok: true, reward: op.reward };
  },
  // —— 商城：皮肤 / 特效 ——
  // 列出所有皮肤及拥有状态
  listSkins(): { def: SkinDef; owned: boolean; equipped: boolean }[] {
    const p = loadProfile();
    return Object.values(SKINS).map((def) => ({
      def,
      owned: p.unlockedSkins.includes(def.id),
      equipped: p.equippedSkin === def.id,
    }));
  },
  // 列出所有特效及拥有状态
  listEffects(): { def: EffectDef; owned: boolean; equipped: boolean }[] {
    const p = loadProfile();
    return Object.values(EFFECTS).map((def) => ({
      def,
      owned: p.unlockedEffects.includes(def.id),
      equipped: p.equippedEffect === def.id,
    }));
  },
  // 解锁皮肤
  unlockSkin(skinId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (p.unlockedSkins.includes(skinId)) return { ok: false, reason: "已拥有" };
    const def = SKINS[skinId];
    if (!def) return { ok: false, reason: "皮肤不存在" };
    if (p.currency < def.price) return { ok: false, reason: "货币不足" };
    p.currency -= def.price;
    p.unlockedSkins.push(skinId);
    saveProfile(p);
    return { ok: true };
  },
  // 解锁特效
  unlockEffect(effectId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (p.unlockedEffects.includes(effectId)) return { ok: false, reason: "已拥有" };
    const def = EFFECTS[effectId];
    if (!def) return { ok: false, reason: "特效不存在" };
    if (p.currency < def.price) return { ok: false, reason: "货币不足" };
    p.currency -= def.price;
    p.unlockedEffects.push(effectId);
    saveProfile(p);
    return { ok: true };
  },
  // 装备皮肤（需先拥有）
  equipSkin(skinId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (!p.unlockedSkins.includes(skinId)) return { ok: false, reason: "未解锁" };
    if (!SKINS[skinId]) return { ok: false, reason: "皮肤不存在" };
    p.equippedSkin = skinId;
    saveProfile(p);
    return { ok: true };
  },
  // 装备特效（需先拥有）
  equipEffect(effectId: string): { ok: boolean; reason?: string } {
    const p = loadProfile();
    if (!p.unlockedEffects.includes(effectId)) return { ok: false, reason: "未解锁" };
    if (!EFFECTS[effectId]) return { ok: false, reason: "特效不存在" };
    p.equippedEffect = effectId;
    saveProfile(p);
    return { ok: true };
  },
  // 获取当前装备的皮肤定义（GameScene 渲染用）
  getEquippedSkin(): SkinDef {
    return SKINS[loadProfile().equippedSkin] || SKINS[DEFAULT_SKIN];
  },
  // 获取当前装备的特效定义
  getEquippedEffect(): EffectDef {
    return EFFECTS[loadProfile().equippedEffect] || EFFECTS[DEFAULT_EFFECT];
  },
  // —— 作弊模式（离线专用）——
  // 无限金币 + 解锁全部武器/皮肤/特效（不影响存档统计，仅本地修改）
  cheatGrantAll(): void {
    const p = loadProfile();
    p.currency = 999999;
    p.unlockedWeapons = Object.keys(WEAPONS);
    p.unlockedSkins = Object.keys(SKINS);
    p.unlockedEffects = Object.keys(EFFECTS);
    saveProfile(p);
  },
  // 作弊模式开启时定期补满金币（防止消费后下降）
  cheatTopUpGold(): void {
    const p = loadProfile();
    if (p.currency < 900000) {
      p.currency = 999999;
      saveProfile(p);
    }
  },
  reset() {
    saveProfile({ ...DEFAULT_PROFILE, playerId: genId() });
  },
};
