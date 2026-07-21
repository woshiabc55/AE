// src/data/vehicles.ts
// 载具数据库（5 国各 1 辆中型坦克 + 玩家初始 BT-7）

import { VehicleDef, ArmorFace, ModuleDef, Vec3 } from '@engine/types';

// 通用辅助：生成矩形装甲面（局部坐标）
function makeFace(
  id: string,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  facing: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom',
  thickness: number
): ArmorFace {
  const vertices: Vec3[] = [];
  const hw = w / 2, hh = h / 2;
  switch (facing) {
    case 'front':
      vertices.push({ x: cx - hw, y: cy - hh, z: cz + 0.1 });
      vertices.push({ x: cx + hw, y: cy - hh, z: cz + 0.1 });
      vertices.push({ x: cx + hw, y: cy + hh, z: cz + 0.1 });
      vertices.push({ x: cx - hw, y: cy + hh, z: cz + 0.1 });
      break;
    case 'back':
      vertices.push({ x: cx + hw, y: cy - hh, z: cz - 0.1 });
      vertices.push({ x: cx - hw, y: cy - hh, z: cz - 0.1 });
      vertices.push({ x: cx - hw, y: cy + hh, z: cz - 0.1 });
      vertices.push({ x: cx + hw, y: cy + hh, z: cz - 0.1 });
      break;
    case 'left':
      vertices.push({ x: cx - 0.1, y: cy - hh, z: cz - hw });
      vertices.push({ x: cx - 0.1, y: cy - hh, z: cz + hw });
      vertices.push({ x: cx - 0.1, y: cy + hh, z: cz + hw });
      vertices.push({ x: cx - 0.1, y: cy + hh, z: cz - hw });
      break;
    case 'right':
      vertices.push({ x: cx + 0.1, y: cy - hh, z: cz + hw });
      vertices.push({ x: cx + 0.1, y: cy - hh, z: cz - hw });
      vertices.push({ x: cx + 0.1, y: cy + hh, z: cz - hw });
      vertices.push({ x: cx + 0.1, y: cy + hh, z: cz + hw });
      break;
    case 'top':
      vertices.push({ x: cx - hw, y: cy + 0.1, z: cz - hh });
      vertices.push({ x: cx + hw, y: cy + 0.1, z: cz - hh });
      vertices.push({ x: cx + hw, y: cy + 0.1, z: cz + hh });
      vertices.push({ x: cx - hw, y: cy + 0.1, z: cz + hh });
      break;
    case 'bottom':
      vertices.push({ x: cx - hw, y: cy - 0.1, z: cz + hh });
      vertices.push({ x: cx + hw, y: cy - 0.1, z: cz + hh });
      vertices.push({ x: cx + hw, y: cy - 0.1, z: cz - hh });
      vertices.push({ x: cx - hw, y: cy - 0.1, z: cz - hh });
      break;
  }
  return { id, vertices, thickness };
}

