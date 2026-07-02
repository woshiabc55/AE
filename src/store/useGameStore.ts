import { create } from "zustand";
import { storage, type GameSettings, type CareerStats } from "@/lib/storage";
import { OPERATORS, WEAPONS, type OperatorClass, type Team } from "@/game/operators";
import { MODES, type GameMode } from "@/game/modes";
import { type MapId } from "@/game/maps";
import { inventory } from "@/lib/inventory";

export type GameState = "menu" | "mode" | "operator" | "inventory" | "gunsmith" | "operations" | "shop" | "architecture" | "assets" | "playing" | "paused" | "matchEnd";

export interface TeammateInfo {
  id: number;
  op: OperatorClass;
  hp: number;
  maxHp: number;
  alive: boolean;
}

export interface MatchInfo {
  mode: GameMode;
  round: number;
  scoreAlpha: number;
  scoreBravo: number;
  ticketsAlpha: number;
  ticketsBravo: number;
  captureProgress: number; // -100..+100
  captureOwner: "alpha" | "bravo" | "neutral";
  phase: "prep" | "combat" | "roundOver" | "matchOver";
  phaseTimer: number;
  aliveAlpha: number; // 友军存活(含玩家)
  aliveBravo: number; // 敌军存活
  // 撤离模式
  lootValue: number;
  lootTarget: number;
  extractionActive: boolean;
  extractionProgress: number; // 0..3 秒
  inExtractionZone: boolean; // 玩家当前是否在撤离区内
  // 靶场模式
  rangeHits: number;
  rangeHeadshots: number;
  rangeShots: number;
  // 靶场计时挑战
  challengeActive: boolean;
  challengeRemaining: number; // 剩余秒
  challengeBest: number; // 最佳命中数
}

interface GameStore {
  gameState: GameState;
  settings: GameSettings;
  career: CareerStats;
  selectedOp: OperatorClass;
  selectedMode: GameMode;
  selectedMap: MapId;
  // 玩家实时状态
  hp: number;
  maxHp: number;
  armor: number;
  armorPoints: number; // 当前护甲值(可消耗)
  maxArmor: number; // 最大护甲值
  ammo: number;
  magSize: number;
  reserveAmmo: number;
  reloading: boolean;
  kills: number;
  deaths: number;
  alive: boolean;
  respawnTimer: number;
  sprinting: boolean;
  ads: boolean; // 右键瞄准中
  weaponName: string; // 当前武器名
  // 局内状态面板开关(Tab 键)
  showStatusPanel: boolean;
  // 受伤/命中反馈
  damageFlash: number;
  hitMarker: number; // 时间戳
  killMarker: number; // 时间戳
  aimingAtEnemy: boolean;
  // 队友快照
  teammates: TeammateInfo[];
  // 对局信息
  match: MatchInfo;
  // 小地图敌人可见点(世界坐标归一化)
  enemiesOnRadar: { x: number; z: number }[];
  teammatesOnRadar: { x: number; z: number }[];
  // 横幅/提示
  banner: string | null;
  matchWinner: Team | null;
  // 作弊模式（离线专用，~ 键切换）：开启后无限金币 + 解锁全部武器
  cheatMode: boolean;

  // actions
  setSettings: (s: Partial<GameSettings>) => void;
  selectOp: (op: OperatorClass) => void;
  selectMode: (m: GameMode) => void;
  selectMap: (m: MapId) => void;
  goTo: (s: GameState) => void;
  startMatch: (op: OperatorClass, mode: GameMode) => void;
  setPlayerStatus: (p: Partial<Pick<GameStore, "hp" | "maxHp" | "armor" | "armorPoints" | "maxArmor" | "ammo" | "magSize" | "reserveAmmo" | "reloading" | "kills" | "deaths" | "alive" | "respawnTimer" | "sprinting" | "ads" | "weaponName">>) => void;
  setDamageFlash: (v: number) => void;
  setHitMarker: (t: number) => void;
  setKillMarker: (t: number) => void;
  setAimingAtEnemy: (v: boolean) => void;
  setTeammates: (t: TeammateInfo[]) => void;
  setMatch: (m: MatchInfo) => void;
  setRadar: (enemies: { x: number; z: number }[], allies: { x: number; z: number }[]) => void;
  showBanner: (text: string, ms?: number) => void;
  decayDamageFlash: (dt: number) => void;
  endMatch: (winner: Team, kills: number, deaths: number) => void;
  pause: () => void;
  resume: () => void;
  setStatusPanel: (v: boolean) => void;
  toggleStatusPanel: () => void;
  setCheatMode: (v: boolean) => void;
  toggleCheatMode: () => void;
}

