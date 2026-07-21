// engine/damage.ts
// 损伤分配：处理命中后的模块损伤、乘员伤亡、起火、殉爆

import {
  AmmoDef,
  DamageEvent,
  DamageState,
  ModuleType,
  VehicleInstance,
  Vec3,
} from './types';
import { FIRE, SPALL } from './constants';
import { PenetrationResult } from './armor';
import { SpallRay } from './spall';
import { generateSpall } from './spall';
import { distance } from './vec3';

// 模块状态判定
export function damageState(hp: number, maxHp: number): DamageState {
  if (hp <= 0) return 4;
  const ratio = hp / maxHp;
  if (ratio > 0.6) return 0;
  if (ratio > 0.3) return 1;
  return 3;
}

// 应用单次穿透：返回产生的损伤事件
export function applyPenetration(
  victim: VehicleInstance,
  penetration: PenetrationResult,
  ammo: AmmoDef,
  hitPoint: Vec3,
  rayDir: Vec3,
  attackerId: string,
  time: number
): DamageEvent[] {
  const events: DamageEvent[] = [];

  if (penetration.ricochet) {
    events.push({
      time,
      type: 'ricochet',
      victimId: victim.id,
      attackerId,
      position: { ...hitPoint },
      message: '跳弹',
    });
    return events;
  }

  if (!penetration.penetrated) {
    // 未穿透 - 仅震荡
    events.push({
      time,
      type: 'hit',
      victimId: victim.id,
      attackerId,
      position: { ...hitPoint },
      damage: 2,
      message: '未穿透',
    });
    victim.hp -= 2;
    return events;
  }

  // 穿透：分配 HP 损伤（基础）
  const baseDamage = 15 + penetration.residualEnergy * 0.3;
  victim.hp -= baseDamage;
  victim.lastHitBy = attackerId;

  events.push({
    time,
    type: 'penetration',
    victimId: victim.id,
    attackerId,
    position: { ...hitPoint },
    damage: baseDamage,
    message: '穿透！',
  });

  // 生成破片锥
  const spallRays = generateSpall(penetration, ammo, hitPoint, rayDir);

  // 沿弹道 + 破片检测内部模块命中
  const remainingModules = Object.entries(victim.moduleStates).filter(
    ([, ms]) => ms.hp > 0
  );

  // 主弹道：依次命中内部模块（按距离 hitPoint 排序）
  const internalModules = [...remainingModules].sort((a, b) => {
    return distance(hitPoint, getModuleCenter(victim, a[0])) -
      distance(hitPoint, getModuleCenter(victim, b[0]));
  });

  let residualEnergy = penetration.residualEnergy;
  for (const [moduleId, ms] of internalModules) {
    if (residualEnergy <= 0) break;
    const def = victim.defId; // 简化：使用通用模块判定
    // 模块损伤
    const moduleDamage = 25 * ammo.postPenetration * (residualEnergy / Math.max(1, ammo.basePenetration));
    ms.hp -= moduleDamage;
    ms.state = damageState(ms.hp, ms.maxHp);
    residualEnergy *= 1 - SPALL.INTERNAL_DECAY;

    events.push({
      time,
      type: 'module',
      victimId: victim.id,
      attackerId,
      moduleId,
      moduleType: getModuleType(moduleId),
      damage: moduleDamage,
      message: `模块损伤: ${moduleId}`,
    });

    // 弹药架殉爆
    if (moduleId === 'ammo_rack' && ms.hp <= 0) {
      if (Math.random() < 0.5) {
        victim.hp = 0;
        victim.isAlive = false;
        events.push({
          time,
          type: 'ammo_detonation',
          victimId: victim.id,
          attackerId,
          position: { ...hitPoint },
          message: '弹药架殉爆！',
        });
        events.push({
          time,
          type: 'kill',
          victimId: victim.id,
          attackerId,
          message: '击毁',
        });
        return events;
      } else {
        victim.fire.burning = true;
        victim.fire.intensity = 1;
        events.push({
          time,
          type: 'fire',
          victimId: victim.id,
          attackerId,
          message: '起火！',
        });
      }
    }

    // 引擎/油箱起火
    if ((moduleId === 'engine' || moduleId === 'fuel_tank') && ms.hp <= 0) {
      const chance = FIRE.IGNITION_CHANCE[moduleId] ?? 0.2;
      if (Math.random() < chance && !victim.fire.burning) {
        victim.fire.burning = true;
        victim.fire.intensity = 0.6;
        events.push({
          time,
          type: 'fire',
          victimId: victim.id,
          attackerId,
          message: '起火！',
        });
      }
    }

    // 乘员舱命中
    if (moduleId === 'crew_compartment') {
      const deadCrew = victim.crew.filter(c => c.alive);
      if (deadCrew.length > 0) {
        const victim_crew = deadCrew[Math.floor(Math.random() * deadCrew.length)];
        victim_crew.alive = false;
        events.push({
          time,
          type: 'crew',
          victimId: victim.id,
          attackerId,
          message: `${victim_crew.role} 阵亡`,
        });
        // 全员阵亡判定
        if (victim.crew.every(c => !c.alive)) {
          victim.hp = 0;
          victim.isAlive = false;
          events.push({
            time,
            type: 'kill',
            victimId: victim.id,
            attackerId,
            message: '全员阵亡',
          });
          return events;
        }
      }
    }
  }

  // 破片命中模块（粗略：每条破片随机命中附近模块）
  for (const ray of spallRays) {
    for (const [moduleId, ms] of remainingModules) {
      if (ms.hp <= 0) continue;
      const center = getModuleCenter(victim, moduleId);
      const d = distance(hitPoint, center);
      if (d < ray.range) {
        ms.hp -= ray.damage;
        ms.state = damageState(ms.hp, ms.maxHp);
        if (ms.hp <= 0 && moduleId === 'ammo_rack') {
          // 弹药架额外判定（低概率）
          if (Math.random() < 0.1) {
            victim.hp = 0;
            victim.isAlive = false;
            events.push({
              time,
              type: 'ammo_detonation',
              victimId: victim.id,
              attackerId,
              position: { ...hitPoint },
              message: '弹药架殉爆！',
            });
            events.push({
              time,
              type: 'kill',
              victimId: victim.id,
              attackerId,
              message: '击毁',
            });
            return events;
          }
        }
      }
    }
  }

  // 击杀判定
  if (victim.hp <= 0) {
    victim.isAlive = false;
    events.push({
      time,
      type: 'kill',
      victimId: victim.id,
      attackerId,
      message: '击毁',
    });
  }

  return events;
}

