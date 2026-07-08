import * as THREE from "three";
import type { QuaternionValue } from "@/types";

/** 将 THREE.Quaternion 转为可序列化的纯对象 */
export function quatToValue(q: THREE.Quaternion): QuaternionValue {
  return { x: q.x, y: q.y, z: q.z, w: q.w };
}

/** 将纯对象还原为 THREE.Quaternion */
export function valueToQuat(v: QuaternionValue): THREE.Quaternion {
  return new THREE.Quaternion(v.x, v.y, v.z, v.w);
}

/** 将欧拉角（度）转为四元数 */
export function eulerDegToQuat(x: number, y: number, z: number): THREE.Quaternion {
  const e = new THREE.Euler((x * Math.PI) / 180, (y * Math.PI) / 180, (z * Math.PI) / 180, "XYZ");
  return new THREE.Quaternion().setFromEuler(e);
}

/** 四元数转欧拉角（度） */
export function quatToEulerDeg(q: THREE.Quaternion): { x: number; y: number; z: number } {
  const e = new THREE.Euler().setFromQuaternion(q, "XYZ");
  return {
    x: (e.x * 180) / Math.PI,
    y: (e.y * 180) / Math.PI,
    z: (e.z * 180) / Math.PI,
  };
}

/** 球面线性插值，t 限制在 [0,1] */
export function slerp(q1: THREE.Quaternion, q2: THREE.Quaternion, t: number): THREE.Quaternion {
  return new THREE.Quaternion().copy(q1).slerp(q2, Math.max(0, Math.min(1, t)));
}

/** 线性插值数值 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

/** 角度归一到 [-180, 180] */
export function normalizeDeg(deg: number): number {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

/** 生成 UUID（兼容 crypto.randomUUID 与回退） */
export function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** 格式化秒为 mm:ss */
export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
