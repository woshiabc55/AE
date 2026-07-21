import { create } from "zustand";

interface UIStore {
  assetsPreloaded: boolean;
  preloadProgress: number; // 0-1
  setPreloadProgress: (p: number) => void;
  setAssetsPreloaded: (v: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  assetsPreloaded: false,
  preloadProgress: 0,
  setPreloadProgress: (p) => set({ preloadProgress: p }),
  setAssetsPreloaded: (v) => set({ assetsPreloaded: v }),
  settingsOpen: false,
  setSettingsOpen: (v) => set({ settingsOpen: v }),
}));
