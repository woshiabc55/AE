// engine/ai.ts
// AI 状态机：坦克 AI 决策

import { AIState, AIStateName, VehicleInstance, Vec3, MatchState } from './types';
import { distance, sub, normalize } from './vec3';
import { performanceFactor } from './physics';

// 创建初始 AI 状态
export function createAI(difficulty: number): AIState {
  return {
    state: 'patrol',
    stateTimer: 0,
    difficulty,
    nextDecisionAt: 0,
  };
}

// 寻找最近敌人
function findNearestEnemy(self: VehicleInstance, all: VehicleInstance[]): VehicleInstance | null {
  let best: VehicleInstance | null = null;
  let bestDist = Infinity;
  for (const v of all) {
    if (!v.isAlive) continue;
    if (v.team === self.team) continue;
    const d = distance(self.position, v.position);
    if (d < bestDist) {
      bestDist = d;
      best = v;
    }
  }
  return best;
}

// 决策（每 0.5s 调用一次）
export function updateAI(
  self: VehicleInstance,
  state: MatchState,
  dt: number,
  time: number
): {
  throttle: number;
  steer: number;
  turretYawDelta: number;
  gunElevationDelta: number;
  fire: boolean;
} {
  if (!self.ai) {
    return { throttle: 0, steer: 0, turretYawDelta: 0, gunElevationDelta: 0, fire: false };
  }
  self.ai.stateTimer += dt;

  const enemy = findNearestEnemy(self, state.vehicles);
  if (!enemy) {
    self.ai.state = 'patrol';
    return patrolBehavior(self, dt);
  }

  const distToEnemy = distance(self.position, enemy.position);
  // 状态切换
  if (self.hp < self.maxHp * 0.3 && Math.random() < 0.02) {
    self.ai.state = 'retreat';
  } else if (distToEnemy > 600) {
    self.ai.state = 'engage';
  } else if (distToEnemy < 80 && Math.random() < 0.01) {
    self.ai.state = 'evade';
  } else if (self.ai.state === 'evade' && self.ai.stateTimer > 3) {
    self.ai.state = 'engage';
  } else if (self.ai.state !== 'evade' && self.ai.state !== 'retreat') {
    self.ai.state = distToEnemy < 400 ? 'fire' : 'engage';
  }

  self.ai.targetId = enemy.id;

  // 朝向目标移动
  const toEnemy = sub(enemy.position, self.position);
  const targetYaw = (Math.atan2(toEnemy.x, toEnemy.z) * 180) / Math.PI;
  let yawDiff = ((targetYaw - self.heading + 540) % 360) - 180;
  // 炮塔朝向
  const targetTurretYaw = ((targetYaw - self.heading - self.turretAngle + 540) % 360) - 180;
  // 弹道下坠补偿（粗略）
  const elevationCompensation = Math.min(8, distToEnemy * 0.005);

  switch (self.ai.state) {
    case 'engage':
      return {
        throttle: yawDiff > 30 ? 0.3 : 1,
        steer: Math.max(-1, Math.min(1, yawDiff * 0.05)),
        turretYawDelta: Math.max(-1, Math.min(1, targetTurretYaw * 0.1)),
        gunElevationDelta: elevationCompensation * 0.05,
        fire: false,
      };
    case 'fire':
      return {
        throttle: 0.2,
        steer: Math.max(-1, Math.min(1, yawDiff * 0.03)),
        turretYawDelta: Math.max(-1, Math.min(1, targetTurretYaw * 0.15)),
        gunElevationDelta: elevationCompensation * 0.05,
        fire: Math.abs(targetTurretYaw) < 4 && self.ai.stateTimer > 0.5,
      };
    case 'evade':
      // 倒车并转向
      return {
        throttle: -0.7,
        steer: 1,
        turretYawDelta: Math.max(-1, Math.min(1, targetTurretYaw * 0.1)),
        gunElevationDelta: 0,
        fire: Math.abs(targetTurretYaw) < 8,
      };
    case 'retreat':
      return {
        throttle: -1,
        steer: Math.max(-1, Math.min(1, -yawDiff * 0.05)),
        turretYawDelta: Math.max(-1, Math.min(1, targetTurretYaw * 0.05)),
        gunElevationDelta: 0,
        fire: false,
      };
    default:
      return patrolBehavior(self, dt);
  }
}

function patrolBehavior(self: VehicleInstance, dt: number): {
  throttle: number;
  steer: number;
  turretYawDelta: number;
  gunElevationDelta: number;
  fire: boolean;
} {
  // 走向中心点
  const toCenter = sub({ x: 0, y: 0, z: 0 }, self.position);
  const targetYaw = (Math.atan2(toCenter.x, toCenter.z) * 180) / Math.PI;
  let yawDiff = ((targetYaw - self.heading + 540) % 360) - 180;
  return {
    throttle: 0.5,
    steer: Math.max(-0.5, Math.min(0.5, yawDiff * 0.03)),
    turretYawDelta: 0.1 * Math.sin(self.ai!.stateTimer * 0.5),
    gunElevationDelta: 0,
    fire: false,
  };
}

// AI 炮塔旋转应用（受性能影响）
export function applyTurretRotation(
  v: VehicleInstance,
  yawDelta: number,
  elevationDelta: number,
  rotationSpeed: number,
  dt: number
): void {
  const pf = performanceFactor(v);
  const maxDelta = rotationSpeed * pf.turret * dt;
  const dy = Math.max(-maxDelta, Math.min(maxDelta, yawDelta));
  v.turretAngle += dy;
  v.turretAngle = ((v.turretAngle + 540) % 360) - 180;
  v.gunElevation += Math.max(-maxDelta, Math.min(maxDelta, elevationDelta));
  v.gunElevation = Math.max(-8, Math.min(15, v.gunElevation));
}
