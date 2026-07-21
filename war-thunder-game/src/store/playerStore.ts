// src/store/playerStore.ts
// 玩家进度存储

import { create } from 'zustand';
import { get as idbGet, set as idbSet } from 'idb-keyval';
import { VEHICLES_DB } from '../data/vehicles';
import { calcMatchRewards } from '@engine/progression';
import { MatchStats } from '@engine/types';

export interface PlayerState {
  silver: number;
  gold: number;
  // 每辆载具的研发进度
  rp: Record<string, number>;
  // 已拥有载具
  ownedVehicles: string[];
  // 当前选中载具
  selectedVehicle: string;
  // 已研究未购买
  researchedNotPurchased: string[];
  loaded: boolean;
  // 设置
  settings: {
    mouseSensitivity: number;
    masterVolume: number;
    showDamageOverlay: boolean;
  };
}

interface PlayerActions {
  load: () => Promise<void>;
  save: () => Promise<void>;
  addRP: (vehicleId: string, amount: number) => void;
  researchVehicle: (vehicleId: string) => boolean;
  purchaseVehicle: (vehicleId: string) => boolean;
  selectVehicle: (vehicleId: string) => void;
  applyMatchRewards: (stats: MatchStats, win: boolean, draw: boolean, playerBR: number) => void;
  updateSettings: (s: Partial<PlayerState['settings']>) => void;
}

const STORAGE_KEY = 'warthunder_player_v1';

const DEFAULT_STATE: PlayerState = {
  silver: 50000,
  gold: 0,
  rp: {},
  ownedVehicles: ['bt_7'],
  selectedVehicle: 'bt_7',
  researchedNotPurchased: [],
  loaded: false,
  settings: {
    mouseSensitivity: 1,
    masterVolume: 0.7,
    showDamageOverlay: true,
  },
};

export const usePlayerStore = create<PlayerState & PlayerActions>((set, get) => ({
  ...DEFAULT_STATE,

  load: async () => {
    try {
      const data = await idbGet<PlayerState>(STORAGE_KEY);
      if (data) {
        set({ ...data, loaded: true });
      } else {
        set({ loaded: true });
      }
    } catch {
      set({ loaded: true });
    }
  },

  save: async () => {
    const s = get();
    const toSave: PlayerState = {
      silver: s.silver,
      gold: s.gold,
      rp: s.rp,
      ownedVehicles: s.ownedVehicles,
      selectedVehicle: s.selectedVehicle,
      researchedNotPurchased: s.researchedNotPurchased,
      loaded: true,
      settings: s.settings,
    };
    await idbSet(STORAGE_KEY, toSave);
  },

  addRP: (vehicleId, amount) => {
    set(state => ({
      rp: { ...state.rp, [vehicleId]: (state.rp[vehicleId] ?? 0) + amount },
    }));
    // 检查是否研发完成
    const cur = get().rp[vehicleId] ?? 0;
    const def = VEHICLES_DB[vehicleId];
    if (def && cur >= def.rpCost && !get().researchedNotPurchased.includes(vehicleId) && !get().ownedVehicles.includes(vehicleId)) {
      set(state => ({
        researchedNotPurchased: [...state.researchedNotPurchased, vehicleId],
      }));
    }
  },

  researchVehicle: (vehicleId) => {
    const state = get();
    const def = VEHICLES_DB[vehicleId];
    if (!def) return false;
    const cur = state.rp[vehicleId] ?? 0;
    if (cur < def.rpCost) return false;
    if (state.ownedVehicles.includes(vehicleId) || state.researchedNotPurchased.includes(vehicleId)) return false;
    set({ researchedNotPurchased: [...state.researchedNotPurchased, vehicleId] });
    return true;
  },

  purchaseVehicle: (vehicleId) => {
    const state = get();
    const def = VEHICLES_DB[vehicleId];
    if (!def) return false;
    if (!state.researchedNotPurchased.includes(vehicleId)) return false;
    if (state.silver < def.cost) return false;
    set({
      silver: state.silver - def.cost,
      ownedVehicles: [...state.ownedVehicles, vehicleId],
      researchedNotPurchased: state.researchedNotPurchased.filter(v => v !== vehicleId),
    });
    return true;
  },

  selectVehicle: (vehicleId) => {
    if (get().ownedVehicles.includes(vehicleId)) {
      set({ selectedVehicle: vehicleId });
    }
  },

  applyMatchRewards: (stats, win, draw, playerBR) => {
    const result = calcMatchRewards(stats, win, draw, playerBR);
    set(state => ({
      silver: state.silver + result.rewards.sl,
    }));
    // 当前载具获得 RP
    const selected = get().selectedVehicle;
    get().addRP(selected, result.rewards.rp);
  },

  updateSettings: (s) => {
    set(state => ({ settings: { ...state.settings, ...s } }));
  },
}));