// 通用模块布局（中型坦克）
function standardModules(): ModuleDef[] {
  return [
    {
      id: 'engine',
      type: 'engine',
      hp: 80,
      box: { min: { x: -1, y: 0, z: -3 }, max: { x: 1, y: 1, z: -2 } },
      critical: false,
    },
    {
      id: 'ammo_rack',
      type: 'ammo_rack',
      hp: 50,
      box: { min: { x: -0.5, y: 0.8, z: -0.5 }, max: { x: 0.5, y: 1.5, z: 1.5 } },
      critical: true,
    },
    {
      id: 'fuel_tank',
      type: 'fuel_tank',
      hp: 60,
      box: { min: { x: 0.5, y: 0.2, z: -2 }, max: { x: 1.2, y: 0.8, z: -1 } },
      critical: false,
    },
    {
      id: 'crew_compartment',
      type: 'crew_compartment',
      hp: 100,
      box: { min: { x: -0.8, y: 0.5, z: -0.5 }, max: { x: 0.8, y: 1.8, z: 1.5 } },
      critical: false,
    },
    {
      id: 'turret_drive',
      type: 'turret_drive',
      hp: 40,
      box: { min: { x: -0.3, y: 1.4, z: 0.5 }, max: { x: 0.3, y: 1.8, z: 1 } },
      critical: false,
    },
    {
      id: 'gun_barrel',
      type: 'gun_barrel',
      hp: 30,
      box: { min: { x: -0.1, y: 1.6, z: 1.5 }, max: { x: 0.1, y: 1.7, z: 3.5 } },
      critical: false,
    },
    {
      id: 'tracks',
      type: 'tracks',
      hp: 60,
      box: { min: { x: -1.8, y: 0, z: -2.5 }, max: { x: 1.8, y: 0.5, z: 2.5 } },
      critical: false,
    },
    {
      id: 'optics',
      type: 'optics',
      hp: 25,
      box: { min: { x: -0.2, y: 1.5, z: 1 }, max: { x: 0.2, y: 1.8, z: 1.3 } },
      critical: false,
    },
    {
      id: 'transmission',
      type: 'transmission',
      hp: 50,
      box: { min: { x: -0.8, y: 0.2, z: 2 }, max: { x: 0.8, y: 0.7, z: 2.5 } },
      critical: false,
    },
  ];
}

// 通用装甲面（中型坦克）
function standardArmor(
  glacisT: number,
  glacisAngle: number,
  sideT: number,
  turretFrontT: number
): ArmorFace[] {
  // 简化：4 个侧面 + 顶 + 底 + 炮塔 4 面
  return [
    makeFace('glacis', 0, 1.1, 2.6, 2.6, 1.4, 'front', glacisT),
    makeFace('rear_plate', 0, 1, -2.6, 2.4, 1.2, 'back', sideT * 0.7),
    makeFace('side_left', -1.4, 1, 0, 5.2, 1.4, 'left', sideT),
    makeFace('side_right', 1.4, 1, 0, 5.2, 1.4, 'right', sideT),
    makeFace('top', 0, 1.7, 0, 2.6, 5.2, 'top', 20),
    makeFace('bottom', 0, 0.1, 0, 2.6, 5.2, 'bottom', 15),
    // 炮塔（简化为前/侧/后）
    makeFace('turret_front', 0, 2, 1.4, 1.8, 1, 'front', turretFrontT),
    makeFace('turret_side_l', -1, 2, 0, 1.4, 1, 'left', turretFrontT * 0.7),
    makeFace('turret_side_r', 1, 2, 0, 1.4, 1, 'right', turretFrontT * 0.7),
    makeFace('turret_rear', 0, 2, -1.4, 1.8, 1, 'back', turretFrontT * 0.5),
    makeFace('mantlet', 0, 2, 1.6, 0.8, 0.6, 'front', turretFrontT * 1.2),
  ];
}

