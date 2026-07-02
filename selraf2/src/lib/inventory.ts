// 玩家档案 + 仓库 + 养成系统：第二代 PvE 持久化
import type {
  PlayerProfile, OperatorClass, AttachmentSlot, PvEStats, OperatorProgress, ChapterProgress,
} from "@/types";
import { WEAPONS } from "@/content/weapons";
import { OPERATORS, DEFAULT_OPERATORS } from "@/content/operators";
import { ATTACHMENTS, NO_ATTACHMENT, emptyAttachmentConfig } from "@/content/attachments";
import { CAMPAIGN } from "@/content/campaign";
import { genId } from "@/lib/utils";
import { storage } from "@/lib/storage";

const KEY_PROFILE = "selraf2_profile";

function defaultProfile(): PlayerProfile {
  const operatorProgress: Record<OperatorClass, OperatorProgress> = {
    assault: { level: 1, xp: 0, mastery: 0 },
    recon: { level: 1, xp: 0, mastery: 0 },
    support: { level: 1, xp: 0, mastery: 0 },
    medic: { level: 1, xp: 0, mastery: 0 },
    engineer: { level: 1, xp: 0, mastery: 0 },
  };
  const loadout: Record<OperatorClass, string> = {
    assault: "ar_vk12",
    recon: "dmr_sr7",
    support: "lmg_mgx",
    medic: "smg_vex",
    engineer: "shotgun_ks12",
  };
  const talentPoints: Record<OperatorClass, number> = {
    assault: 0, recon: 0, support: 0, medic: 0, engineer: 0,
  };
  const talentAllocations: Record<OperatorClass, Record<string, number>> = {
    assault: {}, recon: {}, support: {}, medic: {}, engineer: {},
  };
  // 战役进度：第 1 章默认可用
  const campaignProgress: Record<string, ChapterProgress> = {};
  for (const ch of CAMPAIGN) {
    campaignProgress[ch.id] = {
      status: ch.requires ? "locked" : "available",
      objectivesCompleted: [],
      playTime: 0,
      attempts: 0,
    };
  }
  return {
    version: 2,
    playerId: genId("player"),
    displayName: "OPERATOR",
    level: 1,
    xp: 0,
    currency: 1000,
    campaignProgress,
    operatorProgress,
    activeOperator: "assault",
    loadout,
    weaponAttachments: {},
    unlockedWeapons: ["ar_vk12", "ar_rx9", "dmr_sr7", "dmr_km4", "smg_vex", "lmg_mgx", "shotgun_ks12", "pistol_p9", "pistol_m45"],
    unlockedAttachments: [],
    unlockedOperators: [...DEFAULT_OPERATORS],
    talentAllocations,
    talentPoints,
    unlockedSkins: [],
    unlockedEffects: [],
    equippedSkin: "default",
    equippedEffect: "default",
    stats: {
      totalKills: 0,
      totalMissions: 0,
      missionsSucceeded: 0,
      missionsFailed: 0,
      bestKillStreak: 0,
      totalPlayTime: 0,
      bossKills: 0,
      headshots: 0,
      stealthKills: 0,
    },
    cheatMode: false,
  };
}

function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(KEY_PROFILE);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw) as PlayerProfile;
    // 合并默认值，防止旧存档缺字段
    return { ...defaultProfile(), ...parsed };
  } catch {
    return defaultProfile();
  }
}

