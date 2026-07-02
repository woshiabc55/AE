import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// className 合并工具
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 数值钳制
export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// 线性插值
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// 距离平方（避免开方开销）
export function distSq(ax: number, az: number, bx: number, bz: number): number {
  const dx = ax - bx;
  const dz = az - bz;
  return dx * dx + dz * dz;
}

// 角度归一化到 [-PI, PI]
export function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

// 格式化时间 mm:ss
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

// 生成唯一 ID
export function genId(prefix = "id"): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
    }
  } catch {
    /* ignore */
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

// 评级判定（PvE 战役结算）
export function rankFromScore(score: number): "S" | "A" | "B" | "C" {
  if (score >= 0.95) return "S";
  if (score >= 0.80) return "A";
  if (score >= 0.60) return "B";
  return "C";
}
