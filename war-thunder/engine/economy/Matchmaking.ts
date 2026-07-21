/**
 * 匹配系统 — 模拟匹配并生成敌方队列
 */

import type { BattleMode, Team, VehicleDefinition } from '../types';
import { VEHICLE_DATABASE, vehiclesByBr } from '../data/vehicles';
import { lineupBattleRating, matchBracket } from './BattleRating';

export interface MatchLineup {
  team: Team;
  vehicles: VehicleDefinition[];
  br: number;
}

export interface MatchResult {
  playerTeam: Team;
  enemyTeam: Team;
  playerLineup: MatchLineup;
  enemyLineup: MatchLineup;
  br: number;
  mode: BattleMode;
}

/**
 * 生成敌方队列
 * - 从数据库中筛选 BR 匹配区间的载具
 * - 随机选 3-5 辆
 */
export function generateEnemyLineup(
  playerBR: number,
  mode: BattleMode,
  count: number = 4,
): VehicleDefinition[] {
  const bracket = matchBracket(playerBR);
  const candidates = vehiclesByBr(bracket.min, bracket.max);
  if (candidates.length === 0) return [];

  // 随机选 count 辆（不重复）
  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * 执行匹配
 */
export function matchmake(
  playerVehicleIds: string[],
  mode: BattleMode,
): MatchResult {
  const playerBR = lineupBattleRating(playerVehicleIds, mode);
  const playerVehicles = playerVehicleIds
    .map((id) => VEHICLE_DATABASE.find((v) => v.id === id))
    .filter((v): v is VehicleDefinition => v !== undefined);

  const enemyVehicles = generateEnemyLineup(playerBR, mode);

  return {
    playerTeam: 'A',
    enemyTeam: 'B',
    playerLineup: { team: 'A', vehicles: playerVehicles, br: playerBR },
    enemyLineup: { team: 'B', vehicles: enemyVehicles, br: playerBR },
    br: playerBR,
    mode,
  };
}

/**
 * 估算匹配等待时间（模拟）
 */
export function estimateWaitTime(br: number): number {
  // 主流 BR（5-8）等待短，边缘 BR 等待长
  if (br >= 5 && br <= 8) return 8 + Math.random() * 12;
  if (br >= 9) return 15 + Math.random() * 20;
  return 12 + Math.random() * 15;
}
