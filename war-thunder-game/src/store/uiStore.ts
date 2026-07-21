// src/store/uiStore.ts
// UI 状态：当前页面、菜单开关
import { create } from 'zustand';

type Page = 'hangar' | 'techtree' | 'battle' | 'results' | 'settings' | 'menu';

interface UIState {
  page: Page;
  goto: (p: Page) => void;
  showTechTreeFor: string | null;
  openTechTree: (nation: string) => void;
  closeTechTree: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  page: 'menu',
  goto: (p) => set({ page: p }),
  showTechTreeFor: null,
  openTechTree: (nation) => set({ showTechTreeFor: nation, page: 'techtree' }),
  closeTechTree: () => set({ showTechTreeFor: null, page: 'hangar' }),
}));
