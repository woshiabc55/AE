// 预设像素图案库 —— 供 AI 直接调用绘制
// 每个图案以相对坐标定义，绘制时居中放置到 gridSize 网格中
// 坐标系：x→右, y→下；颜色用 hex

export interface PresetPattern {
  name: string;
  description: string;
  /** 相对坐标点 (0~1 范围内的比例位置) → 颜色 */
  points: Array<{ x: number; y: number; color: string }>;
}

const R = "#e63946"; // 正红
const Y = "#ffd23f"; // 金黄
const W = "#ffffff"; // 纯白
const K = "#1a1a1a"; // 炭黑
const P = "#ffb3c1"; // 粉红
const G = "#52b788"; // 草绿
const B = "#56cfe1"; // 天蓝
const BR = "#8d5524"; // 古铜
const SK = "#ffe0bd"; // 浅肤

export const PRESETS: Record<string, PresetPattern> = {
  heart: {
    name: "爱心",
    description: "红色爱心图案",
    points: [
      { x: 0.35, y: 0.3, color: R }, { x: 0.65, y: 0.3, color: R },
      { x: 0.25, y: 0.4, color: R }, { x: 0.5, y: 0.4, color: R }, { x: 0.75, y: 0.4, color: R },
      { x: 0.3, y: 0.5, color: R }, { x: 0.5, y: 0.5, color: R }, { x: 0.7, y: 0.5, color: R },
      { x: 0.35, y: 0.6, color: R }, { x: 0.5, y: 0.6, color: R }, { x: 0.65, y: 0.6, color: R },
      { x: 0.4, y: 0.7, color: R }, { x: 0.6, y: 0.7, color: R },
      { x: 0.45, y: 0.8, color: R }, { x: 0.55, y: 0.8, color: R },
      { x: 0.5, y: 0.9, color: R },
    ],
  },
  star: {
    name: "五角星",
    description: "金色五角星",
    points: [
      { x: 0.5, y: 0.15, color: Y },
      { x: 0.55, y: 0.35, color: Y }, { x: 0.75, y: 0.35, color: Y },
      { x: 0.6, y: 0.5, color: Y }, { x: 0.65, y: 0.75, color: Y },
      { x: 0.5, y: 0.6, color: Y }, { x: 0.35, y: 0.75, color: Y },
      { x: 0.4, y: 0.5, color: Y }, { x: 0.25, y: 0.35, color: Y },
      { x: 0.45, y: 0.35, color: Y },
    ],
  },
  smiley: {
    name: "笑脸",
    description: "黄色笑脸",
    points: [
      // 脸轮廓
      { x: 0.3, y: 0.25, color: Y }, { x: 0.5, y: 0.2, color: Y }, { x: 0.7, y: 0.25, color: Y },
      { x: 0.2, y: 0.4, color: Y }, { x: 0.8, y: 0.4, color: Y },
      { x: 0.2, y: 0.6, color: Y }, { x: 0.8, y: 0.6, color: Y },
      { x: 0.3, y: 0.8, color: Y }, { x: 0.5, y: 0.85, color: Y }, { x: 0.7, y: 0.8, color: Y },
      // 眼睛
      { x: 0.35, y: 0.45, color: K }, { x: 0.65, y: 0.45, color: K },
      // 嘴
      { x: 0.35, y: 0.65, color: K }, { x: 0.45, y: 0.72, color: K },
      { x: 0.55, y: 0.72, color: K }, { x: 0.65, y: 0.65, color: K },
    ],
  },
  flower: {
    name: "花朵",
    description: "粉色花瓣绿色花心",
    points: [
      // 花瓣
      { x: 0.5, y: 0.2, color: P }, { x: 0.3, y: 0.35, color: P }, { x: 0.7, y: 0.35, color: P },
      { x: 0.25, y: 0.55, color: P }, { x: 0.75, y: 0.55, color: P },
      { x: 0.35, y: 0.7, color: P }, { x: 0.65, y: 0.7, color: P },
      // 花心
      { x: 0.5, y: 0.45, color: Y }, { x: 0.45, y: 0.5, color: Y }, { x: 0.55, y: 0.5, color: Y },
      { x: 0.5, y: 0.55, color: Y },
      // 茎
      { x: 0.5, y: 0.8, color: G }, { x: 0.5, y: 0.9, color: G },
    ],
  },
  sword: {
    name: "宝剑",
    description: "像素风宝剑",
    points: [
      // 剑刃（白）
      { x: 0.5, y: 0.1, color: W }, { x: 0.5, y: 0.2, color: W },
      { x: 0.5, y: 0.3, color: W }, { x: 0.5, y: 0.4, color: W },
      { x: 0.5, y: 0.5, color: W }, { x: 0.5, y: 0.6, color: W },
      // 护手（金）
      { x: 0.35, y: 0.65, color: Y }, { x: 0.4, y: 0.65, color: Y },
      { x: 0.45, y: 0.65, color: Y }, { x: 0.5, y: 0.65, color: Y },
      { x: 0.55, y: 0.65, color: Y }, { x: 0.6, y: 0.65, color: Y }, { x: 0.65, y: 0.65, color: Y },
      // 剑柄（棕）
      { x: 0.5, y: 0.7, color: BR }, { x: 0.5, y: 0.75, color: BR },
      { x: 0.5, y: 0.8, color: BR },
      // 圆头（金）
      { x: 0.5, y: 0.85, color: Y },
    ],
  },
  mushroom: {
    name: "蘑菇",
    description: "红白蘑菇",
    points: [
      // 红帽
      { x: 0.35, y: 0.25, color: R }, { x: 0.5, y: 0.2, color: R }, { x: 0.65, y: 0.25, color: R },
      { x: 0.25, y: 0.35, color: R }, { x: 0.75, y: 0.35, color: R },
      { x: 0.25, y: 0.45, color: R }, { x: 0.75, y: 0.45, color: R },
      // 白点
      { x: 0.4, y: 0.3, color: W }, { x: 0.6, y: 0.35, color: W }, { x: 0.5, y: 0.4, color: W },
      // 白柄
      { x: 0.4, y: 0.55, color: W }, { x: 0.5, y: 0.55, color: W }, { x: 0.6, y: 0.55, color: W },
      { x: 0.4, y: 0.65, color: W }, { x: 0.5, y: 0.65, color: W }, { x: 0.6, y: 0.65, color: W },
      { x: 0.4, y: 0.75, color: W }, { x: 0.5, y: 0.75, color: W }, { x: 0.6, y: 0.75, color: W },
      { x: 0.35, y: 0.85, color: W }, { x: 0.5, y: 0.85, color: W }, { x: 0.65, y: 0.85, color: W },
    ],
  },
  ghost: {
    name: "幽灵",
    description: "白色幽灵",
    points: [
      { x: 0.35, y: 0.2, color: W }, { x: 0.5, y: 0.15, color: W }, { x: 0.65, y: 0.2, color: W },
      { x: 0.25, y: 0.3, color: W }, { x: 0.75, y: 0.3, color: W },
      { x: 0.25, y: 0.45, color: W }, { x: 0.5, y: 0.45, color: W }, { x: 0.75, y: 0.45, color: W },
      { x: 0.25, y: 0.6, color: W }, { x: 0.5, y: 0.6, color: W }, { x: 0.75, y: 0.6, color: W },
      { x: 0.3, y: 0.75, color: W }, { x: 0.5, y: 0.75, color: W }, { x: 0.7, y: 0.75, color: W },
      // 眼睛
      { x: 0.4, y: 0.4, color: B }, { x: 0.6, y: 0.4, color: B },
      // 波浪底
      { x: 0.35, y: 0.85, color: W }, { x: 0.5, y: 0.85, color: W }, { x: 0.65, y: 0.85, color: W },
    ],
  },
  face: {
    name: "人脸",
    description: "简单人脸",
    points: [
      // 脸
      { x: 0.35, y: 0.25, color: SK }, { x: 0.5, y: 0.22, color: SK }, { x: 0.65, y: 0.25, color: SK },
      { x: 0.25, y: 0.4, color: SK }, { x: 0.5, y: 0.35, color: SK }, { x: 0.75, y: 0.4, color: SK },
      { x: 0.25, y: 0.55, color: SK }, { x: 0.75, y: 0.55, color: SK },
      { x: 0.3, y: 0.7, color: SK }, { x: 0.5, y: 0.75, color: SK }, { x: 0.7, y: 0.7, color: SK },
      // 眼
      { x: 0.38, y: 0.45, color: K }, { x: 0.62, y: 0.45, color: K },
      // 嘴
      { x: 0.45, y: 0.62, color: R }, { x: 0.55, y: 0.62, color: R },
    ],
  },
};

/** 获取预设名称列表 */
export function listPresetNames(): string[] {
  return Object.keys(PRESETS);
}
