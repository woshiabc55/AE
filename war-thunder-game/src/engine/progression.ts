// engine/progression.ts
// 研发与经济系统

import { ECONOMY, REWARD } from './constants';
import { MatchResult, MatchStats } from './types';

// 计算维修费
export function calcRepairCost(br: number): number {
  for (const r of ECONOMY.REPAIR_BY_BR) {
    if (br <= r.br) return r.cost;
  }
  return ECONOMY.REPAIR_BY_BR[ECONOMY.REPAIR_BY_BR.length - 1].cost;
}

// 计算战斗奖励
export function calcMatchRewards(
  stats: MatchStats,
  win: boolean,
  draw: boolean,
  playerBR: number
): MatchResult {
  let rp: number = ECONOMY.BASE_RP_PER_MATCH;
  rp += stats.kills * REWARD.KILL;
  rp += stats.assists * REWARD.ASSIST;
  rp += stats.captureScore * REWARD.CAPTURE;
  rp += stats.hits * REWARD.HIT;
  rp += stats.moduleDestroyed * REWARD.MODULE_DAMAGE;
  if (win) rp = Math.floor(rp * REWARD.WIN_BONUS);
  else if (draw) rp = Math.floor(rp * 1.1);

  let sl: number = Math.floor(rp * REWARD.RP_TO_SL) + ECONOMY.BASE_SL_PER_MATCH;
  const repair = calcRepairCost(playerBR);
  sl -= repair;
  if (sl < 0) sl = 0;

  const finalStats: MatchStats = {
    kills: stats.kills,
    assists: stats.assists,
    hits: stats.hits,
    moduleDestroyed: stats.moduleDestroyed,
    captureScore: stats.captureScore,
    rpEarned: rp,
    slEarned: sl,
    damageDealt: stats.damageDealt,
  };

  return {
    win,
    draw,
    stats: finalStats,
    rewards: { rp, sl },
    repairCost: repair,
  };
}

// 载具购买价
export function calcVehicleCost(tier: 1 | 2 | 3 | 4 | 5): number {
  return ECONOMY.COST_BY_TIER[tier];
}

// 研发进度百分比
export function researchProgress(currentRp: number, requiredRp: number): number {
  return Math.min(1, currentRp / requiredRp);
}