export const VEHICLES_DB: Record<string, VehicleDef> = {
  // ===== 苏联 BT-7（玩家初始）=====
  bt_7: {
    id: 'bt_7',
    name: 'BT-7',
    nation: 'ussr',
    type: 'light_tank',
    br: 2.3,
    tier: 1,
    mass: 13000,
    maxSpeed: 73,
    hp: 80,
    crew: 3,
    armor: standardArmor(22, 60, 13, 20),
    modules: standardModules(),
    weapons: [
      {
        id: 'main_45mm',
        type: 'cannon',
        caliber: 45,
        reloadTime: 5.5,
        turretSpeed: 22,
        magazine: 80,
        ammo: ['aphe_85mm', 'he_85mm'], // 简化共用
        spread: 0.2,
      },
      {
        id: 'mg_dt',
        type: 'mg',
        caliber: 7.62,
        reloadTime: 8,
        fireRate: 550,
        magazine: 1000,
        ammo: ['ap_762mm'],
        spread: 0.5,
      },
    ],
    turret: { rotationSpeed: 22, elevationRange: [-6, 25] },
    size: { x: 5.6, y: 2.2, z: 2.5 },
    defaultLoadout: [
      { ammo: 'aphe_85mm', count: 60 },
      { ammo: 'he_85mm', count: 20 },
    ],
    cost: 1000,
    rpCost: 2000,
    color: 0x4a6326,
  },

  // ===== 苏联 T-34-85 =====
  t34_85: {
    id: 't34_85',
    name: 'T-34-85',
    nation: 'ussr',
    type: 'medium_tank',
    br: 5.7,
    tier: 3,
    mass: 32000,
    maxSpeed: 55,
    hp: 110,
    crew: 4,
    armor: standardArmor(45, 60, 45, 90),
    modules: standardModules(),
    weapons: [
      {
        id: 'ziS_S53',
        type: 'cannon',
        caliber: 85,
        reloadTime: 7.5,
        turretSpeed: 18,
        magazine: 60,
        ammo: ['apcbc_85mm', 'aphe_85mm', 'he_85mm'],
        spread: 0.2,
      },
      {
        id: 'mg_dshk',
        type: 'mg',
        caliber: 12.7,
        reloadTime: 8,
        fireRate: 550,
        magazine: 300,
        ammo: ['ap_127mm'],
        spread: 0.5,
      },
    ],
    turret: { rotationSpeed: 18, elevationRange: [-5, 22] },
    size: { x: 6.1, y: 2.7, z: 3.0 },
    defaultLoadout: [
      { ammo: 'apcbc_85mm', count: 30 },
      { ammo: 'aphe_85mm', count: 15 },
      { ammo: 'he_85mm', count: 15 },
    ],
    cost: 25000,
    rpCost: 18000,
    color: 0x4a6326,
  },

  // ===== 德国 Tiger H1 =====
  tiger_h1: {
    id: 'tiger_h1',
    name: 'Tiger H1',
    nation: 'germany',
    type: 'heavy_tank',
    br: 5.7,
    tier: 3,
    mass: 57000,
    maxSpeed: 44,
    hp: 160,
    crew: 5,
    armor: standardArmor(100, 10, 80, 100),
    modules: standardModules(),
    weapons: [
      {
        id: 'kwk36_L56',
        type: 'cannon',
        caliber: 88,
        reloadTime: 11,
        turretSpeed: 12,
        magazine: 72,
        ammo: ['apcbc_88mm_l56', 'he_88mm_l56', 'apcr_88mm_l56'],
        spread: 0.18,
      },
      {
        id: 'mg34',
        type: 'mg',
        caliber: 7.92,
        reloadTime: 8,
        fireRate: 850,
        magazine: 2000,
        ammo: ['ap_762mm'],
        spread: 0.5,
      },
    ],
    turret: { rotationSpeed: 12, elevationRange: [-8, 15] },
    size: { x: 6.3, y: 3.0, z: 3.7 },
    defaultLoadout: [
      { ammo: 'apcbc_88mm_l56', count: 40 },
      { ammo: 'he_88mm_l56', count: 20 },
      { ammo: 'apcr_88mm_l56', count: 10 },
    ],
    cost: 28000,
    rpCost: 22000,
    color: 0x6b5f30,
  },

  // ===== 美国 M4A3 Sherman =====
  m4a3_sherman: {
    id: 'm4a3_sherman',
    name: 'M4A3 Sherman',
    nation: 'usa',
    type: 'medium_tank',
    br: 5.3,
    tier: 3,
    mass: 33600,
    maxSpeed: 38,
    hp: 120,
    crew: 5,
    armor: standardArmor(63, 47, 38, 76),
    modules: standardModules(),
    weapons: [
      {
        id: 'm1a1_76',
        type: 'cannon',
        caliber: 76,
        reloadTime: 7.0,
        turretSpeed: 16,
        magazine: 56,
        ammo: ['apcbc_76mm', 'he_76mm'],
        spread: 0.2,
      },
      {
        id: 'm2hb',
        type: 'mg',
        caliber: 12.7,
        reloadTime: 8,
        fireRate: 600,
        magazine: 600,
        ammo: ['ap_127mm'],
        spread: 0.5,
      },
    ],
    turret: { rotationSpeed: 16, elevationRange: [-10, 25] },
    size: { x: 6.0, y: 2.7, z: 2.7 },
    defaultLoadout: [
      { ammo: 'apcbc_76mm', count: 40 },
      { ammo: 'he_76mm', count: 15 },
    ],
    cost: 24000,
    rpCost: 19000,
    color: 0x3a4226,
  },

  // ===== 英国 Sherman Firefly =====
  sherman_firefly: {
    id: 'sherman_firefly',
    name: 'Sherman Firefly',
    nation: 'uk',
    type: 'medium_tank',
    br: 5.7,
    tier: 3,
    mass: 33800,
    maxSpeed: 38,
    hp: 110,
    crew: 4,
    armor: standardArmor(63, 47, 38, 76),
    modules: standardModules(),
    weapons: [
      {
        id: '17pdr',
        type: 'cannon',
        caliber: 76.2,
        reloadTime: 9.5,
        turretSpeed: 14,
        magazine: 50,
        ammo: ['apcbc_17pdr', 'apds_17pdr'],
        spread: 0.22,
      },
      {
        id: 'bren',
        type: 'mg',
        caliber: 7.92,
        reloadTime: 8,
        fireRate: 500,
        magazine: 1200,
        ammo: ['ap_762mm'],
        spread: 0.5,
      },
    ],
    turret: { rotationSpeed: 14, elevationRange: [-12, 20] },
    size: { x: 6.1, y: 2.7, z: 2.7 },
    defaultLoadout: [
      { ammo: 'apcbc_17pdr', count: 35 },
      { ammo: 'apds_17pdr', count: 10 },
    ],
    cost: 26000,
    rpCost: 20000,
    color: 0x4a5238,
  },

  // ===== 日本 Chi-Nu II =====
  chinu_ii: {
    id: 'chinu_ii',
    name: 'Chi-Nu II',
    nation: 'japan',
    type: 'medium_tank',
    br: 4.7,
    tier: 2,
    mass: 18500,
    maxSpeed: 39,
    hp: 100,
    crew: 5,
    armor: standardArmor(50, 12, 25, 75),
    modules: standardModules(),
    weapons: [
      {
        id: 'type3_75',
        type: 'cannon',
        caliber: 75,
        reloadTime: 8.5,
        turretSpeed: 12,
        magazine: 60,
        ammo: ['aphe_75mm_jp', 'he_75mm_jp'],
        spread: 0.22,
      },
      {
        id: 'type97_mg',
        type: 'mg',
        caliber: 7.7,
        reloadTime: 8,
        fireRate: 500,
        magazine: 1500,
        ammo: ['ap_762mm'],
        spread: 0.5,
      },
    ],
    turret: { rotationSpeed: 12, elevationRange: [-10, 18] },
    size: { x: 5.7, y: 2.6, z: 2.7 },
    defaultLoadout: [
      { ammo: 'aphe_75mm_jp', count: 40 },
      { ammo: 'he_75mm_jp', count: 15 },
    ],
    cost: 15000,
    rpCost: 14000,
    color: 0x5a4f2a,
  },
};

export function getVehicle(id: string): VehicleDef {
  return VEHICLES_DB[id];
}

// 按 BR 选择 AI 可用载具
export function getAIVehiclesForBR(br: number): string[] {
  const list = Object.values(VEHICLES_DB).filter(v => v.id !== 'bt_7' && Math.abs(v.br - br) <= 1);
  if (list.length === 0) {
    return ['t34_85', 'm4a3_sherman'];
  }
  return list.map(v => v.id);
}
