/**
 * 二维向量与几何工具
 */

import type { Vec2 } from '../types';

export const vec = (x: number, y: number): Vec2 => ({ x, y });

export const add = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: Vec2, s: number): Vec2 => ({ x: a.x * s, y: a.y * s });
export const len = (a: Vec2): number => Math.hypot(a.x, a.y);
export const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);
export const normalize = (a: Vec2): Vec2 => {
  const l = len(a);
  return l < 1e-6 ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l };
};

/** 角度 → 单位向量 */
export const fromAngle = (deg: number): Vec2 => {
  const r = (deg * Math.PI) / 180;
  return { x: Math.cos(r), y: Math.sin(r) };
};

/** 向量 → 角度（度） */
export const toAngle = (a: Vec2): number => (Math.atan2(a.y, a.x) * 180) / Math.PI;

/** 角度差，归一化到 -180..180 */
export const angleDiff = (a: number, b: number): number => {
  const d = ((a - b + 540) % 360) - 180;
  return d;
};

/** 线性插值角度（取最短路径） */
export const lerpAngle = (from: number, to: number, t: number): number => {
  const d = angleDiff(to, from);
  return from + d * t;
};

/** 点积 */
export const dot = (a: Vec2, b: Vec2): number => a.x * b.x + a.y * b.y;

/** 旋转向量 */
export const rotate = (a: Vec2, deg: number): Vec2 => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
};

/** 线性插值 */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 限制范围 */
export const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

/** 弧度转度 */
export const radToDeg = (r: number): number => (r * 180) / Math.PI;
/** 度转弧度 */
export const degToRad = (d: number): number => (d * Math.PI) / 180;
