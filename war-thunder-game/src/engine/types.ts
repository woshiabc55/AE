// engine/types.ts
// 战争雷霆 Web 版 - 核心引擎类型定义

// ===== 基础几何 =====
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Ray {
  origin: Vec3;
  dir: Vec3; // 单位向量
}

export interface AABB {
  min: Vec3;
  max: Vec3;
}

// ===== 国家 / 阵营 =====
export type Nation =
  | 'ussr'
  | 'germany'
  | 'usa'
  | 'uk'
  | 'japan'
  | 'china'
  | 'italy'
  | 'france';

export type Team = 'red' | 'blue';

// ===== 载具类型 =====
export type VehicleType =
  | 'light_tank'
  | 'medium_tank'
  | 'heavy_tank'
  | 'tank_destroyer'
  | 'spaa'
  | 'fighter'
  | 'attacker'
  | 'bomber';

// ===== 模块类型 =====
export type ModuleType =
  | 'engine'
  | 'ammo_rack'
  | 'fuel_tank'
  | 'crew_compartment'
  | 'turret_drive'
  | 'gun_barrel'
  | 'tracks'
  | 'optics'
  | 'transmission'
  | 'wing'
  | 'tail'
  | 'control_surface'
  | 'pilot';

export interface ModuleDef {
  id: string;
  type: ModuleType;
  hp: number;
  // 模块占据空间（局部坐标，相对载具中心）
  box: AABB;
  critical: boolean; // 弹药架/油箱等触发致命后果
}

// ===== 装甲面 =====
export interface ArmorFace {
  id: string;
  // 装甲面在载具局部坐标的多边形（顶点 4 个矩形面）
  // 法向量由顶点顺序按右手定则推导
  vertices: Vec3[];
  thickness: number; // mm
  // 默认跳弹临界角；空则取弹种默认值
  ricochetAngle?: number;
}

// ===== 武器 =====
export type WeaponType = 'cannon' | 'mg' | 'autocannon' | 'bomb';

export interface WeaponDef {
  id: string;
  type: WeaponType;
  caliber: number; // mm
  reloadTime: number; // s（坦克炮）
  fireRate?: number; // RPM（机枪/航炮）
  turretSpeed?: number; // °/s（坦克炮塔转速）
  magazine: number;
  // 可用弹种（弹药 def id）
  ammo: string[];
  // 散布（米 @ 100m）
  spread: number;
}

// ===== 弹药 =====
export type AmmoType =
  | 'AP'
  | 'APC'
  | 'APCBC'
  | 'APCR'
  | 'APDS'
  | 'HEAT'
  | 'HE'
  | 'Smoke'
  | 'Tracer';

export interface AmmoDef {
  id: string;
  type: AmmoType;
  muzzleVelocity: number; // m/s
  mass: number; // kg
  basePenetration: number; // mm @ 0m
  postPenetration: number; // 后效系数 0-2
  explosive?: number; // kg TNT 当量（HE/HEAT）
  airDrag: number;
  ricochetAngle: number; // °
  tracerColor?: number;
  caliber?: number; // mm（用于过穿判定，运行时由武器填入）
}

// ===== 载具定义 =====
export interface VehicleDef {
  id: string;
  name: string;
  nation: Nation;
  type: VehicleType;
  br: number;
  tier: 1 | 2 | 3 | 4 | 5;
  mass: number; // kg
  maxSpeed: number; // km/h
  hp: number;
  crew: number;
  // 装甲面（局部坐标）
  armor: ArmorFace[];
  // 内部模块
  modules: ModuleDef[];
  // 武器
  weapons: WeaponDef[];
  // 炮塔属性（坦克）
  turret?: {
    rotationSpeed: number; // °/s
    elevationRange: [number, number]; // 俯仰角范围 °
  };
  // 车体外形尺寸（用于碰撞、显示）
  size: Vec3;
  // 默认弹药配比
  defaultLoadout: { ammo: string; count: number }[];
  // 价格
  cost: number; // SL
  rpCost: number; // 研发所需 RP
  // 视觉
  color: number;
}

// ===== 运行时状态 =====
export type DamageState = 0 | 1 | 2 | 3 | 4;
// 0 完好, 1 轻损(>60%), 2 中损(30-60%), 3 重损(<30%), 4 摧毁

export interface ModuleState {
  hp: number;
  maxHp: number;
  state: DamageState;
}

export interface CrewMember {
  role: 'commander' | 'gunner' | 'driver' | 'loader' | 'mgunner';
  alive: boolean;
}

export interface WeaponState {
  ammoType: string; // 当前装填的弹药 def id
  magazine: number;
  reloadTimer: number; // 剩余装填时间 s
  fireCooldown: number; // 机枪冷却
  overheated: boolean;
  heat: number; // 0-1
}

