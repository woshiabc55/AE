/**
 * 命中解析器 — 整合装甲、穿深、跳弹、破片的完整命中判定
 *
 * 流程（严格遵循 docs/logic-framework.md §3.2）：
 * 1. 口径/厚度 ≥ 10 → 直接击穿
 * 2. 入射角 ≥ 跳弹角 → 检查口径修正 → 跳弹或强制击穿
 * 3. 应用转正角
 * 4. 计算视线厚度 LoS
 * 5. 计算着速对应穿深
 * 6. 穿深 ≥ LoS → 击穿，生成破片锥
 */

import type {
  ShellDefinition,
  ArmorPlate,
  HitContext,
  HitResult,
  SpallCone,
  Vec2,
} from '../types';
import {
  applyNormalization,
  lineOfSightThickness,
  consumeEra,
  compositePenalty,
  overmatchRatio,
  isHardOvermatch,
} from './Armor';
import { resolveRicochet } from './Ricochet';
import { computePenetration } from './Penetration';
import { generateSpallCone } from './Spalling';

export interface ResolveHitOptions {
  /** 随机数（用于跳弹判定） */
  rng: number;
  /** 命中点（载具本地坐标，用于破片锥原点） */
  hitPoint: Vec2;
}

/**
 * 解析一次命中
 */
export function resolveHit(ctx: HitContext, opts: ResolveHitOptions): HitResult {
  const { shell, impactVelocity, impactAngle, plate } = ctx;

  // 第 0 步：化学能弹消耗 ERA
  const effectivePlate = consumeEra(plate, shell);

  // 第 1 步：口径压扁直接击穿
  const ratio = overmatchRatio(shell, effectivePlate);
  if (isHardOvermatch(ratio)) {
    return {
      outcome: 'overmatch',
      spallCone: generateSpallCone(opts.hitPoint, shell.caliber * 5, shell.caliber),
    };
  }

  // 第 2 步：跳弹判定
  const ricochet = resolveRicochet(impactAngle, shell, effectivePlate, opts.rng);
  if (ricochet.ricocheted) {
    return { outcome: 'bounced', newHeading: ricochet.newHeading ?? 0 };
  }
  if (ricochet.forcedPenetration) {
    // 口径修正强制击穿
    return {
      outcome: 'penetrated',
      spallCone: generateSpallCone(opts.hitPoint, shell.caliber * 3, shell.caliber),
    };
  }

  // 第 3 步：应用转正角
  const effectiveAngle = applyNormalization(impactAngle, shell);

  // 第 4 步：计算视线厚度
  let losThickness = lineOfSightThickness(effectivePlate, effectiveAngle);

  // 复合装甲削减
  const penalty = compositePenalty(effectivePlate, shell);
  losThickness = losThickness / penalty; // 削减后实际需要击穿的等效降低

  // 第 5 步：计算穿深
  const penetration = computePenetration(shell, impactVelocity);

  // 化学能弹：HEAT 金属射流不受角度影响，但受复合装甲削减
  // 动能弹：用 LoS 比较
  const effectivePenetration = shell.isChemical
    ? penetration // 化学能固定
    : penetration;

  // 第 6 步：判定击穿
  if (effectivePenetration >= losThickness) {
    const cone: SpallCone = generateSpallCone(
      opts.hitPoint,
      Math.min(effectivePenetration, losThickness * 1.5),
      shell.caliber,
    );
    return { outcome: 'penetrated', spallCone: cone };
  }

  return { outcome: 'blocked' };
}

/**
 * 简化命中：给定穿深与视线厚度直接比较
 * 用于 UI 预测展示
 */
export function predictPenetration(
  penetration: number,
  losThickness: number,
): boolean {
  return penetration >= losThickness;
}

/**
 * HESH 特殊处理：碎甲不依赖穿深，而是装甲厚度 ≤ 1.2×口径 → 崩落
 */
export function resolveHesh(
  shell: ShellDefinition,
  plate: ArmorPlate,
  hitPoint: Vec2,
): HitResult {
  if (plate.thickness <= 1.2 * shell.caliber) {
    return {
      outcome: 'penetrated',
      spallCone: generateSpallCone(hitPoint, shell.caliber * 2, shell.caliber),
    };
  }
  return { outcome: 'blocked' };
}
