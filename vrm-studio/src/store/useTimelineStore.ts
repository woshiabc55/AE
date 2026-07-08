import { create } from "zustand";
import type { Keyframe, TimelineConfig, InterpolationMode } from "@/types";
import { uuid } from "@/utils/math";
import { usePoseStore } from "./usePoseStore";
import { PoseSerializer } from "@/engine/PoseSerializer";
import { boneController, expressionController, animationDriver } from "./useModelStore";

interface TimelineState {
  keyframes: Keyframe[];
  config: TimelineConfig;
  isPlaying: boolean;
  /** 当前归一化播放进度 0~1 */
  progress: number;

  addKeyframe: (time?: number, interpolation?: InterpolationMode) => string;
  updateKeyframe: (id: string, patch: Partial<Keyframe>) => void;
  removeKeyframe: (id: string) => void;
  clearKeyframes: () => void;

  setConfig: (patch: Partial<TimelineConfig>) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  seek: (progress: number) => void;
  setProgress: (progress: number) => void;

  /** 根据当前进度在关键帧间插值并应用姿态 */
  applyAtProgress: (progress: number) => void;
}

const DEFAULT_CONFIG: TimelineConfig = {
  duration: 5,
  fps: 30,
  loop: true,
  speed: 1,
};

export const useTimelineStore = create<TimelineState>((set, get) => ({
  keyframes: [],
  config: DEFAULT_CONFIG,
  isPlaying: false,
  progress: 0,

  addKeyframe: (time, interpolation = "linear") => {
    const state = get();
    const t = time ?? state.progress;
    const pose = PoseSerializer.capture(boneController, expressionController);
    const kf: Keyframe = {
      id: uuid(),
      time: Math.max(0, Math.min(1, t)),
      pose,
      interpolation,
    };
    const next = [...state.keyframes, kf].sort((a, b) => a.time - b.time);
    set({ keyframes: next });
    return kf.id;
  },

  updateKeyframe: (id, patch) => {
    set((state) => ({
      keyframes: state.keyframes
        .map((kf) => (kf.id === id ? { ...kf, ...patch } : kf))
        .sort((a, b) => a.time - b.time),
    }));
  },

  removeKeyframe: (id) => {
    set((state) => ({ keyframes: state.keyframes.filter((kf) => kf.id !== id) }));
  },

  clearKeyframes: () => set({ keyframes: [] }),

  setConfig: (patch) => set((state) => ({ config: { ...state.config, ...patch } })),

  play: () => {
    if (get().keyframes.length === 0) return;
    set({ isPlaying: true });
  },
  pause: () => set({ isPlaying: false }),
  stop: () => {
    animationDriver.stop();
    set({ isPlaying: false, progress: 0 });
    get().applyAtProgress(0);
  },
  seek: (progress) => {
    set({ progress });
    get().applyAtProgress(progress);
  },
  setProgress: (progress) => set({ progress }),

  applyAtProgress: (progress) => {
    const { keyframes } = get();
    if (keyframes.length === 0) return;
    const p = Math.max(0, Math.min(1, progress));

    if (keyframes.length === 1) {
      PoseSerializer.apply(keyframes[0].pose, boneController, expressionController);
      usePoseStore.getState().applyPose(keyframes[0].pose);
      return;
    }

    // 找到前后两个关键帧
    let before = keyframes[0];
    let after = keyframes[keyframes.length - 1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (p >= keyframes[i].time && p <= keyframes[i + 1].time) {
        before = keyframes[i];
        after = keyframes[i + 1];
        break;
      }
    }
    const span = after.time - before.time || 1;
    const localT = (p - before.time) / span;
    const blended = boneController.blendPoses(before.pose, after.pose, localT);
    PoseSerializer.apply(blended, boneController, expressionController);
    usePoseStore.getState().applyPose(blended);
  },
}));