export interface FireState {
  burning: boolean;
  intensity: number; // 0-1
  extinguishAttemptAt: number; // 下次尝试灭火时间
}

export interface VehicleInstance {
  id: string; // 实例 id
  defId: string;
  team: Team;
  isPlayer: boolean;
  // 运动状态
  position: Vec3;
  velocity: Vec3;
  heading: number; // 车体朝向 °（绕 Y 轴）
  turretAngle: number; // 炮塔相对车体角度 °
  gunElevation: number; // 炮管俯仰 °
  // 战斗状态
  hp: number;
  maxHp: number;
  isAlive: boolean;
  moduleStates: Record<string, ModuleState>;
  crew: CrewMember[];
  weapons: Record<string, WeaponState>;
  fire: FireState;
  // AI
  ai?: AIState;
  // 视觉/网络
  lastHitBy?: string; // 攻击者实例 id（用于助攻）
  killCount: number;
}

// ===== 弹丸 =====
export interface Projectile {
  id: number;
  ownerId: string; // 发射者实例 id
  ownerTeam: Team;
  ammoId: string;
  type: AmmoType;
  position: Vec3;
  velocity: Vec3;
  muzzleSpeed: number;
  penetration: number; // 当前穿深
  basePenetration: number;
  mass: number;
  caliber: number;
  airDrag: number;
  gravity: number;
  ricochetAngle: number;
  postPenetration: number;
  explosive?: number;
  tracerColor?: number;
  alive: boolean;
  age: number; // 已存在时间 s
  bounces: number; // 跳弹次数
}

// ===== 损伤事件 =====
export type DamageEventType =
  | 'penetration'
  | 'ricochet'
  | 'module'
  | 'crew'
  | 'fire'
  | 'ammo_detonation'
  | 'kill'
  | 'hit';

export interface DamageEvent {
  time: number;
  type: DamageEventType;
  victimId: string;
  attackerId: string;
  moduleId?: string;
  moduleType?: ModuleType;
  damage?: number;
  position?: Vec3;
  message: string;
}

// ===== 据点 =====
export interface CapturePoint {
  id: 'A' | 'B' | 'C';
  position: Vec3;
  radius: number;
  owner?: Team;
  capturing: Team | null;
  progress: number; // 0-1
  contesters: { red: number; blue: number };
}

// ===== AI =====
export type AIStateName =
  | 'patrol'
  | 'engage'
  | 'aim'
  | 'fire'
  | 'evade'
  | 'retreat'
  | 'reposition';

export interface AIState {
  state: AIStateName;
  targetId?: string;
  waypoint?: Vec3;
  stateTimer: number;
  difficulty: number; // 0-1
  nextDecisionAt: number;
}

// ===== 玩家输入 =====
export interface PlayerInput {
  throttle: number; // -1..1（W/S）
  steer: number; // -1..1（A/D）
  turretYawDelta: number; // 鼠标 dx
  gunElevationDelta: number; // 鼠标 dy
  fire: boolean;
  fireMg: boolean;
  aim: boolean; // 瞄准镜
  cycleAmmo: 1 | 2 | 3 | 4 | null;
  smoke: boolean;
  repair: boolean;
  cameraToggle: boolean;
}

// ===== 战斗状态 =====
export type MatchStatus = 'running' | 'red_win' | 'blue_win' | 'draw';

export interface MatchState {
  time: number; // 已用时间 s
  timeLimit: number; // s
  vehicles: VehicleInstance[];
  projectiles: Projectile[];
  events: DamageEvent[];
  score: { red: number; blue: number };
  scoreTarget: number;
  capturePoints: CapturePoint[];
  status: MatchStatus;
  playerVehicleId: string;
  nextProjectileId: number;
  // 视觉特效队列
  effects: VisualEffect[];
  // 玩家战斗统计
  stats: MatchStats;
}

export interface VisualEffect {
  id: number;
  type: 'explosion' | 'hit_spark' | 'tracer' | 'smoke' | 'fire' | 'ricochet' | 'kill';
  position: Vec3;
  ttl: number;
  maxTtl: number;
  scale: number;
  color?: number;
}

export interface MatchStats {
  kills: number;
  assists: number;
  hits: number;
  moduleDestroyed: number;
  captureScore: number;
  rpEarned: number;
  slEarned: number;
  damageDealt: number;
}

// ===== 战斗结果 =====
export interface MatchResult {
  win: boolean;
  draw: boolean;
  stats: MatchStats;
  rewards: { rp: number; sl: number };
  repairCost: number;
}
