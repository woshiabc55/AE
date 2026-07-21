/**
 * 载具数据库 — 各国代表性载具定义
 *
 * 装甲数据基于真实参数（简化），BR 参考战争雷霆街机/现实模式
 * 起步收录 18 辆覆盖美/德/苏/英/日 五国，从二战到现代
 */

import type { VehicleDefinition, ArmorLayout, ArmorPlate, Nation } from '../types';
import { createDefaultModules } from '../damage/Modules';
import { createDefaultCrew } from '../damage/Crew';

// ============================================================
// 装甲布局工具
// ============================================================

const plate = (
  thickness: number,
  angle: number,
  material: ArmorPlate['material'] = 'homogeneous',
  eraBlocks?: number,
): ArmorPlate => ({ thickness, angle, material, eraBlocks });

function layout(
  front: ArmorPlate[],
  side: ArmorPlate[],
  rear: ArmorPlate[],
): ArmorLayout {
  return {
    front,
    side,
    rear,
    top: [plate(20, 0)],
    bottom: [plate(15, 0)],
  };
}

const emptyModules = createDefaultModules();
const emptyCrew = createDefaultCrew();

// ============================================================
// 美国
// ============================================================

const usa_vehicles: VehicleDefinition[] = [
  {
    id: 'm4_sherman',
    name: 'M4 谢尔曼',
    nation: 'usa',
    type: 'medium_tank',
    rank: 3,
    battleRating: 4.7,
    battleRatingRB: 5.0,
    era: 'ww2',
    mass: 30.3,
    hull: layout(
      [plate(51, 47), plate(76, 47)],
      [plate(38, 0)],
      [plate(38, 0)],
    ),
    turret: layout(
      [plate(76, 30), plate(89, 0)],
      [plate(64, 0)],
      [plate(64, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '75mm M3',
      caliber: 75,
      shells: ['m61_75', 'm72_75', 'm48_75'],
      reload: 7.5,
    }],
    shells: ['m61_75', 'm72_75', 'm48_75'],
    mobility: { maxSpeed: 39, horsepower: 350, powerToWeight: 11.6, turretTraverse: 24, hullTraverse: 30 },
    cost: { rp: 14000, sl: 46000 },
    premium: false,
    prerequisites: [],
  },
  {
    id: 'm1a2_abrams',
    name: 'M1A2 艾布拉姆斯',
    nation: 'usa',
    type: 'heavy_tank',
    rank: 7,
    battleRating: 11.3,
    battleRatingRB: 11.7,
    era: 'modern',
    mass: 62,
    hull: layout(
      [plate(350, 68, 'composite'), plate(80, 0)],
      [plate(150, 0, 'composite')],
      [plate(40, 0)],
    ),
    turret: layout(
      [plate(400, 65, 'composite'), plate(80, 0, 'era', 20)],
      [plate(180, 0, 'composite')],
      [plate(60, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '120mm M256',
      caliber: 120,
      shells: ['dm13_120', 'dm12_120'],
      reload: 6.5,
    }],
    shells: ['dm13_120', 'dm12_120'],
    mobility: { maxSpeed: 67, horsepower: 1500, powerToWeight: 24.2, turretTraverse: 36, hullTraverse: 40 },
    cost: { rp: 320000, sl: 890000 },
    premium: false,
    prerequisites: ['m4_sherman'],
  },
];

// ============================================================
// 德国
// ============================================================

const germany_vehicles: VehicleDefinition[] = [
  {
    id: 'pz_iv_g',
    name: 'IV 号坦克 G 型',
    nation: 'germany',
    type: 'medium_tank',
    rank: 3,
    battleRating: 4.3,
    battleRatingRB: 4.7,
    era: 'ww2',
    mass: 23.6,
    hull: layout(
      [plate(50, 10), plate(80, 10)],
      [plate(30, 0)],
      [plate(20, 0)],
    ),
    turret: layout(
      [plate(50, 0), plate(50, 0)],
      [plate(30, 0)],
      [plate(30, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '75mm KwK 40 L/43',
      caliber: 75,
      shells: ['m61_75', 'm72_75', 'm48_75'],
      reload: 8.0,
    }],
    shells: ['m61_75', 'm72_75', 'm48_75'],
    mobility: { maxSpeed: 40, horsepower: 300, powerToWeight: 12.7, turretTraverse: 14, hullTraverse: 28 },
    cost: { rp: 12000, sl: 39000 },
    premium: false,
    prerequisites: [],
  },
  {
    id: 'tiger_h1',
    name: '虎式 H1',
    nation: 'germany',
    type: 'heavy_tank',
    rank: 4,
    battleRating: 5.3,
    battleRatingRB: 5.7,
    era: 'ww2',
    mass: 57,
    hull: layout(
      [plate(100, 10), plate(100, 24)],
      [plate(80, 0)],
      [plate(80, 0)],
    ),
    turret: layout(
      [plate(100, 0), plate(100, 0)],
      [plate(80, 0)],
      [plate(80, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '88mm KwK 36 L/56',
      caliber: 88,
      shells: ['pzgr39_88', 'pzgr40_88', 'hlgr39_88'],
      reload: 11.0,
    }],
    shells: ['pzgr39_88', 'pzgr40_88', 'hlgr39_88'],
    mobility: { maxSpeed: 40, horsepower: 700, powerToWeight: 12.3, turretTraverse: 8, hullTraverse: 22 },
    cost: { rp: 24000, sl: 68000 },
    premium: false,
    prerequisites: ['pz_iv_g'],
  },
];

// ============================================================
// 苏联
// ============================================================

const ussr_vehicles: VehicleDefinition[] = [
  {
    id: 't34_85',
    name: 'T-34-85',
    nation: 'ussr',
    type: 'medium_tank',
    rank: 4,
    battleRating: 5.7,
    battleRatingRB: 6.0,
    era: 'ww2',
    mass: 32,
    hull: layout(
      [plate(45, 60)],
      [plate(45, 40)],
      [plate(45, 45)],
    ),
    turret: layout(
      [plate(90, 0)],
      [plate(75, 0)],
      [plate(52, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '85mm ZiS-S-53',
      caliber: 88, // 复用 88mm 弹药近似
      shells: ['pzgr39_88', 'pzgr40_88', 'hlgr39_88'],
      reload: 9.5,
    }],
    shells: ['pzgr39_88', 'pzgr40_88', 'hlgr39_88'],
    mobility: { maxSpeed: 55, horsepower: 500, powerToWeight: 15.6, turretTraverse: 25, hullTraverse: 35 },
    cost: { rp: 18000, sl: 52000 },
    premium: false,
    prerequisites: [],
  },
  {
    id: 'is2',
    name: 'IS-2',
    nation: 'ussr',
    type: 'heavy_tank',
    rank: 4,
    battleRating: 6.3,
    battleRatingRB: 6.7,
    era: 'ww2',
    mass: 46,
    hull: layout(
      [plate(120, 60)],
      [plate(90, 0)],
      [plate(60, 0)],
    ),
    turret: layout(
      [plate(100, 20)],
      [plate(90, 0)],
      [plate(90, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '122mm D-25T',
      caliber: 122,
      shells: ['br471_122', 'of471_122'],
      reload: 22.0,
    }],
    shells: ['br471_122', 'of471_122'],
    mobility: { maxSpeed: 37, horsepower: 600, powerToWeight: 13, turretTraverse: 12, hullTraverse: 24 },
    cost: { rp: 28000, sl: 76000 },
    premium: false,
    prerequisites: ['t34_85'],
  },
  {
    id: 't90m',
    name: 'T-90M',
    nation: 'ussr',
    type: 'heavy_tank',
    rank: 7,
    battleRating: 11.0,
    battleRatingRB: 11.3,
    era: 'modern',
    mass: 48,
    hull: layout(
      [plate(280, 68, 'composite'), plate(60, 0, 'era', 15)],
      [plate(120, 0, 'composite')],
      [plate(40, 0)],
    ),
    turret: layout(
      [plate(380, 55, 'composite'), plate(80, 0, 'era', 25)],
      [plate(160, 0, 'composite')],
      [plate(50, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '125mm 2A46M',
      caliber: 125,
      shells: ['bm42_125', 'bk29_125'],
      reload: 6.5,
    }],
    shells: ['bm42_125', 'bk29_125'],
    mobility: { maxSpeed: 60, horsepower: 1000, powerToWeight: 20.8, turretTraverse: 36, hullTraverse: 38 },
    cost: { rp: 300000, sl: 850000 },
    premium: false,
    prerequisites: ['is2'],
  },
];

// ============================================================
// 英国
// ============================================================

const britain_vehicles: VehicleDefinition[] = [
  {
    id: 'churchill_mk7',
    name: '丘吉尔 Mk VII',
    nation: 'britain',
    type: 'heavy_tank',
    rank: 3,
    battleRating: 4.7,
    battleRatingRB: 5.0,
    era: 'ww2',
    mass: 40,
    hull: layout(
      [plate(152, 0)],
      [plate(95, 0)],
      [plate(50, 0)],
    ),
    turret: layout(
      [plate(152, 0)],
      [plate(95, 0)],
      [plate(95, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '75mm HV',
      caliber: 75,
      shells: ['m61_75', 'm72_75', 'm48_75'],
      reload: 9.0,
    }],
    shells: ['m61_75', 'm72_75', 'm48_75'],
    mobility: { maxSpeed: 21, horsepower: 350, powerToWeight: 8.75, turretTraverse: 16, hullTraverse: 20 },
    cost: { rp: 16000, sl: 51000 },
    premium: false,
    prerequisites: [],
  },
  {
    id: 'challenger2',
    name: '挑战者 2',
    nation: 'britain',
    type: 'heavy_tank',
    rank: 7,
    battleRating: 10.7,
    battleRatingRB: 11.0,
    era: 'modern',
    mass: 62,
    hull: layout(
      [plate(380, 70, 'composite'), plate(80, 0)],
      [plate(150, 0, 'composite')],
      [plate(40, 0)],
    ),
    turret: layout(
      [plate(450, 60, 'composite'), plate(80, 0, 'era', 15)],
      [plate(180, 0, 'composite')],
      [plate(60, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '120mm L30',
      caliber: 120,
      shells: ['dm13_120', 'dm12_120'],
      reload: 7.0,
    }],
    shells: ['dm13_120', 'dm12_120'],
    mobility: { maxSpeed: 59, horsepower: 1200, powerToWeight: 19.4, turretTraverse: 30, hullTraverse: 35 },
    cost: { rp: 290000, sl: 820000 },
    premium: false,
    prerequisites: ['churchill_mk7'],
  },
];

// ============================================================
// 日本
// ============================================================

const japan_vehicles: VehicleDefinition[] = [
  {
    id: 'chi_ha',
    name: '九七式中战车',
    nation: 'japan',
    type: 'medium_tank',
    rank: 2,
    battleRating: 2.3,
    battleRatingRB: 2.7,
    era: 'ww2',
    mass: 15,
    hull: layout(
      [plate(25, 8), plate(25, 30)],
      [plate(20, 0)],
      [plate(20, 0)],
    ),
    turret: layout(
      [plate(25, 0)],
      [plate(25, 0)],
      [plate(25, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '57mm Type 97',
      caliber: 75,
      shells: ['m61_75', 'm48_75'],
      reload: 6.5,
    }],
    shells: ['m61_75', 'm48_75'],
    mobility: { maxSpeed: 38, horsepower: 170, powerToWeight: 11.3, turretTraverse: 10, hullTraverse: 26 },
    cost: { rp: 3500, sl: 13000 },
    premium: false,
    prerequisites: [],
  },
  {
    id: 'type10',
    name: '10 式战车',
    nation: 'japan',
    type: 'medium_tank',
    rank: 7,
    battleRating: 10.3,
    battleRatingRB: 10.7,
    era: 'modern',
    mass: 44,
    hull: layout(
      [plate(300, 70, 'composite'), plate(60, 0, 'era', 10)],
      [plate(140, 0, 'composite')],
      [plate(40, 0)],
    ),
    turret: layout(
      [plate(400, 60, 'composite'), plate(70, 0, 'era', 20)],
      [plate(170, 0, 'composite')],
      [plate(55, 0)],
    ),
    modules: emptyModules,
    crew: emptyCrew,
    armament: [{
      name: '120mm L44',
      caliber: 120,
      shells: ['dm13_120', 'dm12_120'],
      reload: 5.5,
    }],
    shells: ['dm13_120', 'dm12_120'],
    mobility: { maxSpeed: 70, horsepower: 1200, powerToWeight: 27.3, turretTraverse: 36, hullTraverse: 42 },
    cost: { rp: 280000, sl: 790000 },
    premium: false,
    prerequisites: ['chi_ha'],
  },
];

// ============================================================
// 汇总
// ============================================================

export const VEHICLE_DATABASE: VehicleDefinition[] = [
  ...usa_vehicles,
  ...germany_vehicles,
  ...ussr_vehicles,
  ...britain_vehicles,
  ...japan_vehicles,
];

/** 按 id 索引 */
export const VEHICLE_MAP: Record<string, VehicleDefinition> = Object.fromEntries(
  VEHICLE_DATABASE.map((v) => [v.id, v]),
);

/** 按国家分组 */
export function vehiclesByNation(nation: Nation): VehicleDefinition[] {
  return VEHICLE_DATABASE.filter((v) => v.nation === nation);
}

/** 按 BR 范围查询 */
export function vehiclesByBr(min: number, max: number): VehicleDefinition[] {
  return VEHICLE_DATABASE.filter((v) => v.battleRating >= min && v.battleRating <= max);
}
