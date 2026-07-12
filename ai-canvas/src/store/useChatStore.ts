// 对话状态
import { create } from 'zustand';
import type { ChatMessage, ChatMode, AICommand, CommandResult } from '@/types';
import { uid } from '@/lib/utils';

interface ChatState {
  messages: ChatMessage[];
  mode: ChatMode;
  loading: boolean;
  abortController: AbortController | null;

  setMode: (mode: ChatMode) => void;
  addUserMessage: (content: string) => string;
  addAssistantPlaceholder: () => string;
  updateAssistantMessage: (id: string, patch: Partial<ChatMessage>) => void;
  appendAssistantChunk: (id: string, chunk: string) => void;
  setCommands: (id: string, commands: AICommand[], results: CommandResult[]) => void;
  setError: (id: string, error: string) => void;
  setLoading: (loading: boolean) => void;
  setAbort: (ac: AbortController | null) => void;
  stop: () => void;
  clear: () => void;
  setMessages: (msgs: ChatMessage[]) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [
    {
      id: 'welcome',
      role: 'assistant',
      content:
        '你好，我是 AI FlowMind 助手。试试对我说：\n\n• 「生成一个用户登录流程图」\n• 「在画布上加一个判断节点：是否VIP」\n• 「分析当前画布并给出优化建议」\n\n四种模式可用：操作 / 问答 / 生成 / 分析。',
      timestamp: Date.now(),
    },
  ],
  mode: 'generate',
  loading: false,
  abortController: null,

  setMode: (mode) => set({ mode }),
  addUserMessage: (content) => {
    const id = uid('m');
    const msg: ChatMessage = {
      id,
      role: 'user',
      content,
      timestamp: Date.now(),
      mode: get().mode,
    };
    set((s) => ({ messages: [...s.messages, msg] }));
    return id;
  },
  addAssistantPlaceholder: () => {
    const id = uid('m');
    const msg: ChatMessage = {
      id,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      mode: get().mode,
      pending: true,
    };
    set((s) => ({ messages: [...s.messages, msg] }));
    return id;
  },
  updateAssistantMessage: (id, patch) => {
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  },
  appendAssistantChunk: (id, chunk) => {
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, content: m.content + chunk } : m
      ),
    }));
  },
  setCommands: (id, commands, results) => {
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, commands, results, pending: false } : m
      ),
    }));
  },
  setError: (id, error) => {
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, error, pending: false } : m
      ),
    }));
  },
  setLoading: (loading) => set({ loading }),
  setAbort: (ac) => set({ abortController: ac }),
  stop: () => {
    const ac = get().abortController;
    if (ac) ac.abort();
    set({ loading: false, abortController: null });
  },
  clear: () => set({ messages: [] }),
  setMessages: (msgs) => set({ messages: msgs }),
}));