// 模块中心估算（局部偏移已存于 def 中，这里用 moduleId 约定）
function getModuleCenter(victim: VehicleInstance, moduleId: string): Vec3 {
  // 简化：基于 moduleId 给出相对车体的位置
  const offsets: Record<string, Vec3> = {
    engine: { x: 0, y: 1, z: -2.5 },
    ammo_rack: { x: 0, y: 1, z: 0.5 },
    fuel_tank: { x: 1, y: 0.5, z: -1.5 },
    crew_compartment: { x: 0, y: 1.2, z: 0 },
    turret_drive: { x: 0, y: 1.5, z: 0.8 },
    gun_barrel: { x: 0, y: 1.5, z: 2.5 },
    tracks: { x: 0, y: 0.3, z: 0 },
    optics: { x: 0, y: 1.6, z: 1 },
    transmission: { x: 0, y: 0.5, z: 2 },
  };
  return offsets[moduleId] ?? { x: 0, y: 1, z: 0 };
}

function getModuleType(moduleId: string): ModuleType {
  const map: Record<string, ModuleType> = {
    engine: 'engine',
    ammo_rack: 'ammo_rack',
    fuel_tank: 'fuel_tank',
    crew_compartment: 'crew_compartment',
    turret_drive: 'turret_drive',
    gun_barrel: 'gun_barrel',
    tracks: 'tracks',
    optics: 'optics',
    transmission: 'transmission',
  };
  return map[moduleId] ?? 'crew_compartment';
}
