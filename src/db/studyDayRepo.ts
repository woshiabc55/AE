import type { StudyDay } from '@/types';
import { getDB } from './database';
import { todayStr } from '@/lib/date';

function sid(userId: string, date: string): string {
  return `${userId}-${date}`;
}

export async function getStudyDay(userId: string, date: string): Promise<StudyDay | undefined> {
  const db = await getDB();
  return db.get('studyDays', sid(userId, date));
}

export async function listStudyDays(userId: string): Promise<StudyDay[]> {
  const db = await getDB();
  return db.getAllFromIndex('studyDays', 'by_user', userId);
}

export async function addStudySession(userId: string, minutes: number, xp: number, lessonsCompleted = 0): Promise<void> {
  const db = await getDB();
  const date = todayStr();
  const id = sid(userId, date);
  const existing = await db.get('studyDays', id);
  const next: StudyDay = {
    id,
    userId,
    date,
    minutes: (existing?.minutes ?? 0) + minutes,
    xp: (existing?.xp ?? 0) + xp,
    lessonsCompleted: (existing?.lessonsCompleted ?? 0) + lessonsCompleted,
  };
  await db.put('studyDays', next);
}
