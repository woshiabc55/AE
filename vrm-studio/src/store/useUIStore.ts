import { create } from "zustand";
import type { EditorMode, SceneConfig, ExportSettings } from "@/types";

interface UIState {
  mode: EditorMode;
  sceneConfig: SceneConfig;
  exportSettings: ExportSettings;
  /** BVH 文件是否已加载 */
  bvhLoaded: boolean;
  bvhFileName: string | null;
  /** 当前预设动作 id */
  activePresetId: string | null;
  /** 导出进度（0~1，-1 表示未导出） */
  exportProgress: number;
  /** 提示信息 */
  toast: string | null;

  setMode: (mode: EditorMode) => void;
  setSceneConfig: (patch: Partial<SceneConfig>) => void;
  setExportSettings: (patch: Partial<ExportSettings>) => void;
  setBVHStatus: (loaded: boolean, fileName?: string | null) => void;
  setActivePreset: (id: string | null) => void;
  setExportProgress: (progress: number) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

const DEFAULT_SCENE: SceneConfig = {
  showGrid: true,
  showAxes: true,
  showBones: false,
  ambientIntensity: 0.4,
  mainLightIntensity: 1.2,
  fillLightIntensity: 0.5,
  backgroundColor: "#0a0a0f",
};

const DEFAULT_EXPORT: ExportSettings = {
  type: "png",
  resolution: "1080p",
  fps: 30,
  transparentBackground: false,
};

export const useUIStore = create<UIState>((set) => ({
  mode: "viewport",
  sceneConfig: DEFAULT_SCENE,
  exportSettings: DEFAULT_EXPORT,
  bvhLoaded: false,
  bvhFileName: null,
  activePresetId: null,
  exportProgress: -1,
  toast: null,

  setMode: (mode) => set({ mode }),
  setSceneConfig: (patch) => set((state) => ({ sceneConfig: { ...state.sceneConfig, ...patch } })),
  setExportSettings: (patch) =>
    set((state) => ({ exportSettings: { ...state.exportSettings, ...patch } })),
  setBVHStatus: (loaded, fileName = null) => set({ bvhLoaded: loaded, bvhFileName: fileName }),
  setActivePreset: (id) => set({ activePresetId: id }),
  setExportProgress: (progress) => set({ exportProgress: progress }),
  showToast: (msg) => set({ toast: msg }),
  clearToast: () => set({ toast: null }),
}));
