import { create } from 'zustand';
import type { Achievement, UnlockedAchievement } from '@/types';
import { ACHIEVEMENTS } from '@/data/achievements';
import * as achRepo from '@/db/achievementRepo';

interface AchievementState {
  unlocked: UnlockedAchievement[];
  newlyUnlocked: Achievement | null; // 刚解锁待提示
  loaded: boolean;
  load: (userId: string) => Promise<void>;
  // 检查并解锁：传入当前指标值
  checkAndUnlock: (
    userId: string,
    metrics: {
      lessonsCompleted: number;
      streakDays: number;
      xpTotal: number;
      languagesStudied: number;
      minutesTotal: number;
    },
  ) => Promise<Achievement[]>;
  dismissNew: () => void;
}

export const useAchievementStore = create<AchievementState>((set, get) => ({
  unlocked: [],
  newlyUnlocked: null,
  loaded: false,

  load: async (userId) => {
    const unlocked = await achRepo.listUnlocked(userId);
    set({ unlocked, loaded: true });
  },

  checkAndUnlock: async (userId, metrics) => {
    const unlockedIds = new Set(get().unlocked.map((u) => u.achievementId));
    const newly: Achievement[] = [];
    for (const a of ACHIEVEMENTS) {
      if (unlockedIds.has(a.id)) continue;
      if (metrics[a.metric] >= a.goal) {
        await achRepo.unlock(userId, a.id);
        newly.push(a);
      }
    }
    if (newly.length > 0) {
      const all = await achRepo.listUnlocked(userId);
      set({ unlocked: all, newlyUnlocked: newly[0] });
    }
    return newly;
  },

  dismissNew: () => set({ newlyUnlocked: null }),
}));

export function isUnlocked(unlocked: UnlockedAchievement[], achievementId: string): boolean {
  return unlocked.some((u) => u.achievementId === achievementId);
}
