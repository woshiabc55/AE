/**
 * 载具运行时实例 — 战场中的载具状态
 *
 * 由 VehicleDefinition 静态定义 + 运行时状态（位置、朝向、模块、乘员、起火、装填）组成
 */

import type {
  VehicleDefinition,
  Vec2,
  Team,
  VehicleModule,
  CrewMember,
  ShellDefinition,
  ArmorPlate,
  ArmorSide,
} from '../types';
import { createDefaultModules } from '../damage/Modules';
import { createDefaultCrew, effectiveReloadTime } from '../damage/Crew';
import { createFireState, FireState, updateFire } from '../damage/Fire';
import { computeVehiclePenalty } from '../damage/Modules';
import { isVehicleDestroyed } from '../damage/DamageModel';
import { clamp, lerpAngle, degToRad } from '../core/Vector2';

export interface VehicleRuntime {
  /** 实体 id */
  id: number;
  /** 静态定义 id */
  defId: string;
  def: VehicleDefinition;
  team: Team;
  alive: boolean;

  // === 位置与运动 ===
  position: Vec2;
  /** 车体朝向 度 */
  heading: number;
  /** 炮塔朝向 度 */
  turretHeading: number;
  /** 当前速度 m/s */
  speed: number;

  // === 战斗状态 ===
  modules: VehicleModule[];
  crew: CrewMember[];
  fire: FireState;

  // === 武器状态 ===
  /** 当前装填剩余秒 */
  reloadTimer: number;
  /** 当前选用的弹药 id */
  currentShellId: string;
  /** 各弹药剩余发数 */
  ammoCount: Record<string, number>;

  // === 视野 ===
  /** 是否被敌人发现 */
  spotted: boolean;
  /** 发现计时 */
  spottedTimer: number;
}

/**
 * 从静态定义创建运行时载具
 */
export function spawnVehicle(
  id: number,
  def: VehicleDefinition,
  position: Vec2,
  heading: number,
  team: Team,
): VehicleRuntime {
  // 深拷贝模块与乘员，避免污染静态定义
  const modules = def.modules.length > 0
    ? def.modules.map((m) => ({ ...m, position: { ...m.position } }))
    : createDefaultModules();
  const crew = def.crew.length > 0
    ? def.crew.map((c) => ({ ...c }))
    : createDefaultCrew();

  // 弹药初始数量
  const ammoCount: Record<string, number> = {};
  for (const sid of def.shells) {
    ammoCount[sid] = 20; // 默认每弹种 20 发
  }

  return {
    id,
    defId: def.id,
    def,
    team,
    alive: true,
    position: { ...position },
    heading,
    turretHeading: heading,
    speed: 0,
    modules,
    crew,
    fire: createFireState(),
    reloadTimer: 0,
    currentShellId: def.shells[0] ?? '',
    ammoCount,
    spotted: false,
    spottedTimer: 0,
  };
}

/**
 * 获取当前选用弹药定义
 */
export function getCurrentShell(v: VehicleRuntime, shellDb: Map<string, ShellDefinition>): ShellDefinition | undefined {
  return shellDb.get(v.currentShellId);
}

/**
 * 切换弹药
 */
export function switchShell(v: VehicleRuntime, shellId: string): boolean {
  if (!v.ammoCount[shellId] || v.ammoCount[shellId] <= 0) return false;
  if (v.currentShellId === shellId) return false;
  v.currentShellId = shellId;
  // 切换弹药延长装填
  v.reloadTimer = getReloadTime(v) * 1.5;
  return true;
}

/**
 * 获取当前装填时间（受模块与乘员影响）
 */
export function getReloadTime(v: VehicleRuntime): number {
  const base = v.def.armament[0]?.reload ?? 10;
  const penalty = computeVehiclePenalty(v.modules);
  const multiplier = penalty.reloadMultiplier;
  return effectiveReloadTime(base, v.crew) * multiplier;
}

/**
 * 开火：消耗弹药并重置装填
 * @returns 是否成功开火
 */
