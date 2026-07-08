import { openDB, type IDBPDatabase } from "idb";
import type { ProjectRecord } from "@/types";

const DB_NAME = "VRMStudio";
const DB_VERSION = 1;
const PROJECTS_STORE = "projects";

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
          const store = db.createObjectStore(PROJECTS_STORE, { keyPath: "id" });
          store.createIndex("by_updatedAt", "updatedAt");
          store.createIndex("by_name", "name");
        }
      },
    });
  }
  return dbPromise;
}
