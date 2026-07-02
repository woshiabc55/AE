// 像素骑士 II：圣痕纪元 — UI 状态中枢
// 引擎每帧 pushSnapshot 推送快照（高频），UI 通过 selector 订阅需要的字段
// phase 由引擎显式调用 setPhase 管理；sync 不更新 phase（避免覆盖当帧的相位切换）

import { create } from "zustand";
import type {
  AffixDef, AffixInstance, EngineSnapshot, EquipDef, FinalStats,
  GamePhase, RoomType, SaveData,
} from "@/data/types";

const EMPTY_STATS: FinalStats = {
  damage: 0, attackSpeed: 0, critRate: 0, critDamage: 0, moveSpeed: 0,
  maxHp: 0, focusMax: 0, focusRegen: 0, dashCooldown: 0, armor: 0,
  lifesteal: 0, knockback: 0,
};

const DEFAULT_SAVE: SaveData = {
  stigmataShards: 0,
  unlockedPermas: [],
  codex: { affixes: [], enemies: [], bosses: [] },
  bestRun: { chapter: 0, kills: 0, combo: 0 },
};

function emptyRun() {
  return {
    hp: 0, maxHp: 0, focus: 0, maxFocus: 0, combo: 0, score: 0, shards: 0,
    chapter: 1, room: 1, totalRooms: 1, roomType: "combat" as RoomType,
    roomLabel: "", enemiesLeft: 0, cooldowns: {},
    playerAffixes: [] as AffixInstance[],
    equipment: { weapon: null, armor: null, relic: null },
    bossActive: false, bossName: "", bossHp: 0, bossMaxHp: 0, bossPhase: 1, bossTitle: "",
    altarChoices: [] as AffixDef[], shopItems: [] as EquipDef[],
    stats: EMPTY_STATS,
    activeSkills: [null, null, null, null, null, null, null, null],
  };
}

export interface GameStoreState extends ReturnType<typeof emptyRun> {
  phase: GamePhase;
  transitionText: string;
  save: SaveData;
  paused: boolean;

  sync: (snap: EngineSnapshot) => void;
  setPhase: (p: GamePhase) => void;
  setTransition: (text: string) => void;
  setSave: (s: SaveData) => void;
  setPaused: (v: boolean) => void;
  startRun: () => void;
  restart: () => void;
  toTitle: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  phase: "title",
  transitionText: "",
  save: DEFAULT_SAVE,
  paused: false,
  ...emptyRun(),

  sync: (snap) =>
    set({
      hp: snap.hp, maxHp: snap.maxHp, focus: snap.focus, maxFocus: snap.maxFocus,
      combo: snap.combo, score: snap.score, shards: snap.shards,
      chapter: snap.chapter, room: snap.room, totalRooms: snap.totalRooms,
      roomType: snap.roomType, roomLabel: snap.roomLabel, enemiesLeft: snap.enemiesLeft,
      cooldowns: snap.cooldowns, playerAffixes: snap.playerAffixes,
      equipment: snap.equipment, bossActive: snap.bossActive, bossName: snap.bossName,
      bossHp: snap.bossHp, bossMaxHp: snap.bossMaxHp, bossPhase: snap.bossPhase,
      bossTitle: snap.bossTitle, altarChoices: snap.altarChoices, shopItems: snap.shopItems,
      stats: snap.stats, activeSkills: snap.activeSkills,
    }),

  setPhase: (p) => set({ phase: p, paused: false }),
  setTransition: (text) => set({ transitionText: text }),
  setSave: (s) => set({ save: s }),
  setPaused: (v) => set({ paused: v }),

  startRun: () => set({ phase: "runIntro", paused: false, ...emptyRun() }),
  restart: () => set({ paused: false, ...emptyRun() }),
  toTitle: () => set({ phase: "title", paused: false, ...emptyRun() }),
}));
