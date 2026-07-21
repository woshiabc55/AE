// engine/vec3.ts
// 轻量 3D 向量数学（纯函数，避免 GC 压力）

import { Vec3 } from './types';
import { PHYSICS } from './constants';

export const v3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

export const add = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const scale = (a: Vec3, s: number): Vec3 => ({ x: a.x * s, y: a.y * s, z: a.z * s });

export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;

export const cross = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export const lengthSq = (a: Vec3): number => a.x * a.x + a.y * a.y + a.z * a.z;
export const length = (a: Vec3): number => Math.sqrt(lengthSq(a));

export const normalize = (a: Vec3): Vec3 => {
  const l = length(a);
  if (l < 1e-9) return { x: 0, y: 0, z: 0 };
  return { x: a.x / l, y: a.y / l, z: a.z / l };
};

export const distance = (a: Vec3, b: Vec3): number => length(sub(a, b));
export const distanceSq = (a: Vec3, b: Vec3): number => lengthSq(sub(a, b));

export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
});

export const angleBetween = (a: Vec3, b: Vec3): number => {
  const la = length(a);
  const lb = length(b);
  if (la < 1e-9 || lb < 1e-9) return 0;
  const c = dot(a, b) / (la * lb);
  return Math.acos(Math.max(-1, Math.min(1, c)));
};

// 角度转弧度
export const degToRad = (d: number): number => d * PHYSICS.DEG_TO_RAD;
export const radToDeg = (r: number): number => r * PHYSICS.RAD_TO_DEG;

// 由欧拉角（yaw 度）生成水平单位向量
export const fromYaw = (yawDeg: number): Vec3 => {
  const r = degToRad(yawDeg);
  return { x: Math.sin(r), y: 0, z: Math.cos(r) };
};

// 绕 Y 轴旋转向量
export const rotateY = (v: Vec3, yawDeg: number): Vec3 => {
  const r = degToRad(yawDeg);
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
};

// 将局部坐标（载具坐标系）转世界坐标
export const localToWorld = (local: Vec3, position: Vec3, heading: number): Vec3 => {
  const r = rotateY(local, heading);
  return add(r, position);
};

// 两向量夹角（度）
export const angleBetweenDeg = (a: Vec3, b: Vec3): number => radToDeg(angleBetween(a, b));

// 反射向量（用于跳弹后弹道偏转）
export const reflect = (dir: Vec3, normal: Vec3): Vec3 => {
  const d = dot(dir, normal);
  return normalize(sub(dir, scale(normal, 2 * d)));
};

// 0 向量
export const ZERO: Vec3 = { x: 0, y: 0, z: 0 };
export const UP: Vec3 = { x: 0, y: 1, z: 0 };
export const FORWARD: Vec3 = { x: 0, y: 0, z: 1 };
