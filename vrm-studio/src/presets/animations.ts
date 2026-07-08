import type { PresetAnimation } from "@/types";
import { eulerDegToQuat, quatToValue } from "@/utils/math";

/** 从欧拉角（度）生成四元数纯对象 */
function e(x: number, y: number, z: number) {
  return quatToValue(eulerDegToQuat(x, y, z));
}

/**
 * 预设动作库
 * 所有骨骼名遵循 VRM 1.0 humanoid 规范
 * 时间 0~1 归一化
 */
export const PRESET_ANIMATIONS: PresetAnimation[] = [
  {
    id: "idle",
    name: "待机 Idle",
    duration: 4,
    loop: true,
    tracks: [
      {
        bone: "spine",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.5, rotation: e(2, 0, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "head",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.5, rotation: e(-2, 0, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "leftUpperArm",
        keyframes: [
          { time: 0, rotation: e(0, 0, 5) },
          { time: 0.5, rotation: e(0, 0, 8) },
          { time: 1, rotation: e(0, 0, 5) },
        ],
      },
      {
        bone: "rightUpperArm",
        keyframes: [
          { time: 0, rotation: e(0, 0, -5) },
          { time: 0.5, rotation: e(0, 0, -8) },
          { time: 1, rotation: e(0, 0, -5) },
        ],
      },
    ],
  },
  {
    id: "wave",
    name: "挥手 Wave",
    duration: 3,
    loop: true,
    tracks: [
      {
        bone: "rightUpperArm",
        keyframes: [
          { time: 0, rotation: e(-90, 0, 30) },
          { time: 0.25, rotation: e(-90, 0, 10) },
          { time: 0.5, rotation: e(-90, 0, 30) },
          { time: 0.75, rotation: e(-90, 0, 10) },
          { time: 1, rotation: e(-90, 0, 30) },
        ],
      },
      {
        bone: "rightLowerArm",
        keyframes: [
          { time: 0, rotation: e(-30, 0, 0) },
          { time: 0.5, rotation: e(-30, 0, -20) },
          { time: 1, rotation: e(-30, 0, 0) },
        ],
      },
      {
        bone: "head",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.5, rotation: e(0, 10, -5) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
    ],
  },
  {
    id: "walk",
    name: "行走 Walk",
    duration: 1.2,
    loop: true,
    tracks: [
      {
        bone: "leftUpperLeg",
        keyframes: [
          { time: 0, rotation: e(35, 0, 0) },
          { time: 0.5, rotation: e(-35, 0, 0) },
          { time: 1, rotation: e(35, 0, 0) },
        ],
      },
      {
        bone: "rightUpperLeg",
        keyframes: [
          { time: 0, rotation: e(-35, 0, 0) },
          { time: 0.5, rotation: e(35, 0, 0) },
          { time: 1, rotation: e(-35, 0, 0) },
        ],
      },
      {
        bone: "leftLowerLeg",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.25, rotation: e(50, 0, 0) },
          { time: 0.5, rotation: e(10, 0, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "rightLowerLeg",
        keyframes: [
          { time: 0, rotation: e(10, 0, 0) },
          { time: 0.5, rotation: e(0, 0, 0) },
          { time: 0.75, rotation: e(50, 0, 0) },
          { time: 1, rotation: e(10, 0, 0) },
        ],
      },
      {
        bone: "leftUpperArm",
        keyframes: [
          { time: 0, rotation: e(-30, 0, 10) },
          { time: 0.5, rotation: e(30, 0, 10) },
          { time: 1, rotation: e(-30, 0, 10) },
        ],
      },
      {
        bone: "rightUpperArm",
        keyframes: [
          { time: 0, rotation: e(30, 0, -10) },
          { time: 0.5, rotation: e(-30, 0, -10) },
          { time: 1, rotation: e(30, 0, -10) },
        ],
      },
      {
        bone: "hips",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.25, rotation: e(2, 2, 0) },
          { time: 0.5, rotation: e(0, 0, 0) },
          { time: 0.75, rotation: e(2, -2, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
    ],
  },
  {
    id: "jump",
    name: "跳跃 Jump",
    duration: 1.5,
    loop: false,
    tracks: [
      {
        bone: "hips",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.2, rotation: e(-10, 0, 0) },
          { time: 0.5, rotation: e(5, 0, 0) },
          { time: 0.8, rotation: e(-10, 0, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "leftUpperLeg",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.2, rotation: e(60, 0, 0) },
          { time: 0.5, rotation: e(20, 0, 0) },
          { time: 0.8, rotation: e(60, 0, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "rightUpperLeg",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.2, rotation: e(60, 0, 0) },
          { time: 0.5, rotation: e(20, 0, 0) },
          { time: 0.8, rotation: e(60, 0, 0) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "leftUpperArm",
        keyframes: [
          { time: 0, rotation: e(0, 0, 5) },
          { time: 0.2, rotation: e(60, 0, 20) },
          { time: 0.5, rotation: e(-160, 0, 10) },
          { time: 0.8, rotation: e(60, 0, 20) },
          { time: 1, rotation: e(0, 0, 5) },
        ],
      },
      {
        bone: "rightUpperArm",
        keyframes: [
          { time: 0, rotation: e(0, 0, -5) },
          { time: 0.2, rotation: e(60, 0, -20) },
          { time: 0.5, rotation: e(-160, 0, -10) },
          { time: 0.8, rotation: e(60, 0, -20) },
          { time: 1, rotation: e(0, 0, -5) },
        ],
      },
    ],
  },
  {
    id: "dance",
    name: "舞蹈 Dance",
    duration: 3,
    loop: true,
    tracks: [
      {
        bone: "hips",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.25, rotation: e(0, 15, 5) },
          { time: 0.5, rotation: e(0, 0, 0) },
          { time: 0.75, rotation: e(0, -15, -5) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "spine",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.25, rotation: e(0, -10, 3) },
          { time: 0.5, rotation: e(5, 0, 0) },
          { time: 0.75, rotation: e(0, 10, -3) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
      {
        bone: "leftUpperArm",
        keyframes: [
          { time: 0, rotation: e(-45, 0, 20) },
          { time: 0.25, rotation: e(-120, 0, 30) },
          { time: 0.5, rotation: e(-45, 0, 20) },
          { time: 0.75, rotation: e(-10, 0, 10) },
          { time: 1, rotation: e(-45, 0, 20) },
        ],
      },
      {
        bone: "rightUpperArm",
        keyframes: [
          { time: 0, rotation: e(-45, 0, -20) },
          { time: 0.25, rotation: e(-10, 0, -10) },
          { time: 0.5, rotation: e(-45, 0, -20) },
          { time: 0.75, rotation: e(-120, 0, -30) },
          { time: 1, rotation: e(-45, 0, -20) },
        ],
      },
      {
        bone: "head",
        keyframes: [
          { time: 0, rotation: e(0, 0, 0) },
          { time: 0.25, rotation: e(0, 15, 5) },
          { time: 0.5, rotation: e(0, 0, 0) },
          { time: 0.75, rotation: e(0, -15, -5) },
          { time: 1, rotation: e(0, 0, 0) },
        ],
      },
    ],
  },
];

export function getPresetAnimation(id: string): PresetAnimation | undefined {
  return PRESET_ANIMATIONS.find((a) => a.id === id);
}
