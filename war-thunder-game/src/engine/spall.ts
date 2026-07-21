// engine/spall.ts
// 破片后效：穿透后形成破片锥，对内部模块造成伤害

import { AmmoDef, Vec3 } from './types';
import { SPALL } from './constants';
import { PenetrationResult } from './armor';
import { normalize, rotateY } from './vec3';

export interface SpallRay {
  origin: Vec3;
  dir: Vec3;
  damage: number;
  range: number;
}

// 根据剩余能量分级生成破片锥
export function generateSpall(
  penetration: PenetrationResult,
  ammo: AmmoDef,
  entryPoint: Vec3,
  rayDir: Vec3
): SpallRay[] {
  if (!penetration.penetrated) return [];
  const residualRatio = penetration.residualEnergy / Math.max(1, ammo.basePenetration);
  // 选择破片分级
  let level = SPALL.CONE_LEVELS[SPALL.CONE_LEVELS.length - 1];
  for (const l of SPALL.CONE_LEVELS) {
    if (residualRatio >= l.residualRatio) {
      level = l;
      break;
    }
  }
  const rays: SpallRay[] = [];
  const coneAngle = level.coneAngle;
  const fragCount = level.fragments;
  const baseDir = normalize(rayDir);
  // 沿锥面均匀分布（简化）
  for (let i = 0; i < fragCount; i++) {
    const phi = (i / fragCount) * Math.PI * 2;
    const theta = (coneAngle * Math.PI) / 180 * (0.3 + 0.7 * Math.random());
    // 球面坐标围绕 baseDir
    const dir = {
      x:
        baseDir.x * Math.cos(theta) +
        Math.sin(theta) * Math.cos(phi) * (1 - Math.abs(baseDir.x)),
      y:
        baseDir.y * Math.cos(theta) +
        Math.sin(theta) * Math.sin(phi) * (1 - Math.abs(baseDir.y)),
      z:
        baseDir.z * Math.cos(theta) +
        Math.sin(theta) * Math.tan(phi) * (1 - Math.abs(baseDir.z)),
    };
    rays.push({
      origin: { ...entryPoint },
      dir: normalize(dir),
      damage: SPALL.BASE_DAMAGE * ammo.postPenetration,
      range: 2 + residualRatio * 3,
    });
  }
  return rays;
}
