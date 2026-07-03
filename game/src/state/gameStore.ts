// 游戏场景 + HUD 状态机
import { create } from "zustand";
import type { SceneState, WeaponId, RunStats } from "@/types";
import { WEAPONS } from "@/data/weapons";

export interface HudState {
  hp: number;
  armor: number;
  weapon: WeaponId;
  weaponName: string;
  magAmmo: number;
  ammo: number;
  kills: number;
  totalEnemies: number;
  enemiesLeft: number;
  reloading: boolean;
}

interface GameStore {
  scene: SceneState;
  levelIndex: number;
  levelName: string;
  levelSubtitle: string;
  levelCount: number;
  hud: HudState;
  result: RunStats | null;
  /** 是否破纪录 */
  record: { time: boolean; kills: boolean };
  /** 指针是否锁定（战斗中） */
  locked: boolean;

  gotoMenu: () => void;
  startLevel: (index: number, name: string, subtitle: string, totalEnemies: number) => void;
  setScene: (s: SceneState) => void;
  setLocked: (v: boolean) => void;
  setHud: (h: Partial<HudState>) => void;
  finishRun: (stats: RunStats, record: { time: boolean; kills: boolean }, scene: SceneState) => void;
  nextLevel: () => void;
  reset: () => void;
  /** 从主菜单开启某关（仅置位 levelIndex + LOADING，实际加载由 GameCanvas 接管） */
  beginRun: (index: number) => void;
  /** 退出到主菜单 */
  exitToMenu: () => void;
}

const DEFAULT_HUD: HudState = {
  hp: 100,
  armor: 0,
  weapon: "pistol",
  weaponName: WEAPONS.pistol.name,
  magAmmo: 12,
  ammo: 48,
  kills: 0,
  totalEnemies: 0,
  enemiesLeft: 0,
  reloading: false,
};

export const useGame = create<GameStore>((set) => ({
  scene: "MENU",
  levelIndex: 0,
  levelName: "",
  levelSubtitle: "",
  levelCount: 0,
  hud: { ...DEFAULT_HUD },
  result: null,
  record: { time: false, kills: false },
  locked: false,

  gotoMenu: () => set({ scene: "MENU" }),

  startLevel: (index, name, subtitle, totalEnemies) =>
    set({
      scene: "LOADING",
      levelIndex: index,
      levelName: name,
      levelSubtitle: subtitle,
      levelCount: 0,
      hud: { ...DEFAULT_HUD, totalEnemies, enemiesLeft: totalEnemies },
      result: null,
      record: { time: false, kills: false },
    }),

  setScene: (s) => set({ scene: s }),

  setLocked: (v) => set({ locked: v }),

  setHud: (h) => set((state) => ({ hud: { ...state.hud, ...h } })),

  finishRun: (stats, record, scene) =>
    set({ scene, result: stats, record }),

  nextLevel: () =>
    set((state) => ({ levelIndex: state.levelIndex + 1, scene: "LOADING" })),

  reset: () => set({ scene: "MENU", result: null, hud: { ...DEFAULT_HUD } }),

  beginRun: (index) => set({ levelIndex: index, scene: "LOADING", result: null }),

  exitToMenu: () => set({ scene: "MENU", locked: false, result: null }),
}));
