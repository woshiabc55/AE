/**
 * 跳弹判定 — 依弹种、入射角、口径比
 *
 * 跳弹临界角（概率曲线）：
 * - AP ≈ 70° 开始，85° 必跳
 * - APCR ≈ 65° 开始
 * - HEAT / HE / HESH 不跳弹
 * - 口径 ≥ 装甲厚度 × 1.3 时降低跳弹概率
 */

import type { ShellDefinition, ArmorPlate } from '../types';
import { overmatchRatio, isCaliberOvermatch, isHardOvermatch } from './Armor';

/** 跳弹结果 */
export interface RicochetResult {
  /** 是否跳弹 */
  ricocheted: boolean;
  /** 跳弹后新方向（度） */
  newHeading?: number;
  /** 是否因口径压扁强制击穿（不跳弹） */
  forcedPenetration: boolean;
}

/**
 * 跳弹概率（0-1）
 * 基于弹种跳弹角曲线 + 口径修正
 */
export function ricochetProbability(
  impactAngle: number,
  shell: ShellDefinition,
  plate: ArmorPlate,
): number {
  // 化学能弹不跳弹
  if (shell.isChemical) return 0;

  const { p0, p50, p100 } = shell.ricochetAngle;
  // 口径修正：口径压扁降低跳弹
  const ratio = overmatchRatio(shell, plate);
  if (isHardOvermatch(ratio)) return 0; // 直接击穿

  // 入射角低于 p0 → 不跳
  if (impactAngle <= p0) return 0;
  // 入射角高于 p100 → 必跳
  if (impactAngle >= p100) return 1;

  // 在 p0-p100 之间插值（用 p50 做非线性曲线）
  let prob: number;
  if (impactAngle <= p50) {
    const t = (impactAngle - p0) / (p50 - p0);
    prob = t * 0.5;
  } else {
    const t = (impactAngle - p50) / (p100 - p50);
    prob = 0.5 + t * 0.5;
  }

  // 口径过压修正：1.3 倍口径 → 跳弹概率减半
  if (isCaliberOvermatch(ratio)) {
    prob *= 0.5;
  }
  return prob;
}

/**
 * 执行跳弹判定
 * @param impactAngle 入射角（度，0=垂直，90=平行）
 * @param shell 弹药
 * @param plate 装甲板
 * @param rng 随机数生成器（0-1）
 */
export function resolveRicochet(
  impactAngle: number,
  shell: ShellDefinition,
  plate: ArmorPlate,
  rng: number,
): RicochetResult {
  const ratio = overmatchRatio(shell, plate);

  // 口径压扁：直接击穿
  if (isHardOvermatch(ratio)) {
    return { ricocheted: false, forcedPenetration: true };
  }

  const prob = ricochetProbability(impactAngle, shell, plate);
  if (rng < prob) {
    // 跳弹：反射方向（简化为反弹 ±15-30°）
    const deflection = 15 + rng * 30;
    return {
      ricocheted: true,
      newHeading: deflection,
      forcedPenetration: false,
    };
  }

  return { ricocheted: false, forcedPenetration: false };
}

/**
 * 默认跳弹角曲线（按弹种）
 */
export function defaultRicochetCurve(shellType: ShellDefinition['type']): {
  p0: number;
  p50: number;
  p100: number;
} {
  switch (shellType) {
    case 'ap':
    case 'aphe':
    case 'apc':
    case 'apbc':
    case 'aphebc':
      return { p0: 48, p50: 63, p100: 85 };
    case 'apcr':
      return { p0: 45, p50: 60, p100: 80 };
    case 'apds':
      return { p0: 50, p50: 65, p100: 82 };
    case 'apfsds':
      return { p0: 55, p50: 70, p100: 82 }; // 现代长杆较不易跳
    case 'heat':
    case 'heat_fs':
    case 'he':
    case 'hesh':
    case 'atgm':
      return { p0: 90, p50: 90, p100: 90 }; // 不跳弹
    default:
      return { p0: 48, p50: 63, p100: 85 };
  }
}
