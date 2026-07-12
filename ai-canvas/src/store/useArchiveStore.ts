// 存档状态
import { create } from 'zustand';
import type { Archive } from '@/types';
import { archiveList, archiveDelete, archivePut } from '@/db/database';
import { uid } from '@/lib/utils';

interface ArchiveState {
  list: Archive[];
  currentId: string | null;
  loading: boolean;

  refresh: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  save: (archive: Archive) => Promise<void>;
  create: (name: string) => Promise<Archive>;
  setCurrent: (id: string | null) => void;
}

export const useArchiveStore = create<ArchiveState>((set, get) => ({
  list: [],
  currentId: null,
  loading: false,

  refresh: async () => {
    set({ loading: true });
    try {
      const list = await archiveList();
      set({ list });
    } finally {
      set({ loading: false });
    }
  },

  remove: async (id) => {
    await archiveDelete(id);
    set((s) => ({
      list: s.list.filter((a) => a.id !== id),
      currentId: s.currentId === id ? null : s.currentId,
    }));
  },

  save: async (archive) => {
    const next: Archive = { ...archive, updatedAt: Date.now() };
    await archivePut(next);
    set((s) => {
      const others = s.list.filter((a) => a.id !== next.id);
      return { list: [next, ...others] };
    });
  },

  create: async (name) => {
    const now = Date.now();
    const archive: Archive = {
      id: uid('arc'),
      name: name || `未命名画布 ${new Date().toLocaleString('zh-CN')}`,
      createdAt: now,
      updatedAt: now,
      thumbnail: '',
      data: { nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 }, messages: [] },
    };
    await archivePut(archive);
    set((s) => ({ list: [archive, ...s.list], currentId: archive.id }));
    return archive;
  },

  setCurrent: (id) => set({ currentId: id }),
}));
