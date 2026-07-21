/**
 * 乘员系统 — 阵亡、替补、全员淘汰
 *
 * 乘员位置近似：
 * - commander: 炮塔内
 * - gunner: 炮塔内
 * - driver: 车体前部
 * - loader: 炮塔后部
 * - mgunner: 车体前部
 *
 * 阵亡后经 replacementTime 秒由其他乘员接管
 */

import type { CrewMember, CrewRole, SpallCone, Vec2 } from '../types';
import { dist } from '../core/Vector2';

/** 乘员默认位置（载具本地坐标） */
export const CREW_POSITIONS: Record<CrewRole, Vec2> = {
  commander: { x: 0.1, y: -0.2 },
  gunner: { x: -0.05, y: -0.2 },
  driver: { x: 0, y: 0.4 },
  loader: { x: 0.2, y: -0.15 },
  mgunner: { x: 0.3, y: 0.3 },
};

/** 替补时间（秒） */
export const REPLACEMENT_TIME: Record<CrewRole, number> = {
  commander: 8,
  gunner: 10,
  driver: 12,
  loader: 6,
  mgunner: 5,
};

/**
 * 创建默认乘员组
 */
export function createDefaultCrew(): CrewMember[] {
  const roles: CrewRole[] = ['commander', 'gunner', 'driver', 'loader', 'mgunner'];
  return roles.map((role) => ({
    role,
    alive: true,
    skill: 50,
    replacementTimer: 0,
  }));
}

/**
 * 检查破片锥是否击中乘员
 * @returns 被击中的乘员角色列表
 */
export function checkCrewHits(
  crew: CrewMember[],
  cone: SpallCone,
): CrewRole[] {
  const hit: CrewRole[] = [];
  for (const member of crew) {
    if (!member.alive) continue;
    const pos = CREW_POSITIONS[member.role];
    const d = dist(pos, cone.origin);
    // 乘员比模块脆弱，范围略小但伤害阈值低
    if (d <= cone.distance * 0.8) {
      // 概率判定（距离越近概率越高）
      const prob = 1 - d / (cone.distance * 0.8);
      if (Math.random() < prob * 0.7) {
        hit.push(member.role);
      }
    }
  }
  return hit;
}

/**
 * 杀死乘员
 */
export function killCrewMember(crew: CrewMember[], role: CrewRole): boolean {
  const m = crew.find((c) => c.role === role);
  if (!m || !m.alive) return false;
  m.alive = false;
  m.replacementTimer = REPLACEMENT_TIME[role];
  return true;
}

/**
 * 每帧更新乘员替补计时
 * @returns 是否有乘员完成替补
 */
export function updateCrewReplacement(crew: CrewMember[], dt: number): CrewRole[] {
  const completed: CrewRole[] = [];
  for (const m of crew) {
    if (!m.alive && m.replacementTimer > 0) {
      m.replacementTimer -= dt;
      if (m.replacementTimer <= 0) {
        m.replacementTimer = 0;
        // 替补完成：复活但技能降低
        m.alive = true;
        m.skill = Math.max(20, m.skill - 15);
        completed.push(m.role);
      }
    }
  }
  return completed;
}

/**
 * 检查全员阵亡
 */
export function isAllCrewDead(crew: CrewMember[]): boolean {
  // 替补中的乘员视为"待恢复"，但若所有乘员都阵亡且无人能替补 → 淘汰
  return crew.every((c) => !c.alive);
}

/**
 * 检查关键乘员状态（影响载具操作）
 */
export function getEffectiveCrewStatus(crew: CrewMember[]): {
  hasCommander: boolean;
  hasGunner: boolean;
  hasDriver: boolean;
  hasLoader: boolean;
  aliveCount: number;
} {
  return {
    hasCommander: crew.find((c) => c.role === 'commander')?.alive ?? false,
    hasGunner: crew.find((c) => c.role === 'gunner')?.alive ?? false,
    hasDriver: crew.find((c) => c.role === 'driver')?.alive ?? false,
    hasLoader: crew.find((c) => c.role === 'loader')?.alive ?? false,
    aliveCount: crew.filter((c) => c.alive).length,
  };
}

/**
 * 装填时间受装填手存活与技能影响
 */
export function effectiveReloadTime(
  baseReload: number,
  crew: CrewMember[],
): number {
  const loader = crew.find((c) => c.role === 'loader');
  if (!loader) return baseReload * 3;
  if (!loader.alive) return baseReload * 2.5; // 替补中
  // 技能修正：50 技能 = 1x，100 技能 = 0.7x
  const skillFactor = 1 - (loader.skill - 50) / 50 * 0.3;
  return baseReload * Math.max(0.7, skillFactor);
}
