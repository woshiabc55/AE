/**
 * 模块状态机 — 12 类内部模块的损伤与效果
 *
 * 状态：intact → damaged → destroyed
 * 阈值：hp ≤ 60% damaged，hp ≤ 0 destroyed
 *
 * 效果映射见 docs/logic-framework.md §4.3
 */

import type { VehicleModule, ModuleType, ModuleState } from '../types';

/** 模块效果描述（用于 UI 与战斗逻辑查询） */
export interface ModuleEffect {
  /** 转入 damaged 时的效果 */
  damaged: Partial<ModulePenalty>;
  /** 转入 destroyed 时的效果 */
  destroyed: Partial<ModulePenalty>;
}

export interface ModulePenalty {
  /** 发动机功率百分比 0-1 */
  enginePower: number;
  /** 转向修正（正=右偏，负=左偏） */
  steerBias: number;
  /** 是否完全静止 */
  immobilized: boolean;
  /** 炮塔转速修正 0-1 */
  turretTraverse: number;
  /** 是否无法开火 */
  cannotFire: boolean;
  /** 装填时间倍率 */
  reloadMultiplier: number;
  /** 瞄准偏移度 */
  aimOffset: number;
  /** 视野修正 0-1 */
  visionRange: number;
  /** 是否会殉爆 */
  ammoDetonation: boolean;
  /** 起火概率加成 */
  fireChance: number;
}

const NO_PENALTY: ModulePenalty = {
  enginePower: 1,
  steerBias: 0,
  immobilized: false,
  turretTraverse: 1,
  cannotFire: false,
  reloadMultiplier: 1,
  aimOffset: 0,
  visionRange: 1,
  ammoDetonation: false,
  fireChance: 0,
};

/** 模块效果表 */
export const EFFECT_TABLE: Record<ModuleType, ModuleEffect> = {
  engine: {
    damaged: { enginePower: 0.5 },
    destroyed: { enginePower: 0, immobilized: true },
  },
  transmission: {
    damaged: { enginePower: 0.7 },
    destroyed: { enginePower: 0.3, immobilized: true },
  },
  track_left: {
    damaged: { steerBias: 0.3 },
    destroyed: { steerBias: 1 }, // 仅能右转
  },
  track_right: {
    damaged: { steerBias: -0.3 },
    destroyed: { steerBias: -1 },
  },
  turret_ring: {
    damaged: { turretTraverse: 0.2 },
    destroyed: { turretTraverse: 0 },
  },
  gun_barrel: {
    damaged: { aimOffset: 5 },
    destroyed: { cannotFire: true },
  },
  breech: {
    damaged: { reloadMultiplier: 3 },
    destroyed: { cannotFire: true },
  },
  ammo_rack: {
    damaged: {},
    destroyed: { ammoDetonation: true },
  },
  fuel_tank: {
    damaged: { fireChance: 0.3 },
    destroyed: { fireChance: 0.8 },
  },
  commander_optic: {
    damaged: { visionRange: 0.6 },
    destroyed: { visionRange: 0.3 },
  },
  gunner_optic: {
    damaged: { aimOffset: 3 },
    destroyed: { aimOffset: 10 },
  },
  radio: {
    damaged: {},
    destroyed: {},
  },
};

/**
 * 应用伤害到模块
 * @returns 状态是否发生变化
 */
export function applyModuleDamage(module: VehicleModule, damage: number): boolean {
  if (module.state === 'destroyed') return false;
  const before = module.state;
  module.hp -= damage;
  if (module.hp <= 0) {
    module.hp = 0;
    module.state = 'destroyed';
  } else if (module.hp <= module.maxHp * 0.6) {
    module.state = 'damaged';
  }
  return module.state !== before;
}

/**
 * 修理模块（战场修理）
 */
export function repairModule(module: VehicleModule, amount: number): boolean {
  if (module.state === 'intact') return false;
  module.hp = Math.min(module.maxHp, module.hp + amount);
  if (module.hp >= module.maxHp) {
    module.state = 'intact';
    return true;
  }
  if (module.hp >= module.maxHp * 0.6) {
    module.state = 'damaged';
  }
  return true;
}

