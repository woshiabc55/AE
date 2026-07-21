// engine/combat.ts
// 武器系统：装填、射击、弹药切换、机枪过热

import {
  AmmoDef,
  Projectile,
  VehicleInstance,
  WeaponState,
  WeaponDef,
  Vec3,
} from './types';
import { WEAPON } from './constants';
import { normalize, sub, v3 } from './vec3';

// 装填推进
export function stepWeapon(ws: WeaponState, def: WeaponDef, dt: number): void {
  if (ws.reloadTimer > 0) {
    ws.reloadTimer -= dt;
    if (ws.reloadTimer <= 0) ws.reloadTimer = 0;
  }
  // 机枪冷却
  if (def.type === 'mg' || def.type === 'autocannon') {
    ws.heat -= WEAPON.MG_COOL_PER_SEC * dt;
    if (ws.heat < 0) ws.heat = 0;
    if (ws.overheated && ws.heat < 0.3) {
      ws.overheated = false;
    }
    if (ws.fireCooldown > 0) ws.fireCooldown -= dt;
  }
}

// 尝试开火（坦克炮）
export function tryFireCannon(
  vehicle: VehicleInstance,
  weaponId: string,
  weaponDef: WeaponDef,
  ammo: AmmoDef
): Projectile | null {
  const ws = vehicle.weapons[weaponId];
  if (!ws || ws.magazine <= 0 || ws.reloadTimer > 0) return null;

  // 消耗弹药
  ws.magazine--;
  ws.reloadTimer = weaponDef.reloadTime;

  // 计算炮口位置与方向
  const muzzlePos = computeMuzzlePosition(vehicle);
  const muzzleDir = computeMuzzleDirection(vehicle);

  // 创建弹丸
  const projectile: Projectile = {
    id: 0, // 由 matchEngine 分配
    ownerId: vehicle.id,
    ownerTeam: vehicle.team,
    ammoId: ammo.id,
    type: ammo.type,
    position: muzzlePos,
    velocity: {
      x: muzzleDir.x * ammo.muzzleVelocity,
      y: muzzleDir.y * ammo.muzzleVelocity,
      z: muzzleDir.z * ammo.muzzleVelocity,
    },
    muzzleSpeed: ammo.muzzleVelocity,
    penetration: ammo.basePenetration,
    basePenetration: ammo.basePenetration,
    mass: ammo.mass,
    caliber: weaponDef.caliber,
    airDrag: ammo.airDrag,
    gravity: 9.81,
    ricochetAngle: ammo.ricochetAngle,
    postPenetration: ammo.postPenetration,
    explosive: ammo.explosive,
    tracerColor: ammo.tracerColor,
    alive: true,
    age: 0,
    bounces: 0,
  };
  return projectile;
}

// 机枪/航炮射击（每帧调用，按 RPM 计算是否开火）
export function tryFireMg(
  vehicle: VehicleInstance,
  weaponId: string,
  weaponDef: WeaponDef,
  ammo: AmmoDef,
  dt: number,
  fireAccumulator: { time: number }
): Projectile[] {
  const ws = vehicle.weapons[weaponId];
  if (!ws || ws.magazine <= 0 || ws.overheated) return [];

  const rpm = weaponDef.fireRate ?? 600;
  const interval = 60 / rpm;
  fireAccumulator.time += dt;
  const results: Projectile[] = [];
  while (fireAccumulator.time >= interval && ws.magazine > 0) {
    fireAccumulator.time -= interval;
    ws.magazine--;
    ws.heat += WEAPON.MG_HEAT_PER_SHOT * 10;
    if (ws.heat >= 1) {
      ws.overheated = true;
      ws.fireCooldown = WEAPON.MG_COOLDOWN_TIME;
    }
    const muzzlePos = computeMuzzlePosition(vehicle, 0.3);
    const muzzleDir = computeMuzzleDirection(vehicle);
    results.push({
      id: 0,
      ownerId: vehicle.id,
      ownerTeam: vehicle.team,
      ammoId: ammo.id,
      type: ammo.type,
      position: muzzlePos,
      velocity: {
        x: muzzleDir.x * ammo.muzzleVelocity,
        y: muzzleDir.y * ammo.muzzleVelocity,
        z: muzzleDir.z * ammo.muzzleVelocity,
      },
      muzzleSpeed: ammo.muzzleVelocity,
      penetration: ammo.basePenetration,
      basePenetration: ammo.basePenetration,
      mass: ammo.mass,
      caliber: weaponDef.caliber,
      airDrag: ammo.airDrag,
      gravity: 9.81,
      ricochetAngle: ammo.ricochetAngle,
      postPenetration: ammo.postPenetration,
      explosive: ammo.explosive,
      tracerColor: ammo.tracerColor,
      alive: true,
      age: 0,
      bounces: 0,
    });
  }
  return results;
}

// 炮口位置：车体位置 + 炮塔旋转 + 炮管长度
export function computeMuzzlePosition(vehicle: VehicleInstance, barrelLength = 3.5): Vec3 {
  // 炮塔在世界朝向 = heading + turretAngle
  const totalYaw = vehicle.heading + vehicle.turretAngle;
  const rad = (totalYaw * Math.PI) / 180;
  const elevRad = (vehicle.gunElevation * Math.PI) / 180;
  // 炮口相对车体中心
  const forward = Math.cos(elevRad) * barrelLength;
  const up = Math.sin(elevRad) * barrelLength;
  return {
    x: vehicle.position.x + Math.sin(rad) * forward,
    y: vehicle.position.y + 1.5 + up,
    z: vehicle.position.z + Math.cos(rad) * forward,
  };
}

// 炮口方向（单位向量）
export function computeMuzzleDirection(vehicle: VehicleInstance): Vec3 {
  const totalYaw = vehicle.heading + vehicle.turretAngle;
  const rad = (totalYaw * Math.PI) / 180;
  const elevRad = (vehicle.gunElevation * Math.PI) / 180;
  return {
    x: Math.sin(rad) * Math.cos(elevRad),
    y: Math.sin(elevRad),
    z: Math.cos(rad) * Math.cos(elevRad),
  };
}
