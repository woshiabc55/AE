// engine/fire.ts
// 起火与灭火系统

import { VehicleInstance, DamageEvent } from './types';
import { FIRE } from './constants';

export function stepFire(v: VehicleInstance, dt: number, time: number): DamageEvent[] {
  const events: DamageEvent[] = [];
  if (!v.isAlive) return events;

  if (v.fire.burning) {
    // HP 燃烧损失
    v.hp -= v.maxHp * FIRE.HP_BURN_PER_SEC * dt;
    // 乘员损失
    const crewLoss = FIRE.CREW_BURN_PER_SEC * dt;
    if (Math.random() < crewLoss) {
      const alive = v.crew.filter(c => c.alive);
      if (alive.length > 0) {
        const target = alive[Math.floor(Math.random() * alive.length)];
        target.alive = false;
        events.push({
          time,
          type: 'crew',
          victimId: v.id,
          attackerId: v.lastHitBy ?? '',
          message: `${target.role} 因烧伤阵亡`,
        });
        if (v.crew.every(c => !c.alive)) {
          v.hp = 0;
          v.isAlive = false;
          events.push({
            time,
            type: 'kill',
            victimId: v.id,
            attackerId: v.lastHitBy ?? '',
            message: '全员阵亡',
          });
        }
      }
    }
    // 灭火尝试
    if (time >= v.fire.extinguishAttemptAt) {
      v.fire.extinguishAttemptAt = time + FIRE.EXTINGUISH_INTERVAL;
      // 灭火技能等级简化为 2
      const success = FIRE.EXTINGUISH_BASE + 2 * FIRE.EXTINGUISH_PER_LEVEL;
      if (Math.random() < success) {
        v.fire.burning = false;
        v.fire.intensity = 0;
        events.push({
          time,
          type: 'hit',
          victimId: v.id,
          attackerId: '',
          message: '灭火成功',
        });
      }
    }
    // HP 归零
    if (v.hp <= 0) {
      v.isAlive = false;
      events.push({
        time,
        type: 'kill',
        victimId: v.id,
        attackerId: v.lastHitBy ?? '',
        message: '烧毁',
      });
    }
  }
  return events;
}
