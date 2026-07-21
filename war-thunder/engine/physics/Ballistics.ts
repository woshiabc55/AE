/**
 * 弹道物理 — 着速衰减、弹道推进、下坠
 *
 * 着速衰减公式：v(d) = v0 × exp(-k × d)
 * - k 由弹形系数（dragCoeff）决定
 * - AP > APCR > APFSDS（长杆衰减最小）
 *
 * 战争雷霆中穿深以**着速**而非初速计算
 */

import type { ShellDefinition, Vec2 } from '../types';
import { fromAngle, scale, add } from '../core/Vector2';
import { penetrationAtDistance } from './Penetration';

/** 弹丸运行时状态 */
export interface ShellState {
  id: number;
  def: ShellDefinition;
  position: Vec2;
  velocity: Vec2;
  /** 剩余飞行距离 m */
  distanceTraveled: number;
  /** 当前速度标量 m/s */
  speed: number;
  /** 已飞行时间 s */
  age: number;
  /** 射手 id */
  shooterId: number;
  team: import('../types').Team;
}

/**
 * 计算弹丸在某距离的着速
 * v(d) = v0 × exp(-k × d)
 */
export function velocityAtDistance(v0: number, dragCoeff: number, distance: number): number {
  return v0 * Math.exp(-dragCoeff * distance);
}

/**
 * 弹道下坠（简化：g=9.8，仅水平射击）
 * @returns 下坠量 m
 */
export function ballisticDrop(time: number): number {
  return 0.5 * 9.8 * time * time;
}

/**
 * 创建弹丸实例
 */
export function createShell(
  id: number,
  def: ShellDefinition,
  origin: Vec2,
  heading: number,
  shooterId: number,
  team: import('../types').Team,
): ShellState {
  const dir = fromAngle(heading);
  const velocity = scale(dir, def.muzzleVelocity);
  return {
    id,
    def,
    position: { ...origin },
    velocity,
    distanceTraveled: 0,
    speed: def.muzzleVelocity,
    age: 0,
    shooterId,
    team,
  };
}

/**
 * 推进弹丸一帧
 * @param shell 弹丸状态
 * @param dt 时间步 s
 * @returns 是否仍在飞行（false = 应移除）
 */
export function advanceShell(shell: ShellState, dt: number): boolean {
  // 速度衰减（按距离）
  const decay = Math.exp(-shell.def.dragCoeff * (shell.speed * dt) / 1000);
  shell.speed *= decay;
  if (shell.speed < 50) return false; // 速度过低，移除

  // 位置推进：重新归一化速度方向并应用新速度
  const dir = fromAngle((Math.atan2(shell.velocity.y, shell.velocity.x) * 180) / Math.PI);
  shell.position = add(shell.position, scale(dir, shell.speed * dt));
  shell.velocity = scale(dir, shell.speed);

  shell.distanceTraveled += shell.speed * dt;
  shell.age += dt;

  // 超时（5s）或超距（8000m）移除
  if (shell.age > 5 || shell.distanceTraveled > 8000) return false;
  return true;
}

/**
 * 当前穿深（基于实时着速）
 */
export function currentPenetration(shell: ShellState): number {
  // 优先用穿深表（如提供）
  if (shell.def.penetration.length > 0) {
    return penetrationAtDistance(shell.def.penetration, shell.distanceTraveled);
  }
  // 否则按着速公式重算（在 Penetration.computePenetration）
  return shell.def.caliber; // 占位，DamageModel 会调 computePenetration
}

/**
 * 默认弹形衰减系数（按弹种）
 */
export function defaultDragCoeff(shellType: ShellDefinition['type']): number {
  switch (shellType) {
    case 'ap':
    case 'aphe':
      return 0.00045; // 衰减较大
    case 'apc':
    case 'apbc':
    case 'aphebc':
      return 0.00040;
    case 'apcr':
      return 0.00030; // 高速但轻，衰减中等
    case 'apds':
      return 0.00022;
    case 'apfsds':
      return 0.00015; // 长杆衰减最小
    case 'heat':
    case 'heat_fs':
    case 'atgm':
      return 0.00010; // 化学能与速度无关，但飞行仍衰减
    case 'he':
      return 0.00050;
    case 'hesh':
      return 0.00045;
    default:
      return 0.00040;
  }
}
