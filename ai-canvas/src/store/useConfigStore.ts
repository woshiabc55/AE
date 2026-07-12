// AI 配置状态
import { create } from 'zustand';
import type { AIConfig } from '@/types';
import { FREE_PROXIES } from '@/ai/proxies';

const STORAGE_KEY = 'ai-flowmind-config';

function loadConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultConfig(), ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return defaultConfig();
}

function defaultConfig(): AIConfig {
  const p = FREE_PROXIES[0];
  return {
    baseUrl: p.baseUrl,
    apiKey: p.apiKey,
    model: p.model,
    temperature: 0.6,
    useCustomConfig: false,
    proxyIndex: 0,
  };
}

interface ConfigState extends AIConfig {
  set: (patch: Partial<AIConfig>) => void;
  useProxy: (index: number) => void;
  reset: () => void;
  persist: () => void;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  ...loadConfig(),
  set: (patch) => {
    set(patch);
    get().persist();
  },
  useProxy: (index) => {
    const p = FREE_PROXIES[index];
    if (!p) return;
    set({
      baseUrl: p.baseUrl,
      apiKey: p.apiKey,
      model: p.model,
      proxyIndex: index,
      useCustomConfig: false,
    });
    get().persist();
  },
  reset: () => {
    const d = defaultConfig();
    set(d);
    get().persist();
  },
  persist: () => {
    const { set: _s, useProxy: _u, reset: _r, persist: _p, ...rest } = get();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
    } catch {
      /* ignore */
    }
  },
}));
