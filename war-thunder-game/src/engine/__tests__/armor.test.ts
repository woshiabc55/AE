// engine/__tests__/armor.test.ts
import { describe, it, expect } from 'vitest';
import { lineOfSightThickness, resolvePenetration } from '../armor';
import { AmmoDef, ArmorFace, Vec3 } from '../types';
import { v3 } from '../vec3';

function makeFace(thickness: number): ArmorFace {
  return {
    id: 'test',
    vertices: [
      { x: -1, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 1, y: 2, z: 0 },
      { x: -1, y: 2, z: 0 },
    ],
    thickness,
  };
}

function makeAmmo(pen: number, type: any = 'APCBC'): AmmoDef {
  return {
    id: 'test',
    type,
    muzzleVelocity: 800,
    mass: 9,
    basePenetration: pen,
    postPenetration: 1,
    airDrag: 0.0008,
    ricochetAngle: 70,
  };
}

describe('lineOfSightThickness', () => {
  it('0° 等于实际厚度', () => {
    expect(lineOfSightThickness(100, 0)).toBeCloseTo(100, 1);
  });
  it('60° 厚度翻倍', () => {
    expect(lineOfSightThickness(100, 60)).toBeCloseTo(200, 1);
  });
  it('90° 视为不可穿透', () => {
    expect(lineOfSightThickness(100, 90)).toBeGreaterThan(1e6);
  });
});

describe('resolvePenetration', () => {
  it('低入射角高穿深 - 穿透', () => {
    const ray = { origin: v3(0, 1, -5), dir: v3(0, 0, 1) };
    const result = resolvePenetration(ray, makeFace(60), makeAmmo(200), 800, 10);
    expect(result.penetrated).toBe(true);
    expect(result.ricochet).toBe(false);
    expect(result.residualEnergy).toBeGreaterThan(0);
  });

  it('高入射角 - 跳弹', () => {
    const ray = { origin: v3(0, 1, -5), dir: v3(0, 0, 1) };
    const result = resolvePenetration(ray, makeFace(60), makeAmmo(200), 800, 80);
    expect(result.ricochet).toBe(true);
  });

  it('低穿深 - 未穿透', () => {
    const ray = { origin: v3(0, 1, -5), dir: v3(0, 0, 1) };
    const result = resolvePenetration(ray, makeFace(200), makeAmmo(50), 800, 10);
    expect(result.penetrated).toBe(false);
    expect(result.ricochet).toBe(false);
  });

  it('过穿：大口径薄装甲 - 强制穿透', () => {
    const ray = { origin: v3(0, 1, -5), dir: v3(0, 0, 1) };
    const ammo = makeAmmo(50, 'APCBC');
    (ammo as any).caliber = 200;
    const result = resolvePenetration(ray, makeFace(20), ammo, 800, 50);
    expect(result.overmatch).toBe(true);
    expect(result.penetrated).toBe(true);
  });
});
