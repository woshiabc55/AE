// engine/matchEngine.ts
// 主战斗引擎：纯函数式 step(state, dt, input) => state

import {
  MatchState,
  PlayerInput,
  VehicleInstance,
  Projectile,
  DamageEvent,
  VisualEffect,
  MatchStats,
  VehicleDef,
} from './types';
import { STEP, REWARD } from './constants';
import { VEHICLES_DB, getAIVehiclesForBR } from '../data/vehicles';
import { AMMO_DB } from '../data/ammo';
import { MAP_POLAND } from '../data/map';
import { createVehicle } from './factory';
import { createDefaultCapturePoints, updateCapturePoints, checkMatchEnd } from './match';
import { stepVehiclePhysics, snapToTerrain, resolveVehicleCollision, clampToBounds } from './physics';
import { stepProjectile, detectProjectileHit } from './projectile';
import { resolvePenetration, rayHitFace, faceLocalNormal, computeHitAngle } from './armor';
import { applyPenetration } from './damage';
import { stepFire } from './fire';
import { stepWeapon, tryFireCannon, tryFireMg, computeMuzzlePosition, computeMuzzleDirection } from './combat';
import { updateAI, applyTurretRotation } from './ai';
import { Ray, Vec3, AmmoDef } from './types';
import { v3, sub, normalize, distance } from './vec3';
import { getMap } from '../data/map';

// ===== 创建一局对战 =====
export function createMatchState(playerVehicleDefId: string): MatchState {
  const map = getMap();
  const playerDef = VEHICLES_DB[playerVehicleDefId];
  const aiVehicles = getAIVehiclesForBR(playerDef.br);
  const vehicles: VehicleInstance[] = [];

  // 玩家（红方）
  vehicles.push(
    createVehicle(playerDef, 'red', map.spawnPoints.red[0], true, 0)
  );

  // 红方 AI 4 辆
  for (let i = 0; i < 4; i++) {
    const defId = aiVehicles[i % aiVehicles.length];
    const def = VEHICLES_DB[defId];
    vehicles.push(
      createVehicle(def, 'red', map.spawnPoints.red[(i + 1) % map.spawnPoints.red.length], false, 0.5)
    );
  }

  // 蓝方 AI 5 辆
  for (let i = 0; i < 5; i++) {
    const defId = aiVehicles[i % aiVehicles.length];
    const def = VEHICLES_DB[defId];
    vehicles.push(
      createVehicle(def, 'blue', map.spawnPoints.blue[i % map.spawnPoints.blue.length], false, 0.5)
    );
  }

  // 贴合地形
  for (const v of vehicles) snapToTerrain(v);

  return {
    time: 0,
    timeLimit: 12 * 60,
    vehicles,
    projectiles: [],
    events: [],
    score: { red: 0, blue: 0 },
    scoreTarget: 1000,
    capturePoints: createDefaultCapturePoints(),
    status: 'running',
    playerVehicleId: vehicles[0].id,
    nextProjectileId: 1,
    effects: [],
    stats: {
      kills: 0,
      assists: 0,
      hits: 0,
      moduleDestroyed: 0,
      captureScore: 0,
      rpEarned: 0,
      slEarned: 0,
      damageDealt: 0,
    },
  };
}

// ===== 玩家输入应用到玩家载具 =====
function applyPlayerInput(v: VehicleInstance, input: PlayerInput, def: VehicleDef, dt: number): void {
  if (!v.isAlive) return;
  // 移动
  stepVehiclePhysics(v, { throttle: input.throttle, steer: input.steer }, def.maxSpeed, dt);
  // 炮塔旋转（鼠标输入）
  if (def.turret) {
    applyTurretRotation(v, input.turretYawDelta, input.gunElevationDelta, def.turret.rotationSpeed, dt);
  }
}

