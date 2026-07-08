import { create } from "zustand";

export type LayoutMode = "split" | "code" | "blueprint";

export interface Toast {
  id: string;
  message: string;
  type: "info" | "success" | "error";
}

interface UIState {
  mode: LayoutMode;
  paletteOpen: boolean;
  inspectorOpen: boolean;
  aiBusy: boolean;
  aiProgress: string;
  toasts: Toast[];
  dirty: boolean;

  setMode: (m: LayoutMode) => void;
  togglePalette: () => void;
  setPalette: (open: boolean) => void;
  setInspector: (open: boolean) => void;
  setAiBusy: (busy: boolean, progress?: string) => void;
  setDirty: (d: boolean) => void;
  pushToast: (message: string, type?: Toast["type"]) => void;
  dismissToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  mode: "split",
  paletteOpen: true,
  inspectorOpen: false,
  aiBusy: false,
  aiProgress: "",
  toasts: [],
  dirty: false,

  setMode: (m) => set({ mode: m }),
  togglePalette: () => set((s) => ({ paletteOpen: !s.paletteOpen })),
  setPalette: (open) => set({ paletteOpen: open }),
  setInspector: (open) => set({ inspectorOpen: open }),
  setAiBusy: (busy, progress = "") => set({ aiBusy: busy, aiProgress: progress }),
  setDirty: (d) => set({ dirty: d }),
  pushToast: (message, type = "info") => {
    const id = Math.random().toString(36).slice(2, 8);
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 2600);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
