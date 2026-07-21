import type { SaveRecord } from "@/types";
import { loadSave, writeSave, DEFAULT_SAVE } from "./database";

export async function getSave(): Promise<SaveRecord> {
  const s = await loadSave();
  return s ?? { ...DEFAULT_SAVE };
}

export async function saveProgress(record: SaveRecord): Promise<void> {
  await writeSave(record);
}

// 标记某夜晚通关
export async function markNightComplete(night: number): Promise<SaveRecord> {
  const cur = await getSave();
  const completed = cur.nightsCompleted.includes(night)
    ? cur.nightsCompleted
    : [...cur.nightsCompleted, night];
  const highestNight = Math.max(cur.highestNight, Math.min(night + 1, 7));
  const updated: SaveRecord = { ...cur, nightsCompleted: completed, highestNight };
  await saveProgress(updated);
  return updated;
}

export async function updateSettings(settings: SaveRecord["settings"]): Promise<SaveRecord> {
  const cur = await getSave();
  const updated = { ...cur, settings };
  await saveProgress(updated);
  return updated;
}

export async function updateCustomConfig(config: SaveRecord["customConfig"]): Promise<SaveRecord> {
  const cur = await getSave();
  const updated = { ...cur, customConfig: config };
  await saveProgress(updated);
  return updated;
}
