import type * as THREE from "three";

// ============ 模型相关 ============

export type SupportedModelFormat = "vrm" | "gltf" | "glb";

export interface ModelMeta {
  vrmVersion: string; // "1.0" | "0.x" | "gltf"
  name: string;
  author: string;
  copyright: string;
  thumbnail: string; // Base64
  boneCount: number;
  expressionCount: number;
  sourceFormat: SupportedModelFormat;
}

// ============ 姿态相关 ============

export interface QuaternionValue {
  x: number;
  y: number;
  z: number;
  w: number;
}

/** 骨骼名 -> 四元数旋转 */
export type BoneRotationMap = Record<string, QuaternionValue>;

/** 表情名 -> 0~1 权重 */
export type ExpressionValueMap = Record<string, number>;

export interface PoseData {
  boneRotations: BoneRotationMap;
  expressionValues: ExpressionValueMap;
}

// ============ 关键帧 / 时间轴 ============

export type InterpolationMode = "linear" | "step" | "cubic";

export interface Keyframe {
  id: string;
  time: number; // 0~1 归一化时间
  pose: PoseData;
  interpolation: InterpolationMode;
}

export type TrackKind = "bone" | "expression" | "camera";

export interface TrackState {
  kind: TrackKind;
  enabled: boolean;
}

export interface TimelineConfig {
  duration: number; // 总时长（秒）
  fps: number; // 24/30/60
  loop: boolean;
  speed: number;
}

// ============ 预设动画 ============

export type PresetAnimationId = "idle" | "wave" | "walk" | "jump" | "dance";

export interface PresetAnimationTrack {
  bone: string;
  keyframes: {
    time: number; // 0~1
    rotation: QuaternionValue;
  }[];
}

export interface PresetAnimation {
  id: PresetAnimationId;
  name: string;
  duration: number; // 秒
  loop: boolean;
  tracks: PresetAnimationTrack[];
}

// ============ 预设表情 ============

export type PresetExpressionId = "smile" | "angry" | "surprised" | "blink" | "sad" | "neutral";

export interface PresetExpression {
  id: PresetExpressionId;
  name: string;
  values: ExpressionValueMap;
}

// ============ BVH ============

export interface BVHRawClip {
  name: string;
  frameTime: number;
  frameCount: number;
  // skeleton 由 BVHLoader 内部结构维护，这里保留引用
  raw: unknown;
}

// ============ 项目存档 ============

export interface ProjectRecord {
  id: string;
  name: string;
  thumbnail: string;
  modelMeta: ModelMeta;
  pose: PoseData;
  keyframes: Keyframe[];
  timelineConfig: TimelineConfig;
  createdAt: number;
  updatedAt: number;
}

// ============ UI 状态 ============

export type EditorMode = "viewport" | "action" | "bone" | "expression" | "export";

export type CameraPreset = "perspective" | "front" | "side" | "top";

export interface SceneConfig {
  showGrid: boolean;
  showAxes: boolean;
  showBones: boolean;
  ambientIntensity: number;
  mainLightIntensity: number;
  fillLightIntensity: number;
  backgroundColor: string;
}

export interface ExportSettings {
  type: "png" | "webm";
  resolution: "1080p" | "2k" | "4k";
  fps: 24 | 30 | 60;
  transparentBackground: boolean;
}

// ============ 事件回调 ============

export type ModelLoadedEvent = {
  meta: ModelMeta;
  root: THREE.Group;
};

// ============ UI 辅助类型 ============

/** 骨骼树节点（用于 UI 展示） */
export interface BoneTreeNode {
  name: string;
  displayName: string;
  children: BoneTreeNode[];
}