function saveProfile(p: PlayerProfile) {
  try {
    localStorage.setItem(KEY_PROFILE, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

// 升级所需 XP（按等级递增）
export function xpToNext(level: number): number {
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

export const inventory = {
  get(): PlayerProfile {
    return loadProfile();
  },
  save(p: PlayerProfile) {
    saveProfile(p);
  },
  reset() {
    saveProfile(defaultProfile());
  },

  // —— 干员 ——
  activeOperator(): OperatorClass {
    return loadProfile().activeOperator;
  },
  setActiveOperator(op: OperatorClass) {
    const p = loadProfile();
    p.activeOperator = op;
    saveProfile(p);
  },
  isOperatorUnlocked(op: OperatorClass): boolean {
    return loadProfile().unlockedOperators.includes(op);
  },
  unlockOperator(op: OperatorClass) {
    const p = loadProfile();
    if (!p.unlockedOperators.includes(op)) {
      p.unlockedOperators.push(op);
      saveProfile(p);
    }
  },

  // —— 武器 ——
  equippedWeapon(op: OperatorClass): string {
    return loadProfile().loadout[op];
  },
  equipWeapon(op: OperatorClass, weaponId: string) {
    const p = loadProfile();
    p.loadout[op] = weaponId;
    saveProfile(p);
  },
  isWeaponUnlocked(weaponId: string): boolean {
    return loadProfile().unlockedWeapons.includes(weaponId);
  },
  unlockWeapon(weaponId: string) {
    const p = loadProfile();
    if (!p.unlockedWeapons.includes(weaponId)) {
      p.unlockedWeapons.push(weaponId);
      saveProfile(p);
    }
  },
  getAttachments(weaponId: string): Partial<Record<AttachmentSlot, string>> {
    return loadProfile().weaponAttachments[weaponId] ?? {};
  },
  setAttachment(weaponId: string, slot: AttachmentSlot, attId: string) {
    const p = loadProfile();
    if (!p.weaponAttachments[weaponId]) {
      p.weaponAttachments[weaponId] = emptyAttachmentConfig();
    }
    (p.weaponAttachments[weaponId] as Record<AttachmentSlot, string>)[slot] = attId;
    saveProfile(p);
  },
  isAttachmentUnlocked(attId: string): boolean {
    return loadProfile().unlockedAttachments.includes(attId);
  },
  unlockAttachment(attId: string) {
    const p = loadProfile();
    if (!p.unlockedAttachments.includes(attId)) {
      p.unlockedAttachments.push(attId);
      saveProfile(p);
    }
  },

  // —— 养成 / XP / 货币 ——
  addXp(amount: number) {
    const p = loadProfile();
    p.xp += amount;
    while (p.xp >= xpToNext(p.level)) {
      p.xp -= xpToNext(p.level);
      p.level++;
    }
    // 同时给当前干员加 XP
    const op = p.activeOperator;
    p.operatorProgress[op].xp += amount;
    while (p.operatorProgress[op].xp >= xpToNext(p.operatorProgress[op].level)) {
      p.operatorProgress[op].xp -= xpToNext(p.operatorProgress[op].level);
      p.operatorProgress[op].level++;
    }
    saveProfile(p);
  },
  addCurrency(amount: number) {
    const p = loadProfile();
    p.currency += amount;
    saveProfile(p);
  },
  spendCurrency(amount: number): boolean {
    const p = loadProfile();
    if (p.currency < amount) return false;
    p.currency -= amount;
    saveProfile(p);
    return true;
  },
  addTalentPoints(op: OperatorClass, points: number) {
    const p = loadProfile();
    p.talentPoints[op] = (p.talentPoints[op] ?? 0) + points;
    saveProfile(p);
  },
  allocateTalent(op: OperatorClass, nodeId: string) {
    const p = loadProfile();
    if ((p.talentPoints[op] ?? 0) <= 0) return false;
    p.talentAllocations[op] = p.talentAllocations[op] ?? {};
    p.talentAllocations[op][nodeId] = (p.talentAllocations[op][nodeId] ?? 0) + 1;
    p.talentPoints[op] -= 1;
    saveProfile(p);
    return true;
  },
  resetTalents(op: OperatorClass) {
    const p = loadProfile();
    const alloc = p.talentAllocations[op] ?? {};
    const refunded = Object.values(alloc).reduce((s, v) => s + v, 0);
    p.talentAllocations[op] = {};
    p.talentPoints[op] = (p.talentPoints[op] ?? 0) + refunded;
    saveProfile(p);
  },

  // —— 战役进度 ——
  getChapterProgress(chapterId: string): ChapterProgress {
    return loadProfile().campaignProgress[chapterId] ?? {
      status: "locked", objectivesCompleted: [], playTime: 0, attempts: 0,
    };
  },
  startMission(chapterId: string) {
    const p = loadProfile();
    if (p.campaignProgress[chapterId]) {
      p.campaignProgress[chapterId].attempts++;
      p.campaignProgress[chapterId].status = "inProgress";
      saveProfile(p);
    }
  },
  completeChapter(chapterId: string, rank: "S" | "A" | "B" | "C", reward: { xp: number; currency: number; talentPoints: number; unlocks?: string[] }) {
    const p = loadProfile();
    const cp = p.campaignProgress[chapterId];
    if (cp) {
      cp.status = "completed";
      if (!cp.bestRank || rank < cp.bestRank) cp.bestRank = rank;
    }
    p.xp += reward.xp;
    p.currency += reward.currency;
    // 天赋点加给所有已解锁干员
    for (const op of p.unlockedOperators) {
      p.talentPoints[op] = (p.talentPoints[op] ?? 0) + reward.talentPoints;
    }
    // 解锁奖励
    if (reward.unlocks) {
      for (const id of reward.unlocks) {
        if (WEAPONS[id]) this.unlockWeapon(id);
        else if (OPERATORS[id as OperatorClass]) this.unlockOperator(id as OperatorClass);
        else if (ATTACHMENTS[id]) this.unlockAttachment(id);
      }
    }
    // 解锁下一章节
    const ch = CAMPAIGN.find((c) => c.id === chapterId);
    if (ch) {
      for (const next of CAMPAIGN) {
        if (next.requires?.includes(chapterId) && p.campaignProgress[next.id].status === "locked") {
          p.campaignProgress[next.id].status = "available";
        }
      }
    }
    saveProfile(p);
  },
  failMission(chapterId: string) {
    const p = loadProfile();
    if (p.campaignProgress[chapterId]) {
      p.campaignProgress[chapterId].status = "available";
      saveProfile(p);
    }
  },

  // —— 统计 ——
  trackStat(key: keyof PvEStats, value: number) {
    const p = loadProfile();
    (p.stats[key] as number) += value;
    saveProfile(p);
  },

  // —— 作弊模式 ——
  setCheatMode(on: boolean) {
    const p = loadProfile();
    p.cheatMode = on;
    if (on) {
      p.currency = 999999;
      p.unlockedWeapons = Object.keys(WEAPONS);
      p.unlockedAttachments = Object.keys(ATTACHMENTS).filter((id) => id !== NO_ATTACHMENT);
      p.unlockedOperators = ["assault", "recon", "support", "medic", "engineer"];
    }
    saveProfile(p);
  },
  isCheatMode(): boolean {
    return loadProfile().cheatMode;
  },
};
