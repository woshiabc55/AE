// 数学工具 · 向量、三角、插值
import type { Vec2 } from "@/types";

export const TAU = Math.PI * 2;

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** 角度差，结果落在 [-PI, PI] */
export function angleDiff(a: number, b: number): number {
  let d = (a - b) % TAU;
  if (d < -Math.PI) d += TAU;
  if (d > Math.PI) d -= TAU;
  return d;
}

export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function dist2(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/** 单位向量 */
export function dirVec(angle: number): Vec2 {
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

/** 视平面（相机）向量 */
export function planeVec(angle: number, fov: number): Vec2 {
  return { x: -Math.sin(angle) * fov, y: Math.cos(angle) * fov };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function scale(a: Vec2, s: number): Vec2 {
  return { x: a.x * s, y: a.y * s };
}

/** 判断点是否在朝向锥内（半角 fovHalf，弧度） */
export function inViewCone(
  from: Vec2,
  facing: number,
  to: Vec2,
  fovHalf: number,
): boolean {
  const targetAngle = Math.atan2(to.y - from.y, to.x - from.x);
  return Math.abs(angleDiff(targetAngle, facing)) <= fovHalf;
}

/** 平滑趋近 */
export function approach(current: number, target: number, maxDelta: number): number {
  if (current < target) return Math.min(current + maxDelta, target);
  return Math.max(current - maxDelta, target);
}

/** 随机浮点 [min,max) */
export function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
