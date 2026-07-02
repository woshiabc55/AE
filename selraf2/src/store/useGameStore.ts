// 全局状态：第二代战役+战斗+养成统一状态
import { create } from "zustand";
import { storage, type GameSettings } from "@/lib/storage";
import { inventory } from "@/lib/inventory";
import type { OperatorClass } from "@/types";
import { CAMPAIGN } from "@/content/campaign";
import type { CampaignChapter } from "@/types";

export type GameState =
  | "menu"        // 主菜单
  | "campaign"    // 战役地图
  | "barracks"    // 干员营房
  | "loadout"     // 装备配置
  | "gunsmith"    // 枪匠
  | "talents"     // 天赋树
  | "codex"       // 剧情/图鉴
  | "settings"    // 设置
  | "briefing"    // 任务简报
  | "playing"     // 游戏中
  | "paused"      // 暂停
  | "result"      // 结算
  | "dialogue";   // 剧情对话

export interface MissionRuntime {
  chapterId: string;
  missionId: string;
  chapter: CampaignChapter;
}

interface GameStore {
  gameState: GameState;
  settings: GameSettings;
  // 当前选中的干员
  selectedOp: OperatorClass;
  // 当前进行的战役任务
  currentMission: MissionRuntime | null;
  // 结算信息
  lastResult: { success: boolean; rank: "S" | "A" | "B" | "C"; xp: number; currency: number; kills: number; headshots: number } | null;
  // 局内 HUD 状态
  hp: number;
  maxHp: number;
  armor: number;
  armorPoints: number;
  maxArmor: number;
  ammo: number;
  magSize: number;
  reserveAmmo: number;
  reloading: boolean;
  weaponName: string;
  alive: boolean;
  // 第二代：警戒度 + 击杀连击 + 技能冷却
  alertLevel: number;
  alertState: "clear" | "suspicious" | "detected" | "hunted";
  killStreak: number;
  skillCooldowns: Record<string, number>;
  // 任务目标运行时
  objectives: { id: string; text: string; current: number; target: number; completed: boolean }[];
  // 剧情/横幅
  banner: string | null;
  dialogue: { speaker: string; text: string }[] | null;
  dialogueIndex: number;
  // 受伤/命中反馈
  damageFlash: number;
  hitMarker: number;
  killMarker: number;
  cheatMode: boolean;

  // actions
  setSettings: (s: Partial<GameSettings>) => void;
  goTo: (s: GameState) => void;
  selectOp: (op: OperatorClass) => void;
  startMission: (chapterId: string, missionId: string) => void;
  endMission: (success: boolean, rank: "S" | "A" | "B" | "C", stats: { kills: number; headshots: number }) => void;
  setPlayerStatus: (p: Partial<Pick<GameStore, "hp" | "maxHp" | "armor" | "armorPoints" | "maxArmor" | "ammo" | "magSize" | "reserveAmmo" | "reloading" | "weaponName" | "alive">>) => void;
  setAlert: (level: number) => void;
  setKillStreak: (n: number) => void;
  setSkillCooldown: (skillId: string, remaining: number) => void;
  setObjectives: (o: GameStore["objectives"]) => void;
  updateObjective: (id: string, current: number) => void;
  showBanner: (text: string, ms?: number) => void;
  setDialogue: (lines: { speaker: string; text: string }[] | null) => void;
  advanceDialogue: () => void;
  setDamageFlash: (v: number) => void;
  setHitMarker: (t: number) => void;
  setKillMarker: (t: number) => void;
  decayDamageFlash: (dt: number) => void;
  toggleCheatMode: () => void;
  pause: () => void;
  resume: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: "menu",
  settings: storage.loadSettings(),
  selectedOp: inventory.activeOperator(),
  currentMission: null,
  lastResult: null,
  hp: 100,
  maxHp: 100,
  armor: 0.25,
  armorPoints: 50,
  maxArmor: 50,
  ammo: 30,
  magSize: 30,
  reserveAmmo: 150,
  reloading: false,
  weaponName: "VK-12 突击步枪",
  alive: true,
  alertLevel: 0,
  alertState: "clear",
  killStreak: 0,
  skillCooldowns: {},
  objectives: [],
  banner: null,
  dialogue: null,
  dialogueIndex: 0,
  damageFlash: 0,
  hitMarker: 0,
  killMarker: 0,
  cheatMode: inventory.isCheatMode(),

  setSettings: (s) => {
    const next = { ...get().settings, ...s };
    storage.saveSettings(next);
    set({ settings: next });
  },
  goTo: (s) => set({ gameState: s }),
  selectOp: (op) => {
    inventory.setActiveOperator(op);
    set({ selectedOp: op });
  },
  startMission: (chapterId, missionId) => {
    const chapter = CAMPAIGN.find((c) => c.id === chapterId);
    if (!chapter) return;
    inventory.startMission(chapterId);
    set({
      currentMission: { chapterId, missionId, chapter },
      gameState: "briefing",
    });
  },
  endMission: (success, rank, stats) => {
    const cm = get().currentMission;
    if (cm) {
      if (success) {
        inventory.completeChapter(cm.chapterId, rank, cm.chapter.reward);
      } else {
        inventory.failMission(cm.chapterId);
      }
    }
    set({
      lastResult: {
        success,
        rank,
        xp: success ? (cm?.chapter.reward.xp ?? 0) : 0,
        currency: success ? (cm?.chapter.reward.currency ?? 0) : 0,
        kills: stats.kills,
        headshots: stats.headshots,
      },
      gameState: "result",
    });
  },
  setPlayerStatus: (p) => set(p),
  setAlert: (level) => {
    const clamped = Math.max(0, Math.min(100, level));
    const state: GameStore["alertState"] =
      clamped >= 80 ? "hunted" : clamped >= 50 ? "detected" : clamped >= 20 ? "suspicious" : "clear";
    set({ alertLevel: clamped, alertState: state });
  },
  setKillStreak: (n) => set({ killStreak: n }),
  setSkillCooldown: (skillId, remaining) => {
    set((s) => ({ skillCooldowns: { ...s.skillCooldowns, [skillId]: remaining } }));
  },
  setObjectives: (o) => set({ objectives: o }),
  updateObjective: (id, current) => {
    set((s) => ({
      objectives: s.objectives.map((o) =>
        o.id === id
          ? { ...o, current: Math.min(o.target, current), completed: current >= o.target }
          : o
      ),
    }));
  },
  showBanner: (text, ms = 2000) => {
    set({ banner: text });
    setTimeout(() => {
      if (get().banner === text) set({ banner: null });
    }, ms);
  },
  setDialogue: (lines) => set({ dialogue: lines, dialogueIndex: 0 }),
  advanceDialogue: () => {
    const { dialogue, dialogueIndex } = get();
    if (!dialogue) return;
    if (dialogueIndex + 1 >= dialogue.length) {
      set({ dialogue: null, dialogueIndex: 0 });
    } else {
      set({ dialogueIndex: dialogueIndex + 1 });
    }
  },
  setDamageFlash: (v) => set({ damageFlash: v }),
  setHitMarker: (t) => set({ hitMarker: t }),
  setKillMarker: (t) => set({ killMarker: t }),
  decayDamageFlash: (dt) => set((s) => ({ damageFlash: Math.max(0, s.damageFlash - dt * 2) })),
  toggleCheatMode: () => {
    const next = !get().cheatMode;
    inventory.setCheatMode(next);
    set({ cheatMode: next });
  },
  pause: () => set({ gameState: "paused" }),
  resume: () => set({ gameState: "playing" }),
}));
