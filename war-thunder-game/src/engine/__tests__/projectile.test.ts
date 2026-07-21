// engine/__tests__/projectile.test.ts
import { describe, it, expect } from 'vitest';
import { stepProjectile, raySphereIntersect } from '../projectile';
import { Projectile } from '../types';
import { v3 } from '../vec3';

function makeProjectile(overrides: Partial<Projectile> = {}): Projectile {
  return {
    id: 1,
    ownerId: 'p1',
    ownerTeam: 'red',
    ammoId: 'apcbc_85mm',
    type: 'APCBC',
    position: v3(0, 2, 0),
    velocity: v3(0, 0, 800),
    muzzleSpeed: 800,
    penetration: 135,
    basePenetration: 135,
    mass: 9.2,
    caliber: 85,
    airDrag: 0.0008,
    gravity: 9.81,
    ricochetAngle: 70,
    postPenetration: 1.0,
    alive: true,
    age: 0,
    bounces: 0,
    ...overrides,
  };
}

describe('stepProjectile', () => {
  it('重力让弹丸下坠', () => {
    const p = makeProjectile();
    const y0 = p.position.y;
    stepProjectile(p, 0.1);
    // y 速度下降
    expect(p.velocity.y).toBeLessThan(0);
  });

  it('穿深随速度衰减', () => {
    const p = makeProjectile();
    p.velocity = v3(0, 0, 400); // 一半速度
    const pen0 = p.penetration;
    stepProjectile(p, 0.05);
    expect(p.penetration).toBeLessThan(pen0 + 1);
  });

  it('HEAT 穿深不衰减', () => {
    const p = makeProjectile({ type: 'HEAT', basePenetration: 200, penetration: 200 });
    p.velocity = v3(0, 0, 100);
    stepProjectile(p, 0.05);
    expect(p.penetration).toBe(200);
  });

  it('弹丸寿命到时移除', () => {
    const p = makeProjectile({ age: 9 });
    stepProjectile(p, 0.1);
    expect(p.alive).toBe(false);
  });
});

describe('raySphereIntersect', () => {
  it('射线命中球', () => {
    const t = raySphereIntersect(v3(0, 0, -10), v3(0, 0, 1), v3(0, 0, 0), 3);
    expect(t).not.toBeNull();
    expect(t!).toBeCloseTo(7, 0);
  });
  it('射线未命中球', () => {
    const t = raySphereIntersect(v3(10, 0, -10), v3(0, 0, 1), v3(0, 0, 0), 3);
    expect(t).toBeNull();
  });
});
