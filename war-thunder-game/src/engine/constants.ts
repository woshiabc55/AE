// engine/constants.ts
// 物理常量与游戏平衡常量

export const PHYSICS = {
  GRAVITY: 9.81, // m/s²
  AIR_DENSITY: 1.225, // kg/m³
  KMH_TO_MS: 1 / 3.6,
  MS_TO_KMH: 3.6,
  MM_TO_M: 0.001,
  DEG_TO_RAD: Math.PI / 180,
  RAD_TO_DEG: 180 / Math.PI,
} as const;

export const STEP = {
  FIXED_DT: 1 / 60, // 固定步长 60Hz
  MAX_STEPS_PER_FRAME: 5,
} as const;

export const ARMOR = {
  // 等效装甲系数（厚度 / cos(angle)）
  LOS_USE_FULL_ANGLE: true,
  // 过穿判定：口径 > 1.3 × 厚度 且角度 < 70° 则强制穿透
  OVERMATCH_CALIBER_RATIO: 1.3,
  OVERMATCH_MAX_ANGLE: 70,
  // 默认跳弹角（不同弹种覆盖见 ammo data）
  DEFAULT_RICOCHET: 70,
  // 二次跳弹角度
  SECONDARY_RICOCHET: 80,
} as const;

export const PENETRATION = {
  // 穿深随速度衰减指数（动能弹）
  SPEED_DECAY_EXP: 1.4,
  // 距离衰减查表插值
  USE_DISTANCE_TABLE: true,
} as const;

export const SPALL = {
  // 破片锥分级
  CONE_LEVELS: [
    { residualRatio: 0.7, coneAngle: 30, fragments: 12 },
    { residualRatio: 0.4, coneAngle: 45, fragments: 8 },
    { residualRatio: 0.2, coneAngle: 60, fragments: 5 },
    { residualRatio: 0.0, coneAngle: 20, fragments: 2 },
  ],
  // 每次穿甲后剩余动能衰减系数（命中内部模块）
  INTERNAL_DECAY: 0.3,
  // 破片基础损伤
  BASE_DAMAGE: 8,
} as const;

export const FIRE = {
  // 起火概率（按模块命中）
  IGNITION_CHANCE: {
    engine: 0.3,
    fuel_tank: 0.6,
    ammo_rack: 0.8,
  } as Record<string, number>,
  // 燃烧每秒 HP 损失百分比
  HP_BURN_PER_SEC: 0.05,
  // 燃烧每秒乘员损失
  CREW_BURN_PER_SEC: 0.5,
  // 灭火尝试间隔
  EXTINGUISH_INTERVAL: 8,
  // 灭火基础成功率
  EXTINGUISH_BASE: 0.4,
  // 灭火技能等级加成
  EXTINGUISH_PER_LEVEL: 0.1,
} as const;

export const CREW = {
  // 乘员损伤对性能影响
  PERFORMANCE_LOSS: {
    commander: { vision: 0.5, targetMark: 1.0 },
    gunner: { aimAccuracy: 0.8, fire: 1.0 },
    driver: { steer: 0.5, speed: 0.6 },
    loader: { reload: 0.5 },
    mgunner: { mg: 1.0 },
  } as Record<string, Record<string, number>>,
} as const;

export const REWARD = {
  KILL: 500,
  ASSIST: 100,
  CAPTURE: 200,
  HIT: 10,
  MODULE_DAMAGE: 20,
  WIN_BONUS: 1.5,
  // 每 1 RP = 多少 SL
  RP_TO_SL: 1.5,
} as const;

export const ECONOMY = {
  // 维修费按 BR
  REPAIR_BY_BR: [
    { br: 2.0, cost: 500 },
    { br: 3.0, cost: 1000 },
    { br: 4.0, cost: 1500 },
    { br: 5.0, cost: 2500 },
    { br: 6.0, cost: 4000 },
    { br: 7.0, cost: 6500 },
    { br: 8.0, cost: 9000 },
    { br: 11.0, cost: 12000 },
  ],
  // 载具购买价按 Tier
  COST_BY_TIER: [0, 1000, 5000, 25000, 100000, 300000],
  // 每场基础奖励
  BASE_RP_PER_MATCH: 200,
  BASE_SL_PER_MATCH: 300,
} as const;

export const MATCH = {
  TIME_LIMIT: 12 * 60, // 12 分钟
  SCORE_TARGET: 1000,
  CAPTURE_RATE_PER_PLAYER: 1 / 5, // 5 秒单人占领
  SCORE_PER_TICK: 1, // 每秒每点 +1
  TICK: 1,
  SPAWN_RADIUS: 80, // 出生点距离
  VISION_RADIUS: 800, // 视野
} as const;

export const WEAPON = {
  // 机枪过热阈值（连射秒数）
  MG_OVERHEAT_TIME: 4,
  MG_COOLDOWN_TIME: 3,
  MG_HEAT_PER_SHOT: 0.02,
  MG_COOL_PER_SEC: 0.2,
  // 炮弹切换耗时
  AMMO_SWITCH_TIME: 3,
} as const;