const freshMatch = (mode: GameMode): MatchInfo => {
  const def = MODES[mode];
  return {
    mode,
    round: 1,
    scoreAlpha: 0,
    scoreBravo: 0,
    ticketsAlpha: def.tickets,
    ticketsBravo: def.tickets,
    captureProgress: 0,
    captureOwner: "neutral",
    phase: "prep",
    phaseTimer: 3,
    aliveAlpha: 4,
    aliveBravo: 6,
    lootValue: 0,
    lootTarget: 100,
    extractionActive: false,
    extractionProgress: 0,
    inExtractionZone: false,
    rangeHits: 0,
    rangeHeadshots: 0,
    rangeShots: 0,
    challengeActive: false,
    challengeRemaining: 0,
    challengeBest: 0,
  };
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: "menu",
  settings: storage.loadSettings(),
  career: storage.loadCareer(),
  selectedOp: "assault",
  selectedMode: "capture",
  selectedMap: "alpha",
  hp: 100,
  maxHp: 100,
  armor: 0.25,
  armorPoints: 75,
  maxArmor: 75,
  ammo: 30,
  magSize: 30,
  reserveAmmo: 120,
  reloading: false,
  kills: 0,
  deaths: 0,
  alive: true,
  respawnTimer: 0,
  sprinting: false,
  ads: false,
  weaponName: "VK-12 突击步枪",
  showStatusPanel: false,
  damageFlash: 0,
  hitMarker: 0,
  killMarker: 0,
  aimingAtEnemy: false,
  teammates: [],
  match: freshMatch("capture"),
  enemiesOnRadar: [],
  teammatesOnRadar: [],
  banner: null,
  matchWinner: null,
  cheatMode: false,

  setSettings: (s) => {
    const next = { ...get().settings, ...s };
    storage.saveSettings(next);
    set({ settings: next });
  },
  selectOp: (op) => set({ selectedOp: op }),
  selectMode: (m) => set({ selectedMode: m }),
  selectMap: (m) => set({ selectedMap: m }),

  goTo: (s) => set({ gameState: s, banner: null }),

  startMatch: (op, mode) =>
    set({
      selectedOp: op,
      selectedMode: mode,
      gameState: "playing",
      kills: 0,
      deaths: 0,
      match: freshMatch(mode),
      banner: null,
      damageFlash: 0,
      matchWinner: null,
      weaponName: WEAPONS[inventory.equippedWeapon(op)].name,
    }),

  setPlayerStatus: (p) => set(p),
  setDamageFlash: (v) => set({ damageFlash: Math.max(0, Math.min(1, v)) }),
  setHitMarker: (t) => set({ hitMarker: t }),
  setKillMarker: (t) => set({ killMarker: t }),
  setAimingAtEnemy: (v) => {
    if (get().aimingAtEnemy !== v) set({ aimingAtEnemy: v });
  },
  setTeammates: (t) => set({ teammates: t }),
  setMatch: (m) => set({ match: m }),
  setRadar: (enemies, allies) =>
    set({ enemiesOnRadar: enemies, teammatesOnRadar: allies }),

  showBanner: (text, ms = 2400) => {
    set({ banner: text });
    setTimeout(() => {
      if (get().banner === text) set({ banner: null });
    }, ms);
  },
  decayDamageFlash: (dt) => {
    const k = Math.max(0, 1 - dt / 0.6);
    set({ damageFlash: get().damageFlash * k });
  },

  endMatch: (winner, kills, deaths) => {
    const c = get().career;
    const won = winner === "alpha";
    const next: CareerStats = {
      totalKills: c.totalKills + kills,
      totalDeaths: c.totalDeaths + deaths,
      matchesWon: c.matchesWon + (won ? 1 : 0),
      matchesPlayed: c.matchesPlayed + 1,
      bestRoundKills: Math.max(c.bestRoundKills, kills),
    };
    storage.saveCareer(next);
    set({ career: next, matchWinner: winner, gameState: "matchEnd" });
  },

  pause: () => {
    if (get().gameState === "playing") set({ gameState: "paused" });
  },
  resume: () => {
    if (get().gameState === "paused") set({ gameState: "playing" });
  },
  setStatusPanel: (v) => set({ showStatusPanel: v }),
  toggleStatusPanel: () => set((s) => ({ showStatusPanel: !s.showStatusPanel })),
  setCheatMode: (v) => set({ cheatMode: v }),
  toggleCheatMode: () => set((s) => ({ cheatMode: !s.cheatMode })),
}));

export { DEFAULT_SETTINGS } from "@/lib/storage";