// ===== 主步进函数 =====
export function stepMatch(state: MatchState, dt: number, input: PlayerInput): MatchState {
  if (state.status !== 'running') return state;

  state.time += dt;

  // 1. 玩家输入
  const player = state.vehicles.find(v => v.id === state.playerVehicleId);
  if (player && player.isAlive) {
    const def = VEHICLES_DB[player.defId];
    applyPlayerInput(player, input, def, dt);

    // 武器系统
    for (const w of def.weapons) {
      const ws = player.weapons[w.id];
      stepWeapon(ws, w, dt);
    }

    // 主炮开火
    if (input.fire) {
      const mainWeapon = def.weapons.find(w => w.type === 'cannon');
      if (mainWeapon) {
        const ws = player.weapons[mainWeapon.id];
        const ammo = AMMO_DB[ws.ammoType];
        if (ammo) {
          const proj = tryFireCannon(player, mainWeapon.id, mainWeapon, ammo);
          if (proj) {
            proj.id = state.nextProjectileId++;
            state.projectiles.push(proj);
            state.effects.push({
              id: state.nextProjectileId++,
              type: 'hit_spark',
              position: { ...proj.position },
              ttl: 0.15,
              maxTtl: 0.15,
              scale: 0.5,
              color: 0xffe070,
            });
          }
        }
      }
    }

    // 机枪开火
    if (input.fireMg) {
      const mg = def.weapons.find(w => w.type === 'mg');
      if (mg) {
        const ws = player.weapons[mg.id];
        const ammo = AMMO_DB[ws.ammoType];
        if (ammo) {
          const accumulator = { time: 0 };
          const projs = tryFireMg(player, mg.id, mg, ammo, dt, accumulator);
          for (const p of projs) {
            p.id = state.nextProjectileId++;
            state.projectiles.push(p);
          }
        }
      }
    }

    // 弹药切换
    if (input.cycleAmmo) {
      const mainWeapon = def.weapons.find(w => w.type === 'cannon');
      if (mainWeapon) {
        const ws = player.weapons[mainWeapon.id];
        const idx = mainWeapon.ammo.indexOf(ws.ammoType);
        const newIdx = (idx + input.cycleAmmo - 1) % mainWeapon.ammo.length;
        ws.ammoType = mainWeapon.ammo[newIdx];
      }
    }
  }

  // 2. AI 决策
  for (const v of state.vehicles) {
    if (!v.isAlive || v.isPlayer) continue;
    const def = VEHICLES_DB[v.defId];
    const aiInput = updateAI(v, state, dt, state.time);
    if (def.turret) {
      applyTurretRotation(v, aiInput.turretYawDelta, aiInput.gunElevationDelta, def.turret.rotationSpeed, dt);
    }
    stepVehiclePhysics(v, { throttle: aiInput.throttle, steer: aiInput.steer }, def.maxSpeed, dt);

    // 武器
    for (const w of def.weapons) {
      stepWeapon(v.weapons[w.id], w, dt);
    }

    // AI 主炮开火
    if (aiInput.fire) {
      const mainWeapon = def.weapons.find(w => w.type === 'cannon');
      if (mainWeapon) {
        const ws = v.weapons[mainWeapon.id];
        const ammo = AMMO_DB[ws.ammoType];
        if (ammo) {
          const proj = tryFireCannon(v, mainWeapon.id, mainWeapon, ammo);
          if (proj) {
            proj.id = state.nextProjectileId++;
            state.projectiles.push(proj);
          }
        }
      }
    }
  }

  // 3. 弹丸步进 + 命中检测
  const newProjectiles: Projectile[] = [];
  for (const p of state.projectiles) {
    if (!p.alive) continue;
    const prevPos = { ...p.position };
    stepProjectile(p, dt);
    if (!p.alive) continue;

    // 命中检测
    let hit = false;
    for (const v of state.vehicles) {
      if (!v.isAlive) continue;
      if (v.team === p.ownerTeam) continue;
      const result = detectProjectileHit(p, prevPos, v);
      if (result) {
        handleHit(state, p, v, result.point, result.t, prevPos);
        hit = true;
        break;
      }
    }
    if (!hit && p.alive) {
      newProjectiles.push(p);
    }
  }
  state.projectiles = newProjectiles;

  // 4. 起火 / 乘员
  for (const v of state.vehicles) {
    if (!v.isAlive) continue;
    const evs = stepFire(v, dt, state.time);
    state.events.push(...evs);
    // 火焰特效
    if (v.fire.burning && Math.random() < 0.3) {
      state.effects.push({
        id: state.nextProjectileId++,
        type: 'fire',
        position: { x: v.position.x, y: v.position.y + 2, z: v.position.z },
        ttl: 0.4,
        maxTtl: 0.4,
        scale: 1.5,
        color: 0xff6020,
      });
    }
  }

  // 5. 据点占领
  updateCapturePoints(state, dt);

  // 6. 物理 - 碰撞避免
  for (let i = 0; i < state.vehicles.length; i++) {
    for (let j = i + 1; j < state.vehicles.length; j++) {
      resolveVehicleCollision(state.vehicles[i], state.vehicles[j]);
    }
  }
  // 边界
  const map = getMap();
  for (const v of state.vehicles) {
    clampToBounds(v, map.size);
    snapToTerrain(v);
  }

  // 7. 击杀统计
  for (const v of state.vehicles) {
    if (v.isAlive) continue;
    // 检查是否新近死亡
    const wasKilledRecently = state.events.some(
      e => e.type === 'kill' && e.victimId === v.id && e.time >= state.time - dt
    );
    if (wasKilledRecently) {
      const attacker = state.vehicles.find(x => x.id === v.lastHitBy);
      if (attacker) {
        attacker.killCount++;
        if (attacker.isPlayer) {
          state.stats.kills++;
          state.stats.rpEarned += REWARD.KILL;
          state.stats.slEarned += REWARD.KILL * REWARD.RP_TO_SL;
        }
      }
      // 爆炸特效
      state.effects.push({
        id: state.nextProjectileId++,
        type: 'explosion',
        position: { ...v.position },
        ttl: 1.2,
        maxTtl: 1.2,
        scale: 3,
        color: 0xff8030,
      });
    }
  }

  // 8. 战斗规则
  checkMatchEnd(state);

  // 9. 清理过期特效
  state.effects = state.effects.filter(e => {
    e.ttl -= dt;
    return e.ttl > 0;
  });
  // 限制事件队列
  if (state.events.length > 200) {
    state.events = state.events.slice(-200);
  }

  return state;
}

