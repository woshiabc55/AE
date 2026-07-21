// engine/projectile.ts
// 弹丸系统：飞行积分、穿深衰减、命中检测

import { Projectile, VehicleInstance, Vec3 } from './types';
import { PHYSICS } from './constants';
import { length, normalize, scale, sub } from './vec3';
import { PenetrationResult } from './armor';

// 弹丸步进
export function stepProjectile(p: Projectile, dt: number): void {
  // 重力
  p.velocity.y -= p.gravity * dt;
  // 空气阻力
  const drag = 1 - p.airDrag * dt;
  p.velocity.x *= drag;
  p.velocity.y *= drag;
  p.velocity.z *= drag;
  // 位置积分
  p.position.x += p.velocity.x * dt;
  p.position.y += p.velocity.y * dt;
  p.position.z += p.velocity.z * dt;
  // 速度
  const speed = length(p.velocity);
  // 穿深衰减（HEAT 不衰减）
  if (p.type !== 'HEAT' && p.type !== 'HE' && p.muzzleSpeed > 0) {
    const ratio = speed / p.muzzleSpeed;
    p.penetration = p.basePenetration * Math.pow(Math.max(0.1, ratio), 1.4);
  }
  p.age += dt;
  // 寿命 / 触地
  if (p.age > 8 || p.position.y < 0) {
    p.alive = false;
  }
}

// 射线与球体（近似载具）相交检测
// 用于"上一帧位置 -> 当前位置"的扫掠测试
export function raySphereIntersect(
  origin: Vec3,
  dir: Vec3,
  center: Vec3,
  radius: number
): number | null {
  const oc = sub(origin, center);
  const a = dir.x * dir.x + dir.y * dir.y + dir.z * dir.z;
  const b = 2 * (oc.x * dir.x + oc.y * dir.y + oc.z * dir.z);
  const c = oc.x * oc.x + oc.y * oc.y + oc.z * oc.z - radius * radius;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const t1 = (-b - Math.sqrt(disc)) / (2 * a);
  const t2 = (-b + Math.sqrt(disc)) / (2 * a);
  if (t1 > 0) return t1;
  if (t2 > 0) return t2;
  return null;
}

// 命中检测：用上一帧位置 -> 当前位置做扫掠，与载具 AABB 球体近似相交
export function detectProjectileHit(
  p: Projectile,
  prevPos: Vec3,
  vehicle: VehicleInstance
): { t: number; point: Vec3 } | null {
  // 载具中心 = position + 上抬到车体高度一半
  const center: Vec3 = {
    x: vehicle.position.x,
    y: vehicle.position.y + 1.5,
    z: vehicle.position.z,
  };
  // 半径 = 由载具尺寸估算（取最长边一半）
  const r = Math.max(2, (3 + 1.5) * 0.6);
  const dir = normalize(sub(p.position, prevPos));
  const t = raySphereIntersect(prevPos, dir, center, r);
  if (t === null) return null;
  const point = {
    x: prevPos.x + dir.x * t,
    y: prevPos.y + dir.y * t,
    z: prevPos.z + dir.z * t,
  };
  return { t, point };
}

// 简化命中处理（返回剩余能量）
export function applyProjectileHit(
  p: Projectile,
  hitPoint: Vec3,
  resolveFn: () => PenetrationResult
): PenetrationResult {
  return resolveFn();
}

// 移除已死弹丸
export function pruneProjectiles(list: Projectile[]): Projectile[] {
  return list.filter(p => p.alive);
}
