import type { LanguageCode, ProgressRecord } from '@/types';
import { getDB } from './database';

function pid(userId: string, lessonId: string): string {
  return `${userId}-${lessonId}`;
}

export async function getProgress(userId: string, lessonId: string): Promise<ProgressRecord | undefined> {
  const db = await getDB();
  return db.get('progress', pid(userId, lessonId));
}

export async function listProgressByUser(userId: string): Promise<ProgressRecord[]> {
  const db = await getDB();
  return db.getAllFromIndex('progress', 'by_user', userId);
}

export async function putProgress(rec: ProgressRecord): Promise<void> {
  const db = await getDB();
  await db.put('progress', { ...rec, id: pid(rec.userId, rec.lessonId) });
}

export async function countCompletedByLanguage(userId: string): Promise<Record<LanguageCode, number>> {
  const all = await listProgressByUser(userId);
  const out: Record<LanguageCode, number> = { en: 0, ja: 0, ko: 0 };
  for (const r of all) {
    if (r.status === 'completed') out[r.language] += 1;
  }
  return out;
}

export async function languagesStudied(userId: string): Promise<number> {
  const all = await listProgressByUser(userId);
  const set = new Set<LanguageCode>();
  for (const r of all) set.add(r.language);
  return set.size;
}
