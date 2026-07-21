/**
 * 破片锥（Spall Cone）生成
 *
 * 击穿装甲后，弹丸与装甲碎片以锥形飞散，损伤内部模块与乘员
 * - 锥角：约 60°
 * - 破片数：与穿深成正比，10-30 片
 * - 飞散距离：穿深 × 0.4 mm
 * - 模块伤害：距命中点距离反比衰减
 */

import type { SpallCone, Vec2, VehicleModule } from '../types';
import { dist } from '../core/Vector2';

/**
 * 生成破片锥
 * @param origin 击穿点（载具本地坐标）
 * @param penetration 实际穿深 mm
 * @param caliber 口径 mm
 */
export function generateSpallCone(
  origin: Vec2,
  penetration: number,
  caliber: number,
): SpallCone {
  // 破片数：口径越大、穿深越深，破片越多
  const baseCount = 10;
  const penFactor = Math.min(penetration / 100, 20);
  const caliberFactor = Math.min(caliber / 50, 10);
  const fragments = Math.round(baseCount + penFactor + caliberFactor);

  // 飞散距离 = 穿深 × 0.4 mm（转内部坐标用相对值）
  const distance = Math.max(penetration * 0.4, 200);

  // 单片伤害
  const damage = (penetration * caliber) / 4000;

  return {
    origin,
    angle: 60,
    fragments,
    distance,
    damage,
  };
}

/**
 * 检查模块是否在破片锥范围内
 */
export function isModuleInCone(
  module: VehicleModule,
  cone: SpallCone,
): boolean {
  const d = dist(module.position, cone.origin);
  return d <= cone.distance + module.radius;
}

/**
 * 计算破片对模块的伤害（距离衰减）
 */
export function spallDamageToModule(
  module: VehicleModule,
  cone: SpallCone,
): number {
  const d = dist(module.position, cone.origin);
  // 距离衰减：线性
  const attenuation = Math.max(0, 1 - d / cone.distance);
  return cone.damage * attenuation;
}

/**
 * 检查乘员是否被破片击中
 * 乘员位置近似取模块位置（commander/gunner 在炮塔，driver 在车体前部）
 */
export function isCrewInCone(
  crewPosition: Vec2,
  cone: SpallCone,
): boolean {
  const d = dist(crewPosition, cone.origin);
  return d <= cone.distance * 0.8; // 乘员比模块更脆弱但范围略小
}

/**
 * 应用破片锥到载具内部
 * @returns 受影响的模块 id 与伤害
 */
export function applySpallCone(
  modules: VehicleModule[],
  cone: SpallCone,
): Array<{ moduleId: string; damage: number }> {
  const hits: Array<{ moduleId: string; damage: number }> = [];
  for (const m of modules) {
    if (m.state === 'destroyed') continue;
    if (isModuleInCone(m, cone)) {
      const dmg = spallDamageToModule(m, cone);
      if (dmg > 0) hits.push({ moduleId: m.id, damage: dmg });
    }
  }
  return hits;
}
