import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MAIDS } from '@/data/maids';
import { RECIPES } from '@/data/recipes';
import { DECORATIONS } from '@/data/decorations';
import type { MaidProfile, StatKey } from '@/types';
import type { Maid } from '@/types';

// 初始女仆档案：仅给玩家第一位女仆（小樱）
function buildInitialProfiles(): Record<string, MaidProfile> {
  const profiles: Record<string, MaidProfile> = {};
  MAIDS.slice(0, 1).forEach((m: Maid) => {
    profiles[m.id] = maidToProfile(m);
  });
  return profiles;
}

export function maidToProfile(m: Maid): MaidProfile {
  return {
    ...m,
    level: 1,
    exp: 0,
    affection: 0,
    unlockedStories: [],
    currentOutfit: { ...m.defaultOutfit },
    skills: { ...m.baseStats },
  };
}

export interface PlayerState {
  // 货币
  gold: number;
  sakuraCoins: number;
  reputation: number;
  // 时间
  day: number;
  timeSlot: 'morning' | 'noon' | 'evening';
  // 拥有
  ownedMaidIds: string[];
  activeMaidId: string | null;
  ownedDecorationIds: string[];
  unlockedRecipeIds: string[];
  // 女仆档案
  profiles: Record<string, MaidProfile>;
  // 统计
  totalServed: number;
  // actions
  earnGold: (n: number) => void;
  spendGold: (n: number) => boolean;
  earnSakura: (n: number) => void;
  spendSakura: (n: number) => boolean;
  addReputation: (n: number) => void;
  advanceTime: () => void;
  resetDay: () => void;
  setActiveMaid: (id: string) => void;
  recruitMaid: (id: string) => boolean;
  setOutfit: (maidId: string, slot: 'dress' | 'hair' | 'accessory', itemId: string) => void;
  upgradeSkill: (maidId: string, skill: StatKey) => boolean;
  addAffection: (maidId: string, n: number) => void;
  unlockStory: (maidId: string, storyId: string) => void;
  unlockRecipe: (recipeId: string) => boolean;
  buyDecoration: (decorationId: string) => boolean;
  addServed: (n: number) => void;
}

const initialProfiles = buildInitialProfiles();

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      gold: 200,
      sakuraCoins: 5,
      reputation: 50,
      day: 1,
      timeSlot: 'morning',
      ownedMaidIds: ['sakura'],
      activeMaidId: 'sakura',
      ownedDecorationIds: ['wood-table', 'sakura-wallpaper', 'oak-floor'],
      unlockedRecipeIds: RECIPES.filter(r => r.unlockCost === 0).map(r => r.id),
      profiles: initialProfiles,
      totalServed: 0,

      earnGold: (n) => set(s => ({ gold: s.gold + n })),
      spendGold: (n) => {
        const s = get();
        if (s.gold < n) return false;
        set({ gold: s.gold - n });
        return true;
      },
      earnSakura: (n) => set(s => ({ sakuraCoins: s.sakuraCoins + n })),
      spendSakura: (n) => {
        const s = get();
        if (s.sakuraCoins < n) return false;
        set({ sakuraCoins: s.sakuraCoins - n });
        return true;
      },
      addReputation: (n) => set(s => ({
        reputation: Math.max(0, Math.min(100, s.reputation + n)),
      })),
      advanceTime: () => set(s => {
        const order: PlayerState['timeSlot'][] = ['morning', 'noon', 'evening'];
        const idx = order.indexOf(s.timeSlot);
        if (idx === 2) {
          return { timeSlot: 'morning', day: s.day + 1 };
        }
        return { timeSlot: order[idx + 1] };
      }),
      resetDay: () => set(s => ({ timeSlot: 'morning', day: s.day + 1 })),
      setActiveMaid: (id) => set({ activeMaidId: id }),
      recruitMaid: (id) => {
        const s = get();
        if (s.ownedMaidIds.includes(id)) return false;
        const maid = MAIDS.find(m => m.id === id);
        if (!maid) return false;
        // 招募成本 = 100 樱花币
        if (s.sakuraCoins < 100) return false;
        set({
          sakuraCoins: s.sakuraCoins - 100,
          ownedMaidIds: [...s.ownedMaidIds, id],
          profiles: { ...s.profiles, [id]: maidToProfile(maid) },
        });
        return true;
      },
      setOutfit: (maidId, slot, itemId) => set(s => {
        const profile = s.profiles[maidId];
        if (!profile) return s;
        return {
          profiles: {
            ...s.profiles,
            [maidId]: {
              ...profile,
              currentOutfit: { ...profile.currentOutfit, [slot]: itemId },
            },
          },
        };
      }),
      upgradeSkill: (maidId, skill) => {
        const s = get();
        const profile = s.profiles[maidId];
        if (!profile) return false;
        const cost = 50 + (profile.skills[skill] - profile.baseStats[skill]) * 30;
        if (s.sakuraCoins < cost) return false;
        set({
          sakuraCoins: s.sakuraCoins - cost,
          profiles: {
            ...s.profiles,
            [maidId]: {
              ...profile,
              skills: { ...profile.skills, [skill]: profile.skills[skill] + 1 },
            },
          },
        });
        return true;
      },
      addAffection: (maidId, n) => set(s => {
        const profile = s.profiles[maidId];
        if (!profile) return s;
        return {
          profiles: {
            ...s.profiles,
            [maidId]: {
              ...profile,
              affection: Math.max(0, Math.min(100, profile.affection + n)),
            },
          },
        };
      }),
      unlockStory: (maidId, storyId) => set(s => {
        const profile = s.profiles[maidId];
        if (!profile || profile.unlockedStories.includes(storyId)) return s;
        return {
          profiles: {
            ...s.profiles,
            [maidId]: {
              ...profile,
              unlockedStories: [...profile.unlockedStories, storyId],
            },
          },
        };
      }),
      unlockRecipe: (recipeId) => {
        const s = get();
        if (s.unlockedRecipeIds.includes(recipeId)) return false;
        const recipe = RECIPES.find(r => r.id === recipeId);
        if (!recipe) return false;
        if (s.gold < recipe.unlockCost) return false;
        set({
          gold: s.gold - recipe.unlockCost,
          unlockedRecipeIds: [...s.unlockedRecipeIds, recipeId],
        });
        return true;
      },
      buyDecoration: (decorationId) => {
        const s = get();
        if (s.ownedDecorationIds.includes(decorationId)) return false;
        const deco = DECORATIONS.find(d => d.id === decorationId);
        if (!deco) return false;
        if (s.gold < deco.cost) return false;
        set({
          gold: s.gold - deco.cost,
          ownedDecorationIds: [...s.ownedDecorationIds, decorationId],
        });
        return true;
      },
      addServed: (n) => set(s => ({ totalServed: s.totalServed + n })),
    }),
    {
      name: 'maidcafe.player.v1',
    }
  )
);

// 派生：店铺氛围值（基于装饰）
export function calcAmbience(ownedDecorationIds: string[]): number {
  return ownedDecorationIds.reduce((sum, id) => {
    const d = DECORATIONS.find(x => x.id === id);
    return sum + (d?.ambience || 0);
  }, 0);
}

// 派生：解锁的菜品
export function getUnlockedRecipes(unlockedRecipeIds: string[]) {
  return RECIPES.filter(r => unlockedRecipeIds.includes(r.id));
}
