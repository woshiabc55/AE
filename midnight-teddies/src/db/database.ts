import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { SaveRecord } from "@/types";

interface MidnightDB extends DBSchema {
  saves: {
    key: string;
    value: SaveRecord;
  };
}

const DB_NAME = "MidnightTeddies";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<MidnightDB>> | null = null;

function getDB(): Promise<IDBPDatabase<MidnightDB>> {
  if (!dbPromise) {
    dbPromise = openDB<MidnightDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("saves")) {
          db.createObjectStore("saves", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise;
}

export async function loadSave(): Promise<SaveRecord | null> {
  const db = await getDB();
  return (await db.get("saves", "main")) ?? null;
}

export async function writeSave(rec: SaveRecord): Promise<void> {
  const db = await getDB();
  await db.put("saves", { ...rec, updatedAt: Date.now() });
}

export const DEFAULT_SAVE: SaveRecord = {
  id: "main",
  highestNight: 1,
  nightsCompleted: [],
  customConfig: { teddy: 0, bunny: 0, chickie: 0, foxy: 0 },
  settings: { masterVolume: 0.8, sfxVolume: 0.8, screenShake: true },
  updatedAt: 0,
};
