/**
 * 战场地图与占领点系统
 *
 * 地图定义：尺寸、地形、占领区、出生点
 * 占领点状态机：空置 → 争夺中 → 占领中 → 已占领
 */

import type { Vec2, Team } from '../types';

export type Terrain = 'plain' | 'urban' | 'desert' | 'snow' | 'forest';

export interface CaptureZone {
  id: number;
  name: string;
  position: Vec2;
  radius: number;
  /** 当前占领方 */
  owner: Team | null;
  /** 占领进度 0-100 */
  progress: number;
  /** 当前正在占领的队伍 */
  contestingTeam: Team | null;
  /** 是否正在被双方争夺 */
  contested: boolean;
}

export interface BattleMap {
  id: string;
  name: string;
  size: { w: number; h: number };
  terrain: Terrain;
  captureZones: CaptureZone[];
  spawnPoints: { team: Team; positions: Vec2[] }[];
}

/** 占领参数 */
export const CAPTURE_RATE = 1.2;       // 每秒进度 %
export const CAPTURE_CONTEST_THRESHOLD = 50; // 进度 50% 后被夺回需重新争夺
export const CAPTURE_DECAY = 0.6;      // 无人时衰减

/**
 * 创建默认地图
 */
export function createDefaultMap(): BattleMap {
  return {
    id: 'eastern_europe',
    name: '东欧平原',
    size: { w: 2000, h: 2000 },
    terrain: 'plain',
    captureZones: [
      { id: 0, name: 'A 点', position: { x: 500, y: 1000 }, radius: 80, owner: null, progress: 0, contestingTeam: null, contested: false },
      { id: 1, name: 'B 点', position: { x: 1000, y: 1000 }, radius: 80, owner: null, progress: 0, contestingTeam: null, contested: false },
      { id: 2, name: 'C 点', position: { x: 1500, y: 1000 }, radius: 80, owner: null, progress: 0, contestingTeam: null, contested: false },
    ],
    spawnPoints: [
      { team: 'A', positions: [{ x: 200, y: 500 }, { x: 200, y: 1500 }] },
      { team: 'B', positions: [{ x: 1800, y: 500 }, { x: 1800, y: 1500 }] },
    ],
  };
}

/**
 * 更新占领点状态
 * @param zone 占领点
 * @param teamAInZone A 队在场人数
 * @param teamBInZone B 队在场人数
 * @param dt 时间步
 * @returns 是否发生占领完成事件
 */
export function updateCaptureZone(
  zone: CaptureZone,
  teamAInZone: number,
  teamBInZone: number,
  dt: number,
): { captured: boolean; byTeam: Team | null } {
  const aOnly = teamAInZone > 0 && teamBInZone === 0;
  const bOnly = teamBInZone > 0 && teamAInZone === 0;
  const both = teamAInZone > 0 && teamBInZone > 0;
  const none = teamAInZone === 0 && teamBInZone === 0;

  zone.contested = both;

  if (aOnly) {
    zone.contestingTeam = 'A';
    zone.progress += CAPTURE_RATE * dt * 20;
  } else if (bOnly) {
    zone.contestingTeam = 'B';
    zone.progress -= CAPTURE_RATE * dt * 20;
  } else if (both) {
    // 双方在场，进度不动
  } else if (none) {
    // 衰减回中
    if (zone.progress > 0) zone.progress -= CAPTURE_DECAY * dt * 10;
    if (zone.progress < 0) zone.progress += CAPTURE_DECAY * dt * 10;
    if (Math.abs(zone.progress) < 1) zone.progress = 0;
  }

  zone.progress = Math.max(-100, Math.min(100, zone.progress));

  // A 队占领完成
  if (zone.progress >= 100) {
    zone.owner = 'A';
    zone.progress = 100;
    return { captured: true, byTeam: 'A' };
  }
  // B 队占领完成
  if (zone.progress <= -100) {
    zone.owner = 'B';
    zone.progress = -100;
    return { captured: true, byTeam: 'B' };
  }

  // 已占领后被夺回（进度回归 0）
  if (zone.owner && Math.abs(zone.progress) < 10) {
    zone.owner = null;
  }

  return { captured: false, byTeam: null };
}

/**
 * 计算队伍占领点总数
 */
export function countZones(zones: CaptureZone[], team: Team): number {
  return zones.filter((z) => z.owner === team).length;
}

/**
 * 检查载具是否在某占领点内
 */
export function isInZone(pos: Vec2, zone: CaptureZone): boolean {
  const dx = pos.x - zone.position.x;
  const dy = pos.y - zone.position.y;
  return Math.hypot(dx, dy) <= zone.radius;
}
