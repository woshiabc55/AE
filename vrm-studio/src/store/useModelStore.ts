import { create } from "zustand";
import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import { vrmLoader } from "@/engine/VRMLoader";
import { boneController } from "@/engine/BoneController";
import { expressionController } from "@/engine/ExpressionController";
import { animationDriver } from "@/engine/AnimationDriver";
import { bvhRetargeter } from "@/engine/BVHRetargeter";
import type { ModelMeta, PoseData } from "@/types";
import { detectModelFormat } from "@/utils/file";

interface ModelState {
  modelRoot: THREE.Group | null;
  vrm: VRM | null;
  meta: ModelMeta | null;
  isVRM: boolean;
  loading: boolean;
  error: string | null;

  loadModelFromFile: (file: File) => Promise<void>;
  clearModel: () => void;
}

export const useModelStore = create<ModelState>((set) => ({
  modelRoot: null,
  vrm: null,
  meta: null,
  isVRM: false,
  loading: false,
  error: null,

  loadModelFromFile: async (file: File) => {
    const format = detectModelFormat(file.name);
    if (!format) {
      set({ error: `不支持的文件格式：${file.name}` });
      return;
    }
    set({ loading: true, error: null });
    try {
      // 清理旧模型
      animationDriver.stop();
      bvhRetargeter.clear();

      const result = await vrmLoader.loadFromFile(file, format);
      boneController.setModel(result.root, result.vrm);
      expressionController.setModel(result.vrm);

      set({
        modelRoot: result.root,
        vrm: result.vrm,
        meta: result.meta,
        isVRM: result.isVRM,
        loading: false,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      set({ loading: false, error: `模型加载失败：${msg}` });
    }
  },

  clearModel: () => {
    animationDriver.stop();
    bvhRetargeter.clear();
    boneController.clear();
    expressionController.clear();
    set({ modelRoot: null, vrm: null, meta: null, isVRM: false, error: null });
  },
}));

/** 获取当前模型姿态（骨骼 + 表情） */
export function captureCurrentPose(): PoseData {
  return {
    boneRotations: boneController.captureCurrentRotations(),
    expressionValues: expressionController.captureCurrentValues(),
  };
}

export { boneController, expressionController, animationDriver, bvhRetargeter };
