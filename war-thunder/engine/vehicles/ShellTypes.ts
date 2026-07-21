/**
 * 弹药工厂 — 创建各类标准弹药定义
 *
 * 数据基于战争雷霆真实弹药参数（简化）
 */

import type { ShellDefinition, ShellKind } from '../types';
import { defaultDragCoeff } from '../physics/Ballistics';
import { defaultRicochetCurve } from '../physics/Ricochet';

/**
 * 化学能弹判定
 */
function isChemical(type: ShellKind): boolean {
  return ['heat', 'heat_fs', 'he', 'hesh', 'atgm'].includes(type);
}

/**
 * 构造弹药定义
 */
export function createShell(
  id: string,
  type: ShellKind,
  opts: {
    caliber: number;
    mass: number;
    muzzleVelocity: number;
    penetration: Array<{ distance: number; pen: number }>;
    explosiveMass?: number;
    normalization?: number;
  },
): ShellDefinition {
  const curve = defaultRicochetCurve(type);
  return {
    id,
    type,
    caliber: opts.caliber,
    mass: opts.mass,
    muzzleVelocity: opts.muzzleVelocity,
    penetration: opts.penetration,
    explosiveMass: opts.explosiveMass ?? 0,
    normalization: opts.normalization ?? defaultNormalization(type),
    ricochetAngle: curve,
    dragCoeff: defaultDragCoeff(type),
    isChemical: isChemical(type),
  };
}

function defaultNormalization(type: ShellKind): number {
  switch (type) {
    case 'ap':
    case 'aphe':
      return 4;
    case 'apc':
    case 'apbc':
      return 5;
    case 'aphebc':
      return 8;
    case 'apcr':
      return 3;
    case 'apds':
      return 4;
    case 'apfsds':
      return 2;
    default:
      return 0; // 化学能弹
  }
}

// ============================================================
// 标准弹药预设（按口径）
// ============================================================

/** 88mm Flak 36 弹药（虎式） */
export const shells_88mm = {
  pzgr39: createShell('pzgr39_88', 'aphebc', {
    caliber: 88,
    mass: 10.2,
    muzzleVelocity: 810,
    penetration: [
      { distance: 100, pen: 167 },
      { distance: 500, pen: 145 },
      { distance: 1000, pen: 123 },
      { distance: 2000, pen: 89 },
    ],
    explosiveMass: 0.9,
  }),
  pzgr40: createShell('pzgr40_88', 'apcr', {
    caliber: 88,
    mass: 7.5,
    muzzleVelocity: 930,
    penetration: [
      { distance: 100, pen: 197 },
      { distance: 500, pen: 156 },
      { distance: 1000, pen: 121 },
      { distance: 2000, pen: 73 },
    ],
  }),
  hlgr39: createShell('hlgr39_88', 'heat', {
    caliber: 88,
    mass: 7.65,
    muzzleVelocity: 600,
    penetration: [{ distance: 0, pen: 105 }, { distance: 3000, pen: 105 }],
    explosiveMass: 0.5,
  }),
};

/** 122mm D-25T 弹药（IS-2） */
export const shells_122mm = {
  br471: createShell('br471_122', 'aphebc', {
    caliber: 122,
    mass: 25,
    muzzleVelocity: 800,
    penetration: [
      { distance: 100, pen: 205 },
      { distance: 500, pen: 185 },
      { distance: 1000, pen: 165 },
      { distance: 2000, pen: 127 },
    ],
    explosiveMass: 1.5,
  }),
  of471: createShell('of471_122', 'he', {
    caliber: 122,
    mass: 25,
    muzzleVelocity: 800,
    penetration: [{ distance: 0, pen: 61 }, { distance: 3000, pen: 61 }],
    explosiveMass: 3.6,
  }),
};

/** 75mm M3 弹药（谢尔曼） */
export const shells_75mm = {
  m61: createShell('m61_75', 'aphebc', {
    caliber: 75,
    mass: 6.8,
    muzzleVelocity: 619,
    penetration: [
      { distance: 100, pen: 109 },
      { distance: 500, pen: 92 },
      { distance: 1000, pen: 76 },
      { distance: 2000, pen: 54 },
    ],
    explosiveMass: 0.06,
  }),
  m72: createShell('m72_75', 'ap', {
    caliber: 75,
    mass: 6.3,
    muzzleVelocity: 619,
    penetration: [
      { distance: 100, pen: 116 },
      { distance: 500, pen: 95 },
      { distance: 1000, pen: 76 },
      { distance: 2000, pen: 50 },
    ],
  }),
  m48: createShell('m48_75', 'he', {
    caliber: 75,
    mass: 6.8,
    muzzleVelocity: 619,
    penetration: [{ distance: 0, pen: 38 }, { distance: 3000, pen: 38 }],
    explosiveMass: 0.66,
  }),
};

/** 120mm DM13 APFSDS（豹2） */
export const shells_120mm_modern = {
  dm13: createShell('dm13_120', 'apfsds', {
    caliber: 120,
    mass: 7.1,
    muzzleVelocity: 1650,
    penetration: [
      { distance: 100, pen: 450 },
      { distance: 500, pen: 425 },
      { distance: 1000, pen: 395 },
      { distance: 2000, pen: 340 },
      { distance: 3000, pen: 290 },
    ],
  }),
  dm12: createShell('dm12_120', 'heat_fs', {
    caliber: 120,
    mass: 11.4,
    muzzleVelocity: 1100,
    penetration: [{ distance: 0, pen: 250 }, { distance: 4000, pen: 250 }],
    explosiveMass: 2.4,
  }),
};

/** 125mm 弹药（T-72/T-90） */
export const shells_125mm = {
  bm42: createShell('bm42_125', 'apfsds', {
    caliber: 125,
    mass: 6.5,
    muzzleVelocity: 1700,
    penetration: [
      { distance: 100, pen: 420 },
      { distance: 500, pen: 390 },
      { distance: 1000, pen: 360 },
      { distance: 2000, pen: 305 },
      { distance: 3000, pen: 260 },
    ],
  }),
  bk29: createShell('bk29_125', 'heat_fs', {
    caliber: 125,
    mass: 19.4,
    muzzleVelocity: 905,
    penetration: [{ distance: 0, pen: 280 }, { distance: 4000, pen: 280 }],
    explosiveMass: 4.2,
  }),
};

/** 弹药数据库（id → 定义） */
export const SHELL_DATABASE: Record<string, ShellDefinition> = {
  ...Object.fromEntries(Object.entries(shells_88mm)),
  ...Object.fromEntries(Object.entries(shells_122mm)),
  ...Object.fromEntries(Object.entries(shells_75mm)),
  ...Object.fromEntries(Object.entries(shells_120mm_modern)),
  ...Object.fromEntries(Object.entries(shells_125mm)),
};

/** 构建 Map 供运行时查询 */
export function buildShellDb(): Map<string, ShellDefinition> {
  return new Map(Object.entries(SHELL_DATABASE));
}
