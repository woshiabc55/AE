/**
 * 战争雷霆逻辑引擎 — 共享类型定义
 * 严格遵循 docs/logic-framework.md 契约
 */

// ============================================================
// 国家与载具分类
// ============================================================

export type Nation =
  | 'usa' | 'germany' | 'ussr' | 'britain' | 'japan'
  | 'china' | 'france' | 'italy' | 'sweden' | 'israel';

export type VehicleClass =
  | 'light_tank' | 'medium_tank' | 'heavy_tank'
  | 'tank_destroyer' | 'spaa' | 'spg'
  | 'fighter' | 'attacker' | 'bomber' | 'jet' | 'heli';

export type Era = 'ww2' | 'cold_war' | 'modern';

export type BattleMode = 'arcade' | 'realistic' | 'simulator';

export type Team = 'A' | 'B';

// ============================================================
// 装甲
// ============================================================

export type ArmorMaterial = 'homogeneous' | 'composite' | 'era';

export interface ArmorPlate {
  /** 实际厚度 mm */
  thickness: number;
  /** 倾角 0-90 度（相对水平） */
  angle: number;
  /** 装甲材质 */
  material: ArmorMaterial;
  /** ERA 块数（material='era' 时有效） */
  eraBlocks?: number;
}

export interface ArmorLayout {
  front: ArmorPlate[];
  side: ArmorPlate[];
  rear: ArmorPlate[];
  top: ArmorPlate[];
  bottom: ArmorPlate[];
}

/** 装甲部位 */
export type ArmorSide = 'front' | 'side' | 'rear' | 'top' | 'bottom';

// ============================================================
// 弹药
// ============================================================

export type ShellKind =
  | 'ap' | 'aphe' | 'apc' | 'apbc' | 'aphebc'
  | 'apcr' | 'apds' | 'apfsds'
  | 'heat' | 'heat_fs' | 'he' | 'hesh' | 'atgm';

export interface PenetrationPoint {
  /** 距离 m */
  distance: number;
  /** 该距离穿深 mm */
  pen: number;
}

export interface ShellDefinition {
  id: string;
  type: ShellKind;
  /** 口径 mm */
  caliber: number;
  /** 弹重 kg */
  mass: number;
  /** 初速 m/s */
  muzzleVelocity: number;
  /** 距离-穿深表（升序） */
  penetration: PenetrationPoint[];
  /** 装药量 kg（化学能弹用） */
  explosiveMass: number;
  /** 转正角 度 */
  normalization: number;
  /** 跳弹概率曲线（0/50/100% 概率对应的入射角） */
  ricochetAngle: { p0: number; p50: number; p100: number };
  /** 弹形衰减系数 k（用于 v(d)=v0·exp(-k·d)） */
  dragCoeff: number;
  /** 是否化学能弹 */
  readonly isChemical: boolean;
}

// ============================================================
// 模块与乘员
// ============================================================

export type ModuleType =
  | 'engine' | 'transmission' | 'track_left' | 'track_right'
  | 'turret_ring' | 'gun_barrel' | 'breech' | 'ammo_rack'
  | 'fuel_tank' | 'commander_optic' | 'gunner_optic' | 'radio';

export type ModuleState = 'intact' | 'damaged' | 'destroyed';

export interface VehicleModule {
  id: string;
  type: ModuleType;
  hp: number;
  maxHp: number;
  state: ModuleState;
  /** 载具本地坐标（-1..1 归一化） */
  position: { x: number; y: number };
  /** 半径（用于破片命中扫描） */
  radius: number;
}

export type CrewRole = 'commander' | 'gunner' | 'driver' | 'loader' | 'mgunner';

export interface CrewMember {
  role: CrewRole;
  alive: boolean;
  /** 技能等级 0-100 */
  skill: number;
  /** 替补剩余秒数（阵亡后被他人接管） */
  replacementTimer: number;
}

// ============================================================
// 载具定义
// ============================================================

