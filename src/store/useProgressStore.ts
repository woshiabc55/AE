import { create } from 'zustand';
import type { LanguageCode, ProgressRecord, StudyDay } from '@/types';
import * as progressRepo from '@/db/progressRepo';
import * as studyDayRepo from '@/db/studyDayRepo';
import { computeStreak, todayStr } from '@/lib/date';

interface ProgressState {
  records: ProgressRecord[];
  studyDays: StudyDay[];
  loaded: boolean;
  load: (userId: string) => Promise<void>;
  completeLesson: (
    userId: string,
    lesson: { id: string; courseId: string; language: LanguageCode },
    accuracy: number,
    xp: number,
    minutes: number,
  ) => Promise<void>;
  // 统计派生
  stats: (userId: string) => {
    completed: number;
    xpTotal: number;
    minutesTotal: number;
    streak: number;
    byLanguage: Record<LanguageCode, { completed: number; total: number }>;
  };
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  records: [],
  studyDays: [],
  loaded: false,

  load: async (userId) => {
    const [records, studyDays] = await Promise.all([
      progressRepo.listProgressByUser(userId),
      studyDayRepo.listStudyDays(userId),
    ]);
    set({ records, studyDays, loaded: true });
  },

  completeLesson: async (userId, lesson, accuracy, xp, minutes) => {
    const existing = get().records.find((r) => r.lessonId === lesson.id);
    const prevXp = existing?.xpEarned ?? 0;
    const rec: ProgressRecord = {
      id: `${userId}-${lesson.id}`,
      userId,
      lessonId: lesson.id,
      courseId: lesson.courseId,
      language: lesson.language,
      status: 'completed',
      accuracy: Math.max(accuracy, existing?.accuracy ?? 0),
      xpEarned: Math.max(xp, prevXp),
      spentMinutes: (existing?.spentMinutes ?? 0) + minutes,
      lastStudiedAt: Date.now(),
    };
    await progressRepo.putProgress(rec);
    await studyDayRepo.addStudySession(userId, minutes, xp, 1);

    const [records, studyDays] = await Promise.all([
      progressRepo.listProgressByUser(userId),
      studyDayRepo.listStudyDays(userId),
    ]);
    set({ records, studyDays });
  },

  stats: (userId) => {
    const { records, studyDays } = get();
    const completed = records.filter((r) => r.status === 'completed').length;
    const xpTotal = records.reduce((s, r) => s + r.xpEarned, 0);
    const minutesTotal = studyDays.reduce((s, d) => s + d.minutes, 0);
    const dateSet = new Set(studyDays.map((d) => d.date));
    const streak = computeStreak(dateSet);

    const byLanguage: Record<LanguageCode, { completed: number; total: number }> = {
      en: { completed: 0, total: 0 },
      ja: { completed: 0, total: 0 },
      ko: { completed: 0, total: 0 },
    };
    for (const r of records) {
      if (r.status === 'completed') byLanguage[r.language].completed += 1;
    }
    void userId;
    void todayStr;
    return { completed, xpTotal, minutesTotal, streak, byLanguage };
  },
}));
