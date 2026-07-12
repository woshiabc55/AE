// IndexedDB 封装 - 存档管理
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Archive } from '@/types';

interface FlowMindDB extends DBSchema {
  archives: {
    key: string;
    value: Archive;
    indexes: { 'by-updatedAt': number };
  };
}

let dbPromise: Promise<IDBPDatabase<FlowMindDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<FlowMindDB>('ai-flowmind-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('archives')) {
          const store = db.createObjectStore('archives', { keyPath: 'id' });
          store.createIndex('by-updatedAt', 'updatedAt');
        }
      },
    });
  }
  return dbPromise;
}

export async function archivePut(archive: Archive): Promise<void> {
  const db = await getDB();
  await db.put('archives', archive);
}

export async function archiveGet(id: string): Promise<Archive | undefined> {
  const db = await getDB();
  return db.get('archives', id);
}

export async function archiveDelete(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('archives', id);
}

export async function archiveList(): Promise<Archive[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex('archives', 'by-updatedAt');
  return all.reverse(); // 最新在前
}

export async function archiveClear(): Promise<void> {
  const db = await getDB();
  await db.clear('archives');
}
