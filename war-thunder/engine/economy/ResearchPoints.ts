/**
 * 研究点（RP）与银狮（SL）系统
 *
 * RP 公式：
 *   RP_gain = baseRP × (1 + premium) × (1 + booster) × modPenalty
 *   baseRP = Σ(击毁 + 占领 + 协助 + 时长)
 *   modPenalty = 0.9（未完全改装的载具）
 *
 * SL 公式类似，但侧重击杀与活动
 */

import type { VehicleDefinition } from '../types';
import { brRewardMultiplier } from './BattleRating';

export interface BattlePerformance {
  kills: number;
  caps: number;
  assists: number;
  /** 总伤害 */
  damage: number;
  /** 在场时长 s */
  timeAlive: number;
  /** 是否胜利 */
  victory: boolean;
}

export interface RewardBreakdown {
  rp: number;
  sl: number;
  details: { source: string; rp: number; sl: number }[];
}

const RP_PER_KILL = 200;
const RP_PER_CAP = 300;
const RP_PER_ASSIST = 80;
const RP_PER_MINUTE = 60;
const RP_VICTORY_BONUS = 1.5;

const SL_PER_KILL = 800;
const SL_PER_CAP = 1200;
const SL_PER_ASSIST = 300;
const SL_PER_MINUTE = 200;

/**
 * 计算单场奖励
 */
export function calculateRewards(
  perf: BattlePerformance,
  playerVehicle: VehicleDefinition,
  enemyBR: number,
  options: { premium?: boolean; booster?: number; fullyUpgraded?: boolean } = {},
): RewardBreakdown {
  const { premium = false, booster = 0, fullyUpgraded = false } = options;
  const brMult = brRewardMultiplier(enemyBR, playerVehicle.battleRating);

  const premiumMult = premium ? 1.5 : 1.0;
  const boosterMult = 1 + booster;
  const modPenalty = fullyUpgraded ? 1.0 : 0.9;
  const victoryMult = perf.victory ? RP_VICTORY_BONUS : 1.0;

  const baseMultiplier = premiumMult * boosterMult * modPenalty;

  const minutes = perf.timeAlive / 60;
  const details: RewardBreakdown['details'] = [];

  // 击毁
  const killRp = perf.kills * RP_PER_KILL * brMult * baseMultiplier * victoryMult;
  const killSl = perf.kills * SL_PER_KILL * brMult * premiumMult * victoryMult;
  if (perf.kills > 0) {
    details.push({ source: `击毁 ×${perf.kills}`, rp: Math.round(killRp), sl: Math.round(killSl) });
  }

  // 占领
  const capRp = perf.caps * RP_PER_CAP * baseMultiplier * victoryMult;
  const capSl = perf.caps * SL_PER_CAP * premiumMult * victoryMult;
  if (perf.caps > 0) {
    details.push({ source: `占领 ×${perf.caps}`, rp: Math.round(capRp), sl: Math.round(capSl) });
  }

  // 协助
  const assistRp = perf.assists * RP_PER_ASSIST * baseMultiplier;
  const assistSl = perf.assists * SL_PER_ASSIST * premiumMult;
  if (perf.assists > 0) {
    details.push({ source: `协助 ×${perf.assists}`, rp: Math.round(assistRp), sl: Math.round(assistSl) });
  }

  // 时长
  const timeRp = minutes * RP_PER_MINUTE * baseMultiplier;
  const timeSl = minutes * SL_PER_MINUTE * premiumMult;
  if (minutes > 0) {
    details.push({ source: `在场均时 ${minutes.toFixed(1)} 分`, rp: Math.round(timeRp), sl: Math.round(timeSl) });
  }

  // 伤害奖励（每 1000 伤害 50 RP）
  const dmgRp = (perf.damage / 1000) * 50 * baseMultiplier;
  const dmgSl = (perf.damage / 1000) * 150 * premiumMult;
  if (perf.damage > 0) {
    details.push({ source: `造成伤害 ${perf.damage.toFixed(0)}`, rp: Math.round(dmgRp), sl: Math.round(dmgSl) });
  }

  const totalRp = Math.round(killRp + capRp + assistRp + timeRp + dmgRp);
  const totalSl = Math.round(killSl + capSl + assistSl + timeSl + dmgSl);

  return { rp: totalRp, sl: totalSl, details };
}

/**
 * 玩家档案（持久化）
 */
export class PlayerProfile {
  silverLions: number;
  goldenEagles: number;
  researchPoints: Record<string, number>; // vehicleId → 已累积 RP
  researchedVehicles: Set<string>;
  ownedVehicles: Set<string>;

  constructor(
    sl: number = 50000,
    ge: number = 100,
  ) {
    this.silverLions = sl;
    this.goldenEagles = ge;
    this.researchPoints = {};
    this.researchedVehicles = new Set();
    this.ownedVehicles = new Set();
  }

  /** 累积某载具的 RP */
  addResearchPoints(vehicleId: string, rp: number): void {
    this.researchPoints[vehicleId] = (this.researchPoints[vehicleId] ?? 0) + rp;
  }

  /** 检查载具 RP 是否已满 */
  isResearchComplete(vehicleId: string, cost: number): boolean {
    return (this.researchPoints[vehicleId] ?? 0) >= cost;
  }

  /** 完成研发 */
  completeResearch(vehicleId: string): void {
    this.researchedVehicles.add(vehicleId);
  }

  /** 购买载具 */
  purchaseVehicle(vehicleId: string, costSl: number): boolean {
    if (this.silverLions < costSl) return false;
    this.silverLions -= costSl;
    this.ownedVehicles.add(vehicleId);
    return true;
  }

  /** 应用一场战斗的奖励 */
  applyRewards(
    rewards: RewardBreakdown,
    researchedVehicleId: string,
  ): void {
    this.silverLions += rewards.sl;
    this.addResearchPoints(researchedVehicleId, rewards.rp);
  }
}
