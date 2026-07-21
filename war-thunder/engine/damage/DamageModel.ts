/**
 * 损伤模型总调度 — 整合破片锥、模块、乘员、起火
 *
 * 一次击穿事件 → 生成破片锥 → 扫描模块 → 扫描乘员 → 触发起火 → 检查殉爆
 */

import type {
  VehicleModule,
  CrewMember,
  SpallCone,
  ModuleType,
  CrewRole,
} from '../types';
import { applySpallCone } from '../physics/Spalling';
import { applyModuleDamage, computeVehiclePenalty } from './Modules';
import { checkCrewHits, killCrewMember, isAllCrewDead } from './Crew';
import { tryIgnite, FireState } from './Fire';

export interface DamageResult {
  /** 模块状态变化 */
  moduleChanges: Array<{ type: ModuleType; newState: string }>;
  /** 阵亡乘员 */
  killedCrew: CrewRole[];
  /** 是否触发殉爆 */
  detonated: boolean;
  /** 是否全员阵亡 */
  crewWiped: boolean;
  /** 是否起火 */
  ignited: boolean;
  /** 总伤害 */
  totalDamage: number;
}

/**
 * 应用一次击穿的破片锥到载具
 */
export function applySpallToVehicle(
  modules: VehicleModule[],
  crew: CrewMember[],
  cone: SpallCone,
  fireState: FireState,
  rng: () => number,
): DamageResult {
  const result: DamageResult = {
    moduleChanges: [],
    killedCrew: [],
    detonated: false,
    crewWiped: false,
    ignited: false,
    totalDamage: 0,
  };

  // 1. 破片命中模块
  const moduleHits = applySpallCone(modules, cone);
  for (const hit of moduleHits) {
    const m = modules.find((mod) => mod.id === hit.moduleId);
    if (!m) continue;
    const changed = applyModuleDamage(m, hit.damage);
    if (changed) {
      result.moduleChanges.push({ type: m.type, newState: m.state });
      result.totalDamage += hit.damage;
    }
  }

  // 2. 破片命中乘员
  const crewHits = checkCrewHits(crew, cone);
  for (const role of crewHits) {
    if (killCrewMember(crew, role)) {
      result.killedCrew.push(role);
    }
  }

  // 3. 检查弹药架殉爆
  const ammoRack = modules.find((m) => m.type === 'ammo_rack');
  if (ammoRack && ammoRack.state === 'destroyed') {
    result.detonated = true;
    // 全员阵亡
    for (const c of crew) c.alive = false;
    result.crewWiped = true;
    return result;
  }

  // 4. 检查全员阵亡
  if (isAllCrewDead(crew)) {
    result.crewWiped = true;
    return result;
  }

  // 5. 起火判定
  const penalty = computeVehiclePenalty(modules);
  if (penalty.fireChance > 0) {
    const ignited = tryIgnite(fireState, penalty.fireChance, rng());
    if (ignited) result.ignited = true;
  }

  return result;
}

/**
 * 判定载具是否完全失效
 */
export function isVehicleDestroyed(
  modules: VehicleModule[],
  crew: CrewMember[],
): { destroyed: boolean; reason: string } {
  // 弹药殉爆
  const ammoRack = modules.find((m) => m.type === 'ammo_rack');
  if (ammoRack?.state === 'destroyed') {
    return { destroyed: true, reason: 'ammo_detonation' };
  }
  // 全员阵亡
  if (isAllCrewDead(crew)) {
    return { destroyed: true, reason: 'crew_wiped' };
  }
  // 燃烧殆尽（发动机与燃油箱全毁 + 火势 3 级持续）
  // 简化：交给 Fire 系统累积伤害判断
  return { destroyed: false, reason: '' };
}

/**
 * 计算载具整体血量（用于 UI 显示）
 * 血量 = 模块 hp 之和 / 乘员存活数
 */
export function computeVehicleHealth(
  modules: VehicleModule[],
  crew: CrewMember[],
): { moduleHp: number; maxModuleHp: number; crewAlive: number; crewTotal: number } {
  const moduleHp = modules.reduce((s, m) => s + Math.max(0, m.hp), 0);
  const maxModuleHp = modules.reduce((s, m) => s + m.maxHp, 0);
  const crewAlive = crew.filter((c) => c.alive).length;
  return {
    moduleHp,
    maxModuleHp,
    crewAlive,
    crewTotal: crew.length,
  };
}
