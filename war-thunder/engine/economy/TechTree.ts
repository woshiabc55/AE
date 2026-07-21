/**
 * 科技树 — 10 国 × 兵种树拓扑
 *
 * 每辆载具有 prerequisites（前置载具 id）
 * 解锁规则：前置完成 + RP 攒够 + SL 攒够
 */

import type { Nation, VehicleClass } from '../types';
import { VEHICLE_DATABASE, vehiclesByNation } from '../data/vehicles';

/** 兵种分组（地面/空中/海军） */
export type Branch = 'ground' | 'air' | 'naval';

const GROUND_CLASSES: VehicleClass[] = [
  'light_tank', 'medium_tank', 'heavy_tank', 'tank_destroyer', 'spaa', 'spg',
];
const AIR_CLASSES: VehicleClass[] = [
  'fighter', 'attacker', 'bomber', 'jet', 'heli',
];

export function classToBranch(cls: VehicleClass): Branch {
  if (GROUND_CLASSES.includes(cls)) return 'ground';
  if (AIR_CLASSES.includes(cls)) return 'air';
  return 'naval';
}

/**
 * 获取某国某兵种的科技树节点
 */
export function getTechTreeNodes(nation: Nation, branch: Branch) {
  return vehiclesByNation(nation)
    .filter((v) => classToBranch(v.type) === branch)
    .sort((a, b) => a.rank - b.rank || a.battleRating - b.battleRating);
}

/**
 * 检查载具是否可研发
 * @param researched 已研发载具 id 集合
 */
export function canResearch(
  vehicleId: string,
  researched: Set<string>,
): boolean {
  const v = VEHICLE_DATABASE.find((x) => x.id === vehicleId);
  if (!v) return false;
  if (v.prerequisites.length === 0) return true; // 起始载具
  return v.prerequisites.every((pre) => researched.has(pre));
}

/**
 * 检查载具是否可购买
 */
export function canPurchase(
  vehicleId: string,
  researched: Set<string>,
  silverLions: number,
): boolean {
  if (!researched.has(vehicleId)) return false;
  const v = VEHICLE_DATABASE.find((x) => x.id === vehicleId);
  if (!v) return false;
  return silverLions >= v.cost.sl;
}

/**
 * 获取某载具后续解锁的载具
 */
export function getUnlockables(vehicleId: string): string[] {
  return VEHICLE_DATABASE
    .filter((v) => v.prerequisites.includes(vehicleId))
    .map((v) => v.id);
}

/**
 * 整棵科技树的拓扑排序（按 Rank 与 BR）
 */
export function techTreeOrder(nation: Nation, branch: Branch): string[] {
  const nodes = getTechTreeNodes(nation, branch);
  return nodes.map((n) => n.id);
}

/**
 * 全部国家列表
 */
export const ALL_NATIONS: Nation[] = [
  'usa', 'germany', 'ussr', 'britain', 'japan',
  'china', 'france', 'italy', 'sweden', 'israel',
];
