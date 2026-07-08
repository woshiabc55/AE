import { create } from "zustand";
import * as THREE from "three";
import { boneController, expressionController } from "./useModelStore";
import { valueToQuat, quatToEulerDeg } from "@/utils/math";
import type { BoneTreeNode, ExpressionValueMap, PoseData } from "@/types";

interface PoseState {
  /** 当前选中的骨骼名 */
  selectedBone: string | null;
  /** 骨骼树（构建一次缓存） */
  boneTree: BoneTreeNode[];
  /** 可用表情名列表 */
  expressionNames: string[];
  /** 表情滑块的当前值（用于 UI 显示） */
  expressionValues: ExpressionValueMap;
  /** 选中骨骼的当前欧拉角（度），用于滑块显示 */
  selectedBoneEuler: { x: number; y: number; z: number } | null;

  refreshBones: () => void;
  selectBone: (name: string | null) => void;
  setBoneEuler: (name: string, axis: "x" | "y" | "z", deg: number) => void;
  setBoneEulerXYZ: (name: string, x: number, y: number, z: number) => void;
  setExpression: (name: string, value: number) => void;
  applyExpressionPreset: (values: ExpressionValueMap) => void;
  resetPose: () => void;
  resetExpressions: () => void;
  mirrorPose: () => void;
  capturePose: () => PoseData;
  /** 从外部姿态恢复 */
  applyPose: (pose: PoseData) => void;
  /** 同步选中骨骼的当前欧拉角到 store */
  syncSelectedBoneEuler: () => void;
}

export const usePoseStore = create<PoseState>((set, get) => ({
  selectedBone: null,
  boneTree: [],
  expressionNames: [],
  expressionValues: {},
  selectedBoneEuler: null,

  refreshBones: () => {
    const tree = boneController.buildBoneTree();
    const names = expressionController.getExpressionNames();
    const exprValues: ExpressionValueMap = {};
    names.forEach((n) => (exprValues[n] = 0));
    set({ boneTree: tree, expressionNames: names, expressionValues: exprValues });
  },

  selectBone: (name) => {
    set({ selectedBone: name });
    get().syncSelectedBoneEuler();
  },

  syncSelectedBoneEuler: () => {
    const name = get().selectedBone;
    if (!name) {
      set({ selectedBoneEuler: null });
      return;
    }
    const rot = boneController.getBoneRotation(name);
    if (rot) {
      set({ selectedBoneEuler: quatToEulerDeg(valueToQuat(rot)) });
    } else {
      set({ selectedBoneEuler: null });
    }
  },

  setBoneEuler: (name, axis, deg) => {
    const current = get().selectedBoneEuler ?? { x: 0, y: 0, z: 0 };
    const next = { ...current, [axis]: deg };
    get().setBoneEulerXYZ(name, next.x, next.y, next.z);
  },

  setBoneEulerXYZ: (name, x, y, z) => {
    const e = new THREE.Euler((x * Math.PI) / 180, (y * Math.PI) / 180, (z * Math.PI) / 180, "XYZ");
    const q = new THREE.Quaternion().setFromEuler(e);
    boneController.setBoneRotation(name, q);
    set({ selectedBoneEuler: { x, y, z } });
  },

  setExpression: (name, value) => {
    const v = Math.max(0, Math.min(1, value));
    expressionController.setExpression(name, v);
    set((state) => ({
      expressionValues: { ...state.expressionValues, [name]: v },
    }));
  },

  applyExpressionPreset: (values) => {
    expressionController.applyExpressions(values);
    set((state) => {
      const next = { ...state.expressionValues };
      // 先全部归零
      Object.keys(next).forEach((k) => (next[k] = 0));
      // 再应用预设
      Object.entries(values).forEach(([k, v]) => {
        next[k] = v;
      });
      return { expressionValues: next };
    });
  },

  resetPose: () => {
    boneController.resetToTPose();
    set({ selectedBoneEuler: { x: 0, y: 0, z: 0 } });
  },

  resetExpressions: () => {
    expressionController.reset();
    set((state) => {
      const next = { ...state.expressionValues };
      Object.keys(next).forEach((k) => (next[k] = 0));
      return { expressionValues: next };
    });
  },

  mirrorPose: () => {
    boneController.mirrorPose();
    get().syncSelectedBoneEuler();
  },

  capturePose: () => {
    return {
      boneRotations: boneController.captureCurrentRotations(),
      expressionValues: expressionController.captureCurrentValues(),
    };
  },

  applyPose: (pose) => {
    boneController.applyPose(pose);
    expressionController.applyExpressions(pose.expressionValues ?? {});
    set((state) => {
      const next = { ...state.expressionValues };
      Object.keys(next).forEach((k) => (next[k] = 0));
      Object.entries(pose.expressionValues ?? {}).forEach(([k, v]) => {
        next[k] = v;
      });
      return { expressionValues: next };
    });
    get().syncSelectedBoneEuler();
  },
}));