/**
 * 汇总载具所有模块的当前效果（合并各模块 penalty）
 */
export function computeVehiclePenalty(modules: VehicleModule[]): ModulePenalty {
  const result: ModulePenalty = { ...NO_PENALTY };
  let trackLeftDest = false;
  let trackRightDest = false;
  let immobilized = false;

  for (const m of modules) {
    if (m.state === 'intact') continue;
    const effect = EFFECT_TABLE[m.type];
    const penalty = m.state === 'destroyed' ? effect.destroyed : effect.damaged;

    if (penalty.enginePower !== undefined) {
      result.enginePower = Math.min(result.enginePower, penalty.enginePower);
    }
    if (penalty.steerBias !== undefined) {
      result.steerBias = penalty.steerBias;
    }
    if (penalty.immobilized) {
      immobilized = true;
    }
    if (penalty.turretTraverse !== undefined) {
      result.turretTraverse = Math.min(result.turretTraverse, penalty.turretTraverse);
    }
    if (penalty.cannotFire) result.cannotFire = true;
    if (penalty.reloadMultiplier !== undefined) {
      result.reloadMultiplier = Math.max(result.reloadMultiplier, penalty.reloadMultiplier);
    }
    if (penalty.aimOffset !== undefined) {
      result.aimOffset = Math.max(result.aimOffset, penalty.aimOffset);
    }
    if (penalty.visionRange !== undefined) {
      result.visionRange = Math.min(result.visionRange, penalty.visionRange);
    }
    if (penalty.ammoDetonation) result.ammoDetonation = true;
    if (penalty.fireChance !== undefined) {
      result.fireChance = Math.max(result.fireChance, penalty.fireChance);
    }

    if (m.type === 'track_left' && m.state === 'destroyed') trackLeftDest = true;
    if (m.type === 'track_right' && m.state === 'destroyed') trackRightDest = true;
  }

  // 双侧履带断 → 完全静止
  if (trackLeftDest && trackRightDest) {
    result.immobilized = true;
    result.enginePower = 0;
  }
  if (immobilized) result.immobilized = true;

  return result;
}

/**
 * 创建载具的默认模块布局
 */
export function createDefaultModules(): VehicleModule[] {
  const defs: Array<{ type: ModuleType; hp: number; pos: [number, number]; r: number }> = [
    { type: 'engine', hp: 100, pos: [0, 0.6], r: 0.2 },
    { type: 'transmission', hp: 80, pos: [0, 0.5], r: 0.15 },
    { type: 'track_left', hp: 60, pos: [-0.4, 0], r: 0.1 },
    { type: 'track_right', hp: 60, pos: [0.4, 0], r: 0.1 },
    { type: 'turret_ring', hp: 70, pos: [0, -0.1], r: 0.12 },
    { type: 'gun_barrel', hp: 50, pos: [0, -0.5], r: 0.08 },
    { type: 'breech', hp: 60, pos: [0, -0.2], r: 0.1 },
    { type: 'ammo_rack', hp: 80, pos: [0.2, 0.1], r: 0.15 },
    { type: 'fuel_tank', hp: 70, pos: [-0.2, 0.3], r: 0.12 },
    { type: 'commander_optic', hp: 40, pos: [0.1, -0.25], r: 0.06 },
    { type: 'gunner_optic', hp: 40, pos: [-0.1, -0.25], r: 0.06 },
    { type: 'radio', hp: 50, pos: [-0.3, 0.4], r: 0.08 },
  ];
  return defs.map((d, i) => ({
    id: `mod_${i}_${d.type}`,
    type: d.type,
    hp: d.hp,
    maxHp: d.hp,
    state: 'intact' as ModuleState,
    position: { x: d.pos[0], y: d.pos[1] },
    radius: d.r,
  }));
}