export function fire(v: VehicleRuntime): boolean {
  if (!v.alive) return false;
  if (v.reloadTimer > 0) return false;
  const penalty = computeVehiclePenalty(v.modules);
  if (penalty.cannotFire) return false;
  if ((v.ammoCount[v.currentShellId] ?? 0) <= 0) return false;

  v.ammoCount[v.currentShellId]--;
  v.reloadTimer = getReloadTime(v);
  return true;
}

/**
 * 每帧更新载具状态
 */
export function updateVehicle(v: VehicleRuntime, dt: number): void {
  if (!v.alive) return;

  // 装填倒计时
  if (v.reloadTimer > 0) {
    v.reloadTimer = Math.max(0, v.reloadTimer - dt);
  }

  // 起火更新
  if (v.fire.burning) {
    updateFire(v.fire, v.modules, dt);
  }

  // 乘员替补
  updateCrewTimers(v, dt);

  // 发现计时
  if (v.spotted) {
    v.spottedTimer -= dt;
    if (v.spottedTimer <= 0) v.spotted = false;
  }

  // 检查是否被摧毁
  const status = isVehicleDestroyed(v.modules, v.crew);
  if (status.destroyed) {
    v.alive = false;
  }
}

/**
 * 乘员替补计时
 */
function updateCrewTimers(v: VehicleRuntime, dt: number): void {
  for (const c of v.crew) {
    if (!c.alive && c.replacementTimer > 0) {
      c.replacementTimer = Math.max(0, c.replacementTimer - dt);
      if (c.replacementTimer <= 0) {
        c.alive = true;
        c.skill = Math.max(20, c.skill - 15);
      }
    }
  }
}

/**
 * 推进载具（受模块 penalty 影响）
 */
export function driveVehicle(
  v: VehicleRuntime,
  throttle: number, // -1..1
  steer: number,    // -1..1
  dt: number,
): void {
  if (!v.alive) return;
  const penalty = computeVehiclePenalty(v.modules);
  if (penalty.immobilized) {
    v.speed = 0;
    return;
  }

  const maxSpeed = (v.def.mobility.maxSpeed / 3.6) * penalty.enginePower; // km/h → m/s
  const accel = maxSpeed * 1.5;

  // 油门
  v.speed += throttle * accel * dt;
  v.speed = clamp(v.speed, -maxSpeed * 0.4, maxSpeed);
  // 摩擦衰减
  v.speed *= 0.98;

  // 转向（速度越低转向越灵活）
  const speedFactor = Math.min(1, Math.abs(v.speed) / 5 + 0.3);
  const turnRate = v.def.mobility.hullTraverse * penalty.enginePower * speedFactor;
  v.heading = lerpAngle(v.heading, v.heading + steer * turnRate * dt + penalty.steerBias * 30 * dt, 1);

  // 位置推进
  const rad = degToRad(v.heading);
  v.position.x += Math.cos(rad) * v.speed * dt;
  v.position.y += Math.sin(rad) * v.speed * dt;
}

/**
 * 旋转炮塔
 */
export function rotateTurret(v: VehicleRuntime, target: number, dt: number): void {
  if (!v.alive) return;
  const penalty = computeVehiclePenalty(v.modules);
  const turnRate = v.def.mobility.turretTraverse * penalty.turretTraverse;
  v.turretHeading = lerpAngle(v.turretHeading, target, Math.min(1, (turnRate * dt) / 60));
}

/**
 * 获取某侧装甲板（命中时调用）
 */
export function getArmorPlate(
  v: VehicleRuntime,
  side: ArmorSide,
  plateIndex: number = 0,
): ArmorPlate | undefined {
  // 简化：车体与炮塔装甲取较大者
  const hullPlates = v.def.hull[side];
  const turretPlates = v.def.turret[side];
  // 取命中点最近的一块（这里简化用 index）
  return turretPlates[plateIndex] ?? hullPlates[plateIndex];
}

/**
 * 标记为被发现
 */
export function spot(v: VehicleRuntime, duration: number = 3): void {
  v.spotted = true;
  v.spottedTimer = duration;
}
