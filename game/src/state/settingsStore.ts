// 设置 store —— 灵敏度/像素大小/音效，持久化到 localStorage
import { create } from "zustand";
import type { Settings } from "@/types";
import { sound } from "@/data/sound";

const STORAGE_KEY = "pixel_strike_settings";

const DEFAULT: Settings = {
  sensitivity: 0.0028,
  pixelSize: 3,
  sound: true,
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...DEFAULT };
}

function save(s: Settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

interface SettingsStore extends Settings {
  setSensitivity: (v: number) => void;
  setPixelSize: (v: number) => void;
  setSound: (v: boolean) => void;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  ...load(),
  setSensitivity: (v) => {
    set({ sensitivity: v });
    save(get());
  },
  setPixelSize: (v) => {
    set({ pixelSize: v });
    save(get());
  },
  setSound: (v) => {
    set({ sound: v });
    sound.setEnabled(v);
    save(get());
  },
}));

// 初始化音效开关
sound.setEnabled(useSettings.getState().sound);
