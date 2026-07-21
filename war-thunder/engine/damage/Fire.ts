/**
 * 起火与燃烧系统
 *
 * - 燃油箱被击中 → 起火概率
 * - 起火后持续掉血，损伤相邻模块
 * - 灭火器/灭火系统可扑灭
 * - 火势等级 0-3
 */

import type { VehicleModule } from '../types';

export interface FireState {
  /** 是否起火 */
  burning: boolean;
  /** 火势等级 0-3 */
  intensity: number;
  /** 持续时间 s */
  duration: number;
  /** 已造成伤害 */
  totalDamage: number;
}

export function createFireState(): FireState {
  return { burning: false, intensity: 0, duration: 0, totalDamage: 0 };
}

/**
 * 尝试起火
 * @param fireChance 起火概率（来自模块 penalty）
 * @param rng 随机数
 */
export function tryIgnite(
  state: FireState,
  fireChance: number,
  rng: number,
): boolean {
  if (state.burning) return false;
  if (rng < fireChance) {
    state.burning = true;
    state.intensity = Math.min(3, Math.ceil(fireChance * 4));
    state.duration = 0;
    return true;
  }
  return false;
}

/**
 * 每帧更新火势
 * - 燃烧损伤相邻模块
 * - 持续 30s 后自动熄灭（模拟消防）
 * @returns 这一帧造成的伤害
 */
export function updateFire(
  state: FireState,
  modules: VehicleModule[],
  dt: number,
): number {
  if (!state.burning) return 0;
  state.duration += dt;

  // 每秒伤害 = 火势 × 5
  const dps = state.intensity * 5;
  const dmg = dps * dt;
  state.totalDamage += dmg;

  // 损伤发动机与燃油箱（相邻模块）
  for (const m of modules) {
    if (m.type === 'engine' || m.type === 'fuel_tank' || m.type === 'transmission') {
      if (m.state !== 'destroyed') {
        m.hp -= dmg * 0.5;
        if (m.hp <= 0) {
          m.hp = 0;
          m.state = 'destroyed';
        } else if (m.hp <= m.maxHp * 0.6) {
          m.state = 'damaged';
        }
      }
    }
  }

  // 30s 后自动熄灭（若无灭火器）
  if (state.duration >= 30) {
    extinguish(state);
  }

  return dmg;
}

/**
 * 灭火（玩家使用灭火器或灭火系统改装件）
 */
export function extinguish(state: FireState): boolean {
  if (!state.burning) return false;
  state.burning = false;
  state.intensity = 0;
  return true;
}

/**
 * 火势升级（被再次击中燃油箱）
 */
export function escalateFire(state: FireState): void {
  if (!state.burning) {
    state.burning = true;
    state.intensity = 1;
    state.duration = 0;
    return;
  }
  state.intensity = Math.min(3, state.intensity + 1);
}
