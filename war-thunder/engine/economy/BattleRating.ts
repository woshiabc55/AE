/**
 * 战斗等级（BR）计算与匹配
 *
 * 规则：
 * - 出击队列 BR = max(队列中所有载具 BR)
 * - 匹配区间 = [playerBR - 1.0, playerBR + 1.0]
 * - 街机/现实/模拟三种模式 BR 可能不同
 */

import type { BattleMode } from '../types';
import { VEHICLE_MAP } from '../data/vehicles';

/**
 * 计算出击队列的最高 BR
 */
export function lineupBattleRating(
  vehicleIds: string[],
  mode: BattleMode = 'arcade',
): number {
  let max = 1.0;
  for (const id of vehicleIds) {
    const v = VEHICLE_MAP[id];
    if (!v) continue;
    const br = mode === 'arcade' ? v.battleRating : v.battleRatingRB;
    if (br > max) max = br;
  }
  return max;
}

/**
 * 匹配区间
 */
export function matchBracket(playerBR: number): { min: number; max: number } {
  return {
    min: Math.max(1.0, playerBR - 1.0),
    max: playerBR + 1.0,
  };
}

/**
 * 检查敌方载具是否在匹配区间内
 */
export function isInMatch(
  enemyBR: number,
  playerBR: number,
): boolean {
  const bracket = matchBracket(playerBR);
  return enemyBR >= bracket.min && enemyBR <= bracket.max;
}

/**
 * 计算 BR 差异带来的奖励倍率
 * 击毁高 BR 敌人奖励更高
 */
export function brRewardMultiplier(
  enemyBR: number,
  playerBR: number,
): number {
  const diff = enemyBR - playerBR;
  if (diff >= 1.0) return 1.5;
  if (diff >= 0.5) return 1.25;
  if (diff >= -0.5) return 1.0;
  if (diff >= -1.0) return 0.85;
  return 0.7;
}

/**
 * BR 数值格式化（如 5.7）
 */
export function formatBR(br: number): string {
  return br.toFixed(1);
}
