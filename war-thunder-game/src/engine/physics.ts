// engine/physics.ts
// 物理系统：载具移动、转向、地形贴合

import { VehicleInstance, Vec3 } from './types';
import { PHYSICS } from './constants';

// 坦克移动模型
export interface MoveInput {
  throttle: number; // -1..1
  steer: number; // -1..1
}

// 计算性能折减系数（乘员损伤、模块损伤）
export function performanceFactor(v: VehicleInstance): {
  speed: number;
  steer: number;
  turret: number;
  reload: number;
  aim: number;
} {
  let speed = 1, steer = 1, turret = 1, reload = 1, aim = 1;
  // 履带损伤
  const tracks = v.moduleStates['tracks'];
  if (tracks) {
    const r = tracks.hp / tracks.maxHp;
    speed *= 0.3 + 0.7 * r;
    steer *= 0.2 + 0.8 * r;
  }
  // 引擎损伤
  const engine = v.moduleStates['engine'];
  if (engine) {
    const r = engine.hp / engine.maxHp;
    speed *= 0.3 + 0.7 * r;
  }
  // 炮塔座圈损伤
  const td = v.moduleStates['turret_drive'];
  if (td) {
    const r = td.hp / td.maxHp;
    turret *= 0.2 + 0.8 * r;
  }
  // 装填手区
  const loader = v.crew.find(c => c.role === 'loader' && !c.alive);
  if (loader) reload *= 0.5;
  const gunner = v.crew.find(c => c.role === 'gunner' && !c.alive);
  if (gunner) aim *= 0.2;
  const driver = v.crew.find(c => c.role === 'driver' && !c.alive);
  if (driver) {
    speed *= 0.4;
    steer *= 0.5;
  }
  return { speed, steer, turret, reload, aim };
}

// 推进载具（一帧）
export function stepVehiclePhysics(
  v: VehicleInstance,
  input: MoveInput,
  maxSpeedKmh: number,
  dt: number
): void {
  if (!v.isAlive) {
    v.velocity.x *= 0.9;
    v.velocity.z *= 0.9;
    v.position.x += v.velocity.x * dt;
    v.position.z += v.velocity.z * dt;
    return;
  }
  const pf = performanceFactor(v);
  const maxSpeed = maxSpeedKmh * PHYSICS.KMH_TO_MS; // m/s
  const targetSpeed = input.throttle * maxSpeed * pf.speed;
  // 当前速度（车头方向投影）
  const headingRad = (v.heading * Math.PI) / 180;
  const forward = { x: Math.sin(headingRad), z: Math.cos(headingRad) };
  const curForwardSpeed = v.velocity.x * forward.x + v.velocity.z * forward.z;
  // 加速度
  const accel = 4 * pf.speed; // m/s²
  let newSpeed = curForwardSpeed;
  if (targetSpeed > curForwardSpeed) {
    newSpeed = Math.min(targetSpeed, curForwardSpeed + accel * dt);
  } else if (targetSpeed < curForwardSpeed) {
    newSpeed = Math.max(targetSpeed, curForwardSpeed - accel * 2 * dt);
  }
  // 重新组合速度向量
  v.velocity.x = forward.x * newSpeed;
  v.velocity.z = forward.z * newSpeed;

  // 转向（仅当有速度时）
  if (Math.abs(newSpeed) > 0.2) {
    v.heading += input.steer * 30 * pf.steer * dt * Math.sign(newSpeed);
    v.heading = (v.heading + 360) % 360;
  }

  // 位置积分
  v.position.x += v.velocity.x * dt;
  v.position.z += v.velocity.z * dt;

  // 炮塔旋转跟随：玩家通过 mouse 设置 turretAngle，AI 直接设置
  // 此处不处理炮塔，由 combat/ai 模块处理
}

// 地形高度采样（简化：基于 x,z 的 sin 波）
export function terrainHeight(x: number, z: number): number {
  return (
    Math.sin(x * 0.005) * 2 +
    Math.cos(z * 0.007) * 1.5 +
    Math.sin((x + z) * 0.003) * 1
  );
}

// 载具贴合地形
export function snapToTerrain(v: VehicleInstance): void {
  v.position.y = terrainHeight(v.position.x, v.position.z);
}

// 简单碰撞：两载具之间避免穿透
export function resolveVehicleCollision(a: VehicleInstance, b: VehicleInstance): void {
  const dx = b.position.x - a.position.x;
  const dz = b.position.z - a.position.z;
  const distSq = dx * dx + dz * dz;
  const minDist = 6;
  if (distSq < minDist * minDist && distSq > 0.01) {
    const dist = Math.sqrt(distSq);
    const overlap = (minDist - dist) / 2;
    const nx = dx / dist;
    const nz = dz / dist;
    a.position.x -= nx * overlap;
    a.position.z -= nz * overlap;
    b.position.x += nx * overlap;
    b.position.z += nz * overlap;
  }
}

// 边界限制
export function clampToBounds(v: VehicleInstance, size: number): void {
  const half = size / 2;
  if (v.position.x < -half) v.position.x = -half;
  if (v.position.x > half) v.position.x = half;
  if (v.position.z < -half) v.position.z = -half;
  if (v.position.z > half) v.position.z = half;
}
