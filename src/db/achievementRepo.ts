import type { UnlockedAchievement } from '@/types';
import { getDB } from './database';

function aid(userId: string, achievementId: string): string {
  return `${userId}-${achievementId}`;
}

export async function listUnlocked(userId: string): Promise<UnlockedAchievement[]> {
  const db = await getDB();
  return db.getAllFromIndex('achievements', 'by_user', userId);
}

export async function unlock(userId: string, achievementId: string): Promise<void> {
  const db = await getDB();
  const id = aid(userId, achievementId);
  const existing = await db.get('achievements', id);
  if (existing) return;
  await db.put('achievements', { id, userId, achievementId, unlockedAt: Date.now() });
}
