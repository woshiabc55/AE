import { create } from "zustand";
import type { AILevels, GameSettings, SaveRecord } from "@/types";
import { DEFAULT_SAVE } from "@/db/database";
import {
  getSave,
  markNightComplete,
  updateSettings,
  updateCustomConfig,
} from "@/db/saveRepo";

interface SaveStore {
  record: SaveRecord;
  loaded: boolean;
  load: () => Promise<void>;
  completeNight: (night: number) => Promise<void>;
  setSettings: (settings: GameSettings) => Promise<void>;
  setCustomConfig: (config: AILevels) => Promise<void>;
}

export const useSaveStore = create<SaveStore>((set) => ({
  record: DEFAULT_SAVE,
  loaded: false,
  load: async () => {
    const rec = await getSave();
    set({ record: rec, loaded: true });
  },
  completeNight: async (night) => {
    const updated = await markNightComplete(night);
    set({ record: updated });
  },
  setSettings: async (settings) => {
    const updated = await updateSettings(settings);
    set({ record: updated });
  },
  setCustomConfig: async (config) => {
    const updated = await updateCustomConfig(config);
    set({ record: updated });
  },
}));
