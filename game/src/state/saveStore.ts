// 存档 store —— 最佳通关时间/击杀，持久化
import { create } from "zustand";
import type { SaveData } from "@/types";

const STORAGE_KEY = "pixel_strike_save";

const EMPTY: SaveData = {
  bestTime: {},
  bestKills: {},
  settings: { sensitivity: 0.0028, pixelSize: 3, sound: true },
};

function load(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...EMPTY };
}

function save(data: SaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

interface SaveStore {
  bestTime: Record<string, number>;
  bestKills: Record<string, number>;
  /** 提交一局成绩，返回是否破纪录 */
  submit: (level: string, time: number, kills: number) => { newBestTime: boolean; newBestKills: boolean };
}

export const useSave = create<SaveStore>((set, get) => {
  const data = load();
  return {
    bestTime: data.bestTime,
    bestKills: data.bestKills,
    submit: (level, time, kills) => {
      const prev = get();
      const oldTime = prev.bestTime[level];
      const oldKills = prev.bestKills[level];
      const newBestTime = oldTime === undefined || time < oldTime;
      const newBestKills = oldKills === undefined || kills > oldKills;
      const next: SaveData = {
        bestTime: { ...prev.bestTime, [level]: newBestTime ? time : oldTime },
        bestKills: { ...prev.bestKills, [level]: newBestKills ? kills : oldKills },
        settings: { sensitivity: 0.0028, pixelSize: 3, sound: true },
      };
      save(next);
      set({ bestTime: next.bestTime, bestKills: next.bestKills });
      return { newBestTime, newBestKills };
    },
  };
});
