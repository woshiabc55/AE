import { create } from 'zustand'
import type { CliName, CliStatusMap, TerminalLine } from '@/types'

interface AppState {
  // CLI
  activeCli: CliName
  setActiveCli: (cli: CliName) => void

  cliStatus: CliStatusMap | null
  setCliStatus: (s: CliStatusMap) => void

  // 终端历史（按 CLI 分组）
  histories: Record<CliName, TerminalLine[]>
  appendHistory: (cli: CliName, line: TerminalLine) => void
  clearHistory: (cli: CliName) => void

  // 待插入到终端的命令模板
  pendingCommand: { cli: CliName; command: string; ts: number } | null
  injectCommand: (cli: CliName, command: string) => void
  consumePendingCommand: () => void

  // 通知
  toasts: { id: string; text: string; type: 'info' | 'success' | 'error' }[]
  pushToast: (text: string, type?: 'info' | 'success' | 'error') => void
  dismissToast: (id: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeCli: 'qwen',
  setActiveCli: (cli) => set({ activeCli: cli }),

  cliStatus: null,
  setCliStatus: (s) => set({ cliStatus: s }),

  histories: {
    qwen: [{ id: 'init', text: '⚡ qwen cli v1.0 · 输入命令开始对话', type: 'info' }],
    qoder: [{ id: 'init', text: '⚡ qoder cli v1.0 · 输入命令开始对话', type: 'info' }],
    trae: [{ id: 'init', text: '⚡ trae cli v1.0 · 输入命令开始对话', type: 'info' }],
  },
  appendHistory: (cli, line) =>
    set((state) => ({
      histories: {
        ...state.histories,
        [cli]: [...state.histories[cli], line].slice(-500),
      },
    })),
  clearHistory: (cli) =>
    set((state) => ({
      histories: {
        ...state.histories,
        [cli]: [{ id: 'init', text: '✨ 已清空', type: 'info' }],
      },
    })),

  pendingCommand: null,
  injectCommand: (cli, command) =>
    set({ pendingCommand: { cli, command, ts: Date.now() } }),
  consumePendingCommand: () => set({ pendingCommand: null }),

  toasts: [],
  pushToast: (text, type = 'info') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    set((s) => ({ toasts: [...s.toasts, { id, text, type }] }))
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 3500)
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
