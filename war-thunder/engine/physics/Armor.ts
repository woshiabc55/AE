/**
 * 装甲计算 — 视线厚度、转正、ERA 消耗
 *
 * 核心公式：LoS = thickness / cos(θ_after_normalization)
 * 参考：https://wiki.warthunder.com/661-shell-normalization-against-angled-armor
 */

import type { ArmorPlate, ShellDefinition, ArmorMaterial } from '../types';
import { degToRad } from '../core/Vector2';

/**
 * 计算转正后的有效入射角
 * @param impactAngle 原始入射角（度，0=垂直）
 * @param shell 弹药定义
 */
export function applyNormalization(impactAngle: number, shell: ShellDefinition): number {
  // 化学能弹无转正
  if (shell.isChemical) return impactAngle;
  const norm = shell.normalization;
  return Math.max(0, impactAngle - norm);
}

/**
 * 视线厚度（Line of Sight）
 * @param plate 装甲板
 * @param effectiveAngle 转正后的入射角（度）
 */
export function lineOfSightThickness(plate: ArmorPlate, effectiveAngle: number): number {
  // 装甲自身倾角 + 入射角 的综合
  // 简化：使用入射角相对装甲法线的角度
  const totalAngle = plate.angle + effectiveAngle;
  const cos = Math.cos(degToRad(Math.min(totalAngle, 89)));
  return plate.thickness / Math.max(cos, 0.01);
}

/**
 * 处理 ERA 装甲：化学能弹 / 动能弹消耗 ERA 块
 * @returns 处理后的装甲板（ERA 被消耗则降级为 composite 或 homogeneous）
 */
export function consumeEra(plate: ArmorPlate, shell: ShellDefinition): ArmorPlate {
  if (plate.material !== 'era' || !plate.eraBlocks || plate.eraBlocks <= 0) {
    return plate;
  }

  // ERA 对化学能弹效果显著（串联 HEAT 可破）
  // 对动能弹削减穿深 30%
  const blocksAfter = plate.eraBlocks - 1;
  const depleted = blocksAfter <= 0;

  return {
    ...plate,
    eraBlocks: blocksAfter,
    // ERA 耗尽后装甲降级
    material: depleted ? 'composite' : 'era',
    // ERA 消耗后实际装甲等效降低（化学能弹尤其）
    thickness: shell.isChemical
      ? plate.thickness * (depleted ? 0.3 : 0.6)
      : plate.thickness * (depleted ? 0.85 : 0.95),
  };
}

/**
 * 复合装甲对化学能弹的削减
 * 现代复合装甲对 HEAT 削减可达 50%
 */
export function compositePenalty(plate: ArmorPlate, shell: ShellDefinition): number {
  if (plate.material !== 'composite') return 1;
  if (shell.isChemical) return 0.5; // 化学能穿深减半
  return 0.9; // 动能弹削减 10%
}

/**
 * 判断是否为大口径压扁击穿
 * 口径 / 装甲厚度 ≥ 10 → 直接击穿
 * 口径 / 装甲厚度 ≥ 1.3 → 降低跳弹概率
 */
export function overmatchRatio(shell: ShellDefinition, plate: ArmorPlate): number {
  return shell.caliber / plate.thickness;
}

export function isHardOvermatch(ratio: number): boolean {
  return ratio >= 10;
}

export function isCaliberOvermatch(ratio: number): boolean {
  return ratio >= 1.3;
}

/**
 * 装甲材质判定工具
 */
export function isReactive(material: ArmorMaterial): boolean {
  return material === 'era';
}
