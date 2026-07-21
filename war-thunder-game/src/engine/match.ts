// engine/match.ts
// 战斗规则：据点占领、计分、胜负判定

import { CapturePoint, MatchState, VehicleInstance, Team } from './types';
import { MATCH } from './constants';

// 据点占领更新
export function updateCapturePoints(state: MatchState, dt: number): void {
  for (const cp of state.capturePoints) {
    // 统计据点附近的双方人数
    let red = 0, blue = 0;
    for (const v of state.vehicles) {
      if (!v.isAlive) continue;
      const dx = v.position.x - cp.position.x;
      const dz = v.position.z - cp.position.z;
      if (dx * dx + dz * dz < cp.radius * cp.radius) {
        if (v.team === 'red') red++;
        else blue++;
      }
    }
    cp.contesters = { red, blue };
    if (red > 0 && blue === 0) {
      // 红方占领中
      cp.capturing = 'red';
      cp.progress += dt / MATCH.CAPTURE_RATE_PER_PLAYER / red;
    } else if (blue > 0 && red === 0) {
      cp.capturing = 'blue';
      cp.progress += dt / MATCH.CAPTURE_RATE_PER_PLAYER / blue;
    } else if (red === 0 && blue === 0) {
      // 中立化
      if (cp.progress > 0) cp.progress -= dt * 0.05;
    } else {
      // 争夺中
      cp.capturing = null;
    }
    if (cp.progress >= 1) {
      cp.owner = cp.capturing as Team;
      cp.progress = 0;
    }
    if (cp.progress <= 0 && !cp.owner) {
      cp.progress = 0;
    }
  }
  // 计分
  for (const cp of state.capturePoints) {
    if (cp.owner) {
      state.score[cp.owner] += MATCH.SCORE_PER_TICK * dt;
    }
  }
}

// 胜负判定
export function checkMatchEnd(state: MatchState): void {
  if (state.status !== 'running') return;
  // 时间到
  if (state.time >= state.timeLimit) {
    if (state.score.red > state.score.blue) state.status = 'red_win';
    else if (state.score.blue > state.score.red) state.status = 'blue_win';
    else state.status = 'draw';
    return;
  }
  // 计分达标
  if (state.score.red >= state.scoreTarget) {
    state.status = 'red_win';
    return;
  }
  if (state.score.blue >= state.scoreTarget) {
    state.status = 'blue_win';
    return;
  }
  // 全歼
  const redAlive = state.vehicles.filter(v => v.team === 'red' && v.isAlive).length;
  const blueAlive = state.vehicles.filter(v => v.team === 'blue' && v.isAlive).length;
  if (redAlive === 0 && blueAlive === 0) {
    state.status = 'draw';
    return;
  }
  if (redAlive === 0) {
    state.status = 'blue_win';
    return;
  }
  if (blueAlive === 0) {
    state.status = 'red_win';
    return;
  }
}

// 创建据点
export function createDefaultCapturePoints(): CapturePoint[] {
  return [
    {
      id: 'A',
      position: { x: -200, y: 0, z: -150 },
      radius: 30,
      owner: undefined,
      capturing: null,
      progress: 0,
      contesters: { red: 0, blue: 0 },
    },
    {
      id: 'B',
      position: { x: 0, y: 0, z: 0 },
      radius: 35,
      owner: undefined,
      capturing: null,
      progress: 0,
      contesters: { red: 0, blue: 0 },
    },
    {
      id: 'C',
      position: { x: 200, y: 0, z: 150 },
      radius: 30,
      owner: undefined,
      capturing: null,
      progress: 0,
      contesters: { red: 0, blue: 0 },
    },
  ];
}
