// 游戏核心数据定义 —— 前后端共享，确保规则一致
// 数值为可玩性调整后的演示经济数值

export type ResourceKind = 'gold' | 'elixir' | 'gems'
export type BuildingCategory = 'core' | 'resource' | 'defense' | 'military' | 'other'
export type AttackTarget = 'any' | 'defense' | 'resource' | 'wall'

export interface BuildingDef {
  type: string
  name: string
  category: BuildingCategory
  size: number // 占地边长（格）
  maxLevel: number
  unlockTH: number
  maxCount: number // 单村最大数量
  costResource: ResourceKind | null // 建造消耗资源类型（大本营为 null）
  baseCost: number
  costGrowth: number
  buildSeconds: number // 1 级建造时间
  baseHp: number
  hpGrowth: number
  // 防御属性
  baseDps?: number
  dpsGrowth?: number
  range?: number // 攻击半径（格）
  attackTargets?: 'ground' | 'air' | 'both'
  attackInterval?: number // 每次攻击间隔（秒）
  splash?: boolean
  // 资源属性
  produces?: ResourceKind
  baseProduction?: number // 每秒产出（1 级）
  prodGrowth?: number
  storage?: ResourceKind
  baseStorage?: number
  storageGrowth?: number
  // 军事属性
  housing?: number
  housingGrowth?: number
  isWall?: boolean
  description: string
}

export interface TroopDef {
  type: string
  name: string
  housing: number
  cost: number
  costResource: ResourceKind
  trainSeconds: number
  dps: number
  hp: number
  speed: number // 格/秒
  range: number // 攻击半径（格），<1 视为近战
  attackInterval: number
  target: AttackTarget
  canHitAir: boolean
  isAir: boolean
  splash: boolean
  description: string
}

// 大本营升级：从 N 级升到 N+1 级所需金币与时间
export interface THLevelDef {
  level: number
  upgradeCost: number // gold（1 级为起始，无升级费）
  upgradeSeconds: number
}

export const VILLAGE_SIZE = 22 // 村庄网格边长（格）

export const STARTING_RESOURCES = { gold: 1200, elixir: 1200, gems: 500 }

export const TH_LEVELS: THLevelDef[] = [
  { level: 1, upgradeCost: 0, upgradeSeconds: 0 },
  { level: 2, upgradeCost: 1000, upgradeSeconds: 10 },
  { level: 3, upgradeCost: 4000, upgradeSeconds: 25 },
  { level: 4, upgradeCost: 12000, upgradeSeconds: 45 },
  { level: 5, upgradeCost: 30000, upgradeSeconds: 70 },
  { level: 6, upgradeCost: 60000, upgradeSeconds: 100 },
]

