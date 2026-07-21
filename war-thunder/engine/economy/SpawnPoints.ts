/**
 * 出生点数系统（RB/SB 模式）
 *
 * 起始 150 点，击毁敌车 +50~100，占领点 +100
 * 召唤载具消耗：飞机 > 直升机 > 坦克
 */

import type { VehicleClass, BattleMode } from '../types';

/** 起始点数 */
export const INITIAL_SPAWN_POINTS = 150;

/** 事件奖励 */
export const REWARDS = {
  killBase: 50,        // 击毁基础
  killPerBr: 10,       // 每 BR 差额外
  capZone: 100,        // 占领点
  assist: 30,          // 协助击毁
  scoutBonus: 20,      // 侦察奖励
} as const;

/** 召唤消耗（按载具类型与 BR） */
export function spawnCost(
  vehicleClass: VehicleClass,
  br: number,
  mode: BattleMode,
): number {
  if (mode === 'arcade') return 0; // 街机不消耗

  // 飞行器消耗高
  const isHeli = vehicleClass === 'heli';

  let base = 100;
  if (isHeli) base = 380;
  else if (vehicleClass === 'bomber') base = 400;
  else if (vehicleClass === 'attacker') base = 320;
  else if (vehicleClass === 'fighter') base = 280;
  else if (vehicleClass === 'jet') base = 340;

  // BR 修正
  const brFactor = 1 + (br - 5) * 0.05;
  return Math.round(base * Math.max(0.5, brFactor));
}

/**
 * 计算击毁奖励
 */
export function killReward(enemyBR: number, playerBR: number): number {
  const diff = enemyBR - playerBR;
  const bonus = Math.max(0, diff) * REWARDS.killPerBr;
  return REWARDS.killBase + Math.round(bonus);
}

/**
 * 玩家点数状态
 */
export class SpawnPointTracker {
  points: number;

  constructor(initial: number = INITIAL_SPAWN_POINTS) {
    this.points = initial;
  }

  canSpawn(cost: number): boolean {
    return this.points >= cost;
  }

  spend(cost: number): boolean {
    if (this.points < cost) return false;
    this.points -= cost;
    return true;
  }

  add(amount: number): void {
    this.points += amount;
  }

  /** 击毁敌车 */
  onKill(enemyBR: number, playerBR: number): number {
    const reward = killReward(enemyBR, playerBR);
    this.add(reward);
    return reward;
  }

  /** 占领点 */
  onCapture(): number {
    this.add(REWARDS.capZone);
    return REWARDS.capZone;
  }

  /** 协助 */
  onAssist(): number {
    this.add(REWARDS.assist);
    return REWARDS.assist;
  }
}
