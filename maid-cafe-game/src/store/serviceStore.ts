import { create } from 'zustand';
import type { Customer } from '@/types';
import { generateCustomerBatch } from '@/data/customers';
import { getUnlockedRecipes, usePlayerStore } from './playerStore';
import { RECIPES } from '@/data/recipes';

// 当前营业时段的顾客队列与会话状态
export interface ServiceState {
  queue: Customer[];
  served: Customer[];
  sessionGold: number;
  sessionReputation: number;
  isRunning: boolean;
  generateBatch: (count: number) => void;
  popNext: () => Customer | undefined;
  completeOrder: (c: Customer, onTime: boolean, correct: boolean) => { gold: number; rep: number };
  endSession: () => void;
  resetSession: () => void;
}

export const useServiceStore = create<ServiceState>((set, get) => ({
  queue: [],
  served: [],
  sessionGold: 0,
  sessionReputation: 0,
  isRunning: false,

  generateBatch: (count) => {
    const unlocked = getUnlockedRecipes(usePlayerStore.getState().unlockedRecipeIds);
    const recipes = unlocked.length > 0 ? unlocked : RECIPES;
    const batch = generateCustomerBatch(count, recipes);
    set({ queue: batch, served: [], sessionGold: 0, sessionReputation: 0, isRunning: true });
  },

  popNext: () => {
    const q = get().queue;
    if (q.length === 0) return undefined;
    const [next, ...rest] = q;
    set({ queue: rest });
    return next;
  },

  completeOrder: (c, onTime, correct) => {
    const recipe = RECIPES.find(r => r.id === c.orderRecipeId);
    if (!recipe) return { gold: 0, rep: 0 };
    let gold = Math.round(recipe.price * c.tipMultiplier);
    let rep = 2;
    if (!onTime) { gold = Math.round(gold * 0.5); rep -= 3; }
    if (!correct) { gold = Math.round(gold * 0.3); rep -= 5; }
    gold = Math.max(0, gold);
    rep = Math.max(-8, rep);
    // 写入玩家存档
    usePlayerStore.getState().earnGold(gold);
    usePlayerStore.getState().addReputation(rep);
    usePlayerStore.getState().addServed(1);
    set(s => ({
      served: [...s.served, c],
      sessionGold: s.sessionGold + gold,
      sessionReputation: s.sessionReputation + rep,
    }));
    return { gold, rep };
  },

  endSession: () => set({ isRunning: false }),
  resetSession: () => set({ queue: [], served: [], sessionGold: 0, sessionReputation: 0, isRunning: false }),
}));