export const BUILDINGS: Record<string, BuildingDef> = {
  townhall: {
    type: 'townhall', name: '大本营', category: 'core', size: 4, maxLevel: 6, unlockTH: 1, maxCount: 1,
    costResource: null, baseCost: 0, costGrowth: 1, buildSeconds: 0, baseHp: 2500, hpGrowth: 1.4,
    storage: 'gold', baseStorage: 5000, storageGrowth: 1.5,
    description: '村庄的核心，升级解锁更多建筑。被摧毁即失一星。',
  },
  builderhut: {
    type: 'builderhut', name: '建筑工小屋', category: 'other', size: 2, maxLevel: 1, unlockTH: 1, maxCount: 5,
    costResource: 'gems', baseCost: 200, costGrowth: 1, buildSeconds: 0, baseHp: 250, hpGrowth: 1,
    description: '每间小屋提供一个建筑工人，可同时建造/升级更多建筑。',
  },
  goldmine: {
    type: 'goldmine', name: '金矿', category: 'resource', size: 2, maxLevel: 6, unlockTH: 1, maxCount: 6,
    costResource: 'elixir', baseCost: 150, costGrowth: 1.8, buildSeconds: 8, baseHp: 400, hpGrowth: 1.18,
    produces: 'gold', baseProduction: 4, prodGrowth: 1.4,
    description: '自动产出金币，记得定期收集。',
  },
  elixircollector: {
    type: 'elixircollector', name: '圣水收集器', category: 'resource', size: 2, maxLevel: 6, unlockTH: 1, maxCount: 6,
    costResource: 'gold', baseCost: 150, costGrowth: 1.8, buildSeconds: 8, baseHp: 400, hpGrowth: 1.18,
    produces: 'elixir', baseProduction: 4, prodGrowth: 1.4,
    description: '自动产出圣水，用于训练军队与建造。',
  },
  goldstorage: {
    type: 'goldstorage', name: '金币库', category: 'resource', size: 3, maxLevel: 6, unlockTH: 3, maxCount: 3,
    costResource: 'elixir', baseCost: 1000, costGrowth: 1.8, buildSeconds: 20, baseHp: 600, hpGrowth: 1.2,
    storage: 'gold', baseStorage: 80000, storageGrowth: 1.6,
    description: '提升金币存储上限。',
  },
  elixirstorage: {
    type: 'elixirstorage', name: '圣水库', category: 'resource', size: 3, maxLevel: 6, unlockTH: 3, maxCount: 3,
    costResource: 'gold', baseCost: 1000, costGrowth: 1.8, buildSeconds: 20, baseHp: 600, hpGrowth: 1.2,
    storage: 'elixir', baseStorage: 80000, storageGrowth: 1.6,
    description: '提升圣水存储上限。',
  },
  cannon: {
    type: 'cannon', name: '加农炮', category: 'defense', size: 3, maxLevel: 6, unlockTH: 1, maxCount: 6,
    costResource: 'gold', baseCost: 250, costGrowth: 1.8, buildSeconds: 10, baseHp: 420, hpGrowth: 1.2,
    baseDps: 30, dpsGrowth: 1.25, range: 6, attackTargets: 'ground', attackInterval: 0.8,
    description: '对地单点防御，射程中等。',
  },
  archertower: {
    type: 'archertower', name: '弓箭塔', category: 'defense', size: 3, maxLevel: 6, unlockTH: 2, maxCount: 6,
    costResource: 'gold', baseCost: 1000, costGrowth: 1.8, buildSeconds: 30, baseHp: 420, hpGrowth: 1.2,
    baseDps: 22, dpsGrowth: 1.22, range: 7, attackTargets: 'both', attackInterval: 0.6,
    description: '可对地可对空，射程较远。',
  },
  mortar: {
    type: 'mortar', name: '迫击炮', category: 'defense', size: 3, maxLevel: 6, unlockTH: 3, maxCount: 4,
    costResource: 'gold', baseCost: 3000, costGrowth: 1.8, buildSeconds: 40, baseHp: 400, hpGrowth: 1.2,
    baseDps: 25, dpsGrowth: 1.25, range: 9, attackTargets: 'ground', attackInterval: 3, splash: true,
    description: '远程溅射防御，无法攻击近身目标。',
  },
  wizardtower: {
    type: 'wizardtower', name: '法师塔', category: 'defense', size: 3, maxLevel: 6, unlockTH: 5, maxCount: 4,
    costResource: 'gold', baseCost: 8000, costGrowth: 1.8, buildSeconds: 60, baseHp: 500, hpGrowth: 1.2,
    baseDps: 30, dpsGrowth: 1.25, range: 7, attackTargets: 'both', attackInterval: 1, splash: true,
    description: '可对地可对空的溅射防御。',
  },
  airdefense: {
    type: 'airdefense', name: '防空火箭', category: 'defense', size: 3, maxLevel: 6, unlockTH: 4, maxCount: 4,
    costResource: 'gold', baseCost: 5000, costGrowth: 1.8, buildSeconds: 50, baseHp: 600, hpGrowth: 1.2,
    baseDps: 80, dpsGrowth: 1.25, range: 8, attackTargets: 'air', attackInterval: 1,
    description: '高伤害纯对空防御。',
  },
  barracks: {
    type: 'barracks', name: '兵营', category: 'military', size: 3, maxLevel: 6, unlockTH: 1, maxCount: 2,
    costResource: 'gold', baseCost: 200, costGrowth: 1.6, buildSeconds: 12, baseHp: 400, hpGrowth: 1.15,
    description: '训练军队的场所，升级可解锁更强兵种。',
  },
  armycamp: {
    type: 'armycamp', name: '军队营地', category: 'military', size: 3, maxLevel: 6, unlockTH: 1, maxCount: 4,
    costResource: 'elixir', baseCost: 200, costGrowth: 1.6, buildSeconds: 12, baseHp: 400, hpGrowth: 1.15,
    housing: 40, housingGrowth: 1.3,
    description: '提供军队容量，容量随等级提升。',
  },
  laboratory: {
    type: 'laboratory', name: '实验室', category: 'military', size: 3, maxLevel: 6, unlockTH: 3, maxCount: 1,
    costResource: 'elixir', baseCost: 25000, costGrowth: 1.6, buildSeconds: 60, baseHp: 500, hpGrowth: 1.15,
    description: '研究可提升兵种属性（原型暂未实装研究）。',
  },
  wall: {
    type: 'wall', name: '城墙', category: 'defense', size: 1, maxLevel: 6, unlockTH: 2, maxCount: 75,
    costResource: 'gold', baseCost: 50, costGrowth: 1.5, buildSeconds: 0, baseHp: 700, hpGrowth: 1.5,
    isWall: true,
    description: '阻挡地面部队推进的廉价防御工事。',
  },
}