export interface Armament {
  /** 炮名 */
  name: string;
  /** 口径 mm */
  caliber: number;
  /** 可用弹药 id */
  shells: string[];
  /** 基础装填秒 */
  reload: number;
}

export interface MobilitySpec {
  /** 最大速度 km/h */
  maxSpeed: number;
  /** 发动机马力 */
  horsepower: number;
  /** 吨马力 */
  powerToWeight: number;
  /** 炮塔转速 度/秒 */
  turretTraverse: number;
  /** 车体转向 度/秒 */
  hullTraverse: number;
}

export interface VehicleDefinition {
  id: string;
  name: string;
  nation: Nation;
  type: VehicleClass;
  rank: number;
  /** 街机 BR */
  battleRating: number;
  /** 现实 BR */
  battleRatingRB: number;
  era: Era;
  /** 吨 */
  mass: number;
  hull: ArmorLayout;
  turret: ArmorLayout;
  modules: VehicleModule[];
  crew: CrewMember[];
  armament: Armament[];
  /** 可用弹药 id 列表 */
  shells: string[];
  mobility: MobilitySpec;
  cost: { rp: number; sl: number };
  premium: boolean;
  /** 科技树前置载具 id */
  prerequisites: string[];
}

// ============================================================
// 战斗实体
// ============================================================

export interface Vec2 {
  x: number;
  y: number;
}

export interface Entity {
  id: number;
  type: 'vehicle' | 'shell' | 'explosion' | 'decal';
  position: Vec2;
  /** 朝向 度 */
  heading: number;
  team: Team;
  alive: boolean;
}

// ============================================================
// 事件总线
// ============================================================

export type GameEvent =
  | { kind: 'vehicle.spawn'; vehicleId: number; defId: string; position: Vec2; team: Team }
  | { kind: 'vehicle.destroyed'; vehicleId: number; killerId: number; reason: string }
  | { kind: 'shell.fired'; shellId: number; shooterId: number; shellDefId: string; origin: Vec2; velocity: number; heading: number }
  | { kind: 'shell.hit'; shellId: number; targetId: number; hitPoint: Vec2; side: ArmorSide; plateIndex: number }
  | { kind: 'shell.penetrated'; shellId: number; targetId: number; spallCone: SpallCone }
  | { kind: 'shell.bounced'; shellId: number; targetId: number; newHeading: number }
  | { kind: 'shell.blocked'; shellId: number; targetId: number }
  | { kind: 'module.damaged'; vehicleId: number; moduleType: ModuleType; newState: ModuleState }
  | { kind: 'crew.killed'; vehicleId: number; role: CrewRole }
  | { kind: 'vehicle.fire'; vehicleId: number; intensity: number }
  | { kind: 'vehicle.repaired'; vehicleId: number; moduleType: ModuleType }
  | { kind: 'cap.contested'; zoneId: number; team: Team }
  | { kind: 'cap.captured'; zoneId: number; team: Team }
  | { kind: 'spawn_points.changed'; playerId: number; delta: number; total: number }
  | { kind: 'match.end'; winner: Team; stats: MatchStats };

export interface SpallCone {
  origin: Vec2;
  /** 锥角 度 */
  angle: number;
  /** 破片数 */
  fragments: number;
  /** 飞散距离 mm */
  distance: number;
  /** 单片伤害 */
  damage: number;
}

export interface MatchStats {
  kills: number;
  caps: number;
  assists: number;
  damage: number;
  rp: number;
  sl: number;
}

// ============================================================
// 命中结果
// ============================================================

export type HitResult =
  | { outcome: 'penetrated'; spallCone: SpallCone }
  | { outcome: 'bounced'; newHeading: number }
  | { outcome: 'blocked' }
  | { outcome: 'overmatch'; spallCone: SpallCone }; // 口径压扁直接击穿

export interface HitContext {
  shell: ShellDefinition;
  /** 着速 m/s */
  impactVelocity: number;
  /** 入射角 度（0=垂直） */
  impactAngle: number;
  plate: ArmorPlate;
  /** 装甲侧 */
  side: ArmorSide;
}
