/**
 * 坦克专用逻辑 — 炮塔、主炮、瞄准
 */

import type { VehicleRuntime } from './Vehicle';
import { getReloadTime, fire, rotateTurret } from './Vehicle';
import type { ShellDefinition, Vec2 } from '../types';
import { angleDiff, toAngle, dist } from '../core/Vector2';

/**
 * 瞄准目标点（炮塔朝目标旋转）
 * @returns 是否已对准（炮塔朝向与目标方向误差 < 1°）
 */
export function aimAt(
  tank: VehicleRuntime,
  targetWorld: Vec2,
  dt: number,
): boolean {
  // 计算目标相对炮塔的世界角度
  const desiredAngle = toAngle({
    x: targetWorld.x - tank.position.x,
    y: targetWorld.y - tank.position.y,
  });
  rotateTurret(tank, desiredAngle, dt);
  const err = Math.abs(angleDiff(tank.turretHeading, desiredAngle));
  return err < 1;
}

/**
 * 朝目标开火
 * @returns 开火成功则返回弹药定义与发射方向
 */
export function fireAtTarget(
  tank: VehicleRuntime,
  shellDb: Map<string, ShellDefinition>,
  _targetWorld: Vec2,
): { shell: ShellDefinition; origin: Vec2; heading: number; velocity: number } | null {
  const shell = shellDb.get(tank.currentShellId);
  if (!shell) return null;

  const ok = fire(tank);
  if (!ok) return null;

  // 炮口位置 = 载具位置 + 炮塔朝向偏移
  const muzzleOffset = 4; // 炮管长度（米）
  const rad = (tank.turretHeading * Math.PI) / 180;
  const origin: Vec2 = {
    x: tank.position.x + Math.cos(rad) * muzzleOffset,
    y: tank.position.y + Math.sin(rad) * muzzleOffset,
  };

  return {
    shell,
    origin,
    heading: tank.turretHeading,
    velocity: shell.muzzleVelocity,
  };
}

/**
 * 计算到目标距离
 */
export function distanceTo(tank: VehicleRuntime, target: Vec2): number {
  return dist(tank.position, target);
}

/**
 * 判断目标是否在射程内
 */
export function inRange(tank: VehicleRuntime, target: Vec2, maxRange = 2000): boolean {
  return distanceTo(tank, target) <= maxRange;
}

/**
 * 装填进度 0-1
 */
export function reloadProgress(tank: VehicleRuntime): number {
  if (tank.reloadTimer <= 0) return 1;
  const total = getReloadTime(tank);
  return 1 - tank.reloadTimer / total;
}

/**
 * 剩余弹药总数
 */
export function totalAmmo(tank: VehicleRuntime): number {
  return Object.values(tank.ammoCount).reduce((s, n) => s + n, 0);
}