export const TROOPS: Record<string, TroopDef> = {
  barbarian: {
    type: 'barbarian', name: '野蛮人', housing: 1, cost: 80, costResource: 'elixir', trainSeconds: 5,
    dps: 26, hp: 100, speed: 1.3, range: 0.8, attackInterval: 0.9, target: 'any', canHitAir: false, isAir: false, splash: false,
    description: '近战基础兵种，造价低廉。',
  },
  archer: {
    type: 'archer', name: '弓箭手', housing: 1, cost: 120, costResource: 'elixir', trainSeconds: 8,
    dps: 20, hp: 70, speed: 1.3, range: 4, attackInterval: 0.7, target: 'any', canHitAir: false, isAir: false, splash: false,
    description: '远程攻击，可隔墙射击。',
  },
  giant: {
    type: 'giant', name: '巨人', housing: 5, cost: 500, costResource: 'elixir', trainSeconds: 30,
    dps: 25, hp: 600, speed: 1.0, range: 0.8, attackInterval: 1.2, target: 'defense', canHitAir: false, isAir: false, splash: false,
    description: '高血量，优先攻击防御建筑。',
  },
  goblin: {
    type: 'goblin', name: '哥布林', housing: 1, cost: 100, costResource: 'elixir', trainSeconds: 7,
    dps: 35, hp: 70, speed: 1.7, range: 0.8, attackInterval: 0.6, target: 'resource', canHitAir: false, isAir: false, splash: false,
    description: '移动快，优先掠夺资源建筑。',
  },
  wizard: {
    type: 'wizard', name: '法师', housing: 4, cost: 1500, costResource: 'elixir', trainSeconds: 45,
    dps: 70, hp: 90, speed: 1.1, range: 4, attackInterval: 1, target: 'any', canHitAir: false, isAir: false, splash: true,
    description: '远程溅射伤害，脆弱但高输出。',
  },
  wallbreaker: {
    type: 'wallbreaker', name: '炸弹人', housing: 2, cost: 1000, costResource: 'elixir', trainSeconds: 30,
    dps: 300, hp: 80, speed: 1.4, range: 0.8, attackInterval: 1, target: 'wall', canHitAir: false, isAir: false, splash: true,
    description: '对城墙造成巨额爆炸伤害。',
  },
}

// 兵营等级解锁兵种
export const TROOP_UNLOCK_BY_BARRACKS: Record<number, string[]> = {
  1: ['barbarian', 'archer'],
  2: ['barbarian', 'archer', 'giant'],
  3: ['barbarian', 'archer', 'giant', 'goblin'],
  4: ['barbarian', 'archer', 'giant', 'goblin', 'wallbreaker'],
  5: ['barbarian', 'archer', 'giant', 'goblin', 'wallbreaker', 'wizard'],
  6: ['barbarian', 'archer', 'giant', 'goblin', 'wallbreaker', 'wizard'],
}

// ---- 数值计算辅助 ----
export function buildingCost(def: BuildingDef, level: number): number {
  return Math.round(def.baseCost * Math.pow(def.costGrowth, level - 1))
}
export function buildSeconds(def: BuildingDef, level: number): number {
  return Math.round(def.buildSeconds * (1 + 0.6 * (level - 1)))
}
export function buildingHp(def: BuildingDef, level: number): number {
  return Math.round(def.baseHp * Math.pow(def.hpGrowth, level - 1))
}
export function buildingDps(def: BuildingDef, level: number): number {
  if (!def.baseDps) return 0
  return Math.round(def.baseDps * Math.pow(def.dpsGrowth ?? 1, level - 1))
}
export function buildingProduction(def: BuildingDef, level: number): number {
  if (!def.baseProduction) return 0
  return +(def.baseProduction * Math.pow(def.prodGrowth ?? 1, level - 1)).toFixed(2)
}
export function buildingStorage(def: BuildingDef, level: number): number {
  if (!def.baseStorage) return 0
  return Math.round(def.baseStorage * Math.pow(def.storageGrowth ?? 1, level - 1))
}
export function buildingHousing(def: BuildingDef, level: number): number {
  if (!def.housing) return 0
  return Math.round(def.housing * Math.pow(def.housingGrowth ?? 1, level - 1))
}

export function thUpgradeCost(toLevel: number): number {
  return TH_LEVELS.find((t) => t.level === toLevel)?.upgradeCost ?? 0
}
export function thUpgradeSeconds(toLevel: number): number {
  return TH_LEVELS.find((t) => t.level === toLevel)?.upgradeSeconds ?? 0
}

// 计算村庄某资源的存储上限（大本营同时存储金币与圣水 + 对应仓库之和）
export function storageCapacity(buildings: { type: string; level: number }[], resource: ResourceKind): number {
  return buildings.reduce((sum, b) => {
    const def = BUILDINGS[b.type]
    if (!def) return sum
    if (def.type === 'townhall') return sum + buildingStorage(def, b.level)
    if (def.storage === resource) return sum + buildingStorage(def, b.level)
    return sum
  }, 0)
}

// 计算军队容量上限（所有军队营地之和）
export function armyCapacity(buildings: { type: string; level: number }[]): number {
  return buildings.reduce((sum, b) => {
    const def = BUILDINGS[b.type]
    if (def?.housing) return sum + buildingHousing(def, b.level)
    return sum
  }, 0)
}