// 处理命中
function handleHit(
  state: MatchState,
  p: Projectile,
  v: VehicleInstance,
  hitPoint: Vec3,
  t: number,
  prevPos: Vec3
): void {
  p.alive = false;

  const def = VEHICLES_DB[v.defId];
  // 弹道方向
  const dir = normalize(sub(p.position, prevPos));
  const ray: Ray = { origin: hitPoint, dir };

  // HE / Smoke 直接爆炸
  if (p.type === 'HE' || p.type === 'Smoke') {
    handleExplosion(state, p, v, hitPoint);
    return;
  }

  // 找到命中的装甲面（取最近的面）
  let bestFace = null;
  let bestDist = Infinity;
  let bestAngle = 0;
  for (const face of def.armor) {
    // 计算交点（射线与面）
    const hit = rayHitFace(ray, face, v.position, v.heading);
    if (hit) {
      const d = distance(hit, hitPoint);
      if (d < bestDist) {
        bestDist = d;
        bestFace = face;
        bestAngle = computeHitAngle(ray.dir, faceLocalNormal(face), v.heading);
      }
    }
  }

  if (!bestFace) {
    // 未命中装甲面：直接命中（简化）
    bestFace = def.armor[0];
    bestAngle = 30;
  }

  const ammo: AmmoDef = {
    id: p.ammoId,
    type: p.type,
    muzzleVelocity: p.muzzleSpeed,
    mass: p.mass,
    basePenetration: p.basePenetration,
    postPenetration: p.postPenetration,
    explosive: p.explosive,
    airDrag: p.airDrag,
    ricochetAngle: p.ricochetAngle,
    tracerColor: p.tracerColor,
  };

  const penResult = resolvePenetration(ray, bestFace, ammo, distance(p.velocity, { x: 0, y: 0, z: 0 }), bestAngle);
  const events = applyPenetration(v, penResult, ammo, hitPoint, dir, p.ownerId, state.time);

  // 命中特效
  state.effects.push({
    id: state.nextProjectileId++,
    type: penResult.ricochet ? 'ricochet' : 'hit_spark',
    position: { ...hitPoint },
    ttl: 0.3,
    maxTtl: 0.3,
    scale: penResult.penetrated ? 1.2 : 0.6,
    color: penResult.penetrated ? 0xff6020 : 0xffe070,
  });

  // 统计
  if (p.ownerId === state.playerVehicleId) {
    state.stats.hits++;
    state.stats.rpEarned += REWARD.HIT;
    state.stats.slEarned += REWARD.HIT * REWARD.RP_TO_SL;
    if (penResult.penetrated) {
      state.stats.damageDealt += 15 + penResult.residualEnergy * 0.3;
    }
  }

  state.events.push(...events);
}

// HE/HEAT 爆炸处理
function handleExplosion(
  state: MatchState,
  p: Projectile,
  v: VehicleInstance,
  hitPoint: Vec3
): void {
  const explosive = p.explosive ?? 0.5;
  const radius = 2 + explosive * 6;
  // 对范围内的载具造成损伤
  state.effects.push({
    id: state.nextProjectileId++,
    type: 'explosion',
    position: { ...hitPoint },
    ttl: 0.8,
    maxTtl: 0.8,
    scale: radius,
    color: 0xff5020,
  });
  const damage = explosive * 40;
  v.hp -= damage;
  v.lastHitBy = p.ownerId;
  state.events.push({
    time: state.time,
    type: 'hit',
    victimId: v.id,
    attackerId: p.ownerId,
    position: { ...hitPoint },
    damage,
    message: `爆炸 ${damage.toFixed(0)}`,
  });
  // 范围内其他载具
  for (const target of state.vehicles) {
    if (!target.isAlive) continue;
    if (target.id === v.id) continue;
    const d = distance(target.position, hitPoint);
    if (d < radius) {
      const falloff = 1 - d / radius;
      const dmg = damage * falloff * 0.5;
      target.hp -= dmg;
      target.lastHitBy = p.ownerId;
      state.events.push({
        time: state.time,
        type: 'hit',
        victimId: target.id,
        attackerId: p.ownerId,
        position: { ...target.position },
        damage: dmg,
        message: `冲击波 ${dmg.toFixed(0)}`,
      });
      if (target.hp <= 0) {
        target.isAlive = false;
        state.events.push({
          time: state.time,
          type: 'kill',
          victimId: target.id,
          attackerId: p.ownerId,
          message: '击毁',
        });
      }
    }
  }
  if (v.hp <= 0) {
    v.isAlive = false;
    state.events.push({
      time: state.time,
      type: 'kill',
      victimId: v.id,
      attackerId: p.ownerId,
      message: '击毁',
    });
  }
}
