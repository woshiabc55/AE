/**
 * 战争雷霆逻辑引擎 — 统一入口
 *
 * 导出所有子系统，供 React 层调用
 *
 * 使用示例：
 * ```ts
 * import { Engine, spawnVehicle, resolveHit } from './engine';
 *
 * const engine = new Engine();
 * const player = spawnVehicle(1, VEHICLE_MAP['tiger_h1'], {x:200,y:500}, 0, 'A');
 * ```
 */

// 核心
export { EventBus, eventBus } from './core/EventBus';
export { GameLoop } from './core/GameLoop';
export { EntityManager } from './core/EntityManager';
export * as Vec2Utils from './core/Vector2';

// 物理
export {
  applyNormalization, lineOfSightThickness, consumeEra,
  compositePenalty, overmatchRatio, isHardOvermatch, isCaliberOvermatch,
} from './physics/Armor';
export {
  demarrPenetration, lanzOdermatt, heatPenetration, hePenetration,
  computePenetration, penetrationAtDistance, canPenetrate,
} from './physics/Penetration';
export { resolveRicochet, ricochetProbability, defaultRicochetCurve } from './physics/Ricochet';
export {
  createShell, advanceShell, velocityAtDistance, currentPenetration,
} from './physics/Ballistics';
export { generateSpallCone, applySpallCone, isModuleInCone } from './physics/Spalling';
export { resolveHit, predictPenetration, resolveHesh } from './physics/HitResolver';

// 损伤
export {
  applyModuleDamage, repairModule, computeVehiclePenalty,
  createDefaultModules, EFFECT_TABLE,
} from './damage/Modules';
export {
  killCrewMember, checkCrewHits, isAllCrewDead, getEffectiveCrewStatus,
  effectiveReloadTime, createDefaultCrew, CREW_POSITIONS,
} from './damage/Crew';
export {
  tryIgnite, updateFire, extinguish, escalateFire, createFireState,
} from './damage/Fire';
export { applySpallToVehicle, isVehicleDestroyed, computeVehicleHealth } from './damage/DamageModel';

// 载具
export {
  spawnVehicle, updateVehicle, driveVehicle, rotateTurret,
  fire, getReloadTime, getCurrentShell, switchShell, getArmorPlate, spot,
} from './vehicles/Vehicle';
export {
  aimAt, fireAtTarget, distanceTo, inRange, reloadProgress, totalAmmo,
} from './vehicles/Tank';
export { createShell as createShellDef, SHELL_DATABASE, buildShellDb } from './vehicles/ShellTypes';

// 经济
export {
  lineupBattleRating, matchBracket, isInMatch, brRewardMultiplier,
} from './economy/BattleRating';
export {
  getTechTreeNodes, canResearch, canPurchase, getUnlockables, techTreeOrder, ALL_NATIONS,
} from './economy/TechTree';
export { matchmake, generateEnemyLineup, estimateWaitTime } from './economy/Matchmaking';
export {
  SpawnPointTracker, spawnCost, killReward, INITIAL_SPAWN_POINTS, REWARDS,
} from './economy/SpawnPoints';
export {
  PlayerProfile, calculateRewards,
} from './economy/ResearchPoints';
export {
  defaultModifications, applyMobilityMods, modificationProgress, totalModRp,
} from './economy/Modifications';

// AI
export { Sequence, Selector, Action, Condition, Not, Timeout } from './ai/BehaviorTree';
export { buildTankAI, runTankAI } from './ai/TankAI';

// 数据
export { VEHICLE_DATABASE, VEHICLE_MAP, vehiclesByNation, vehiclesByBr } from './data/vehicles';
export { createDefaultMap, updateCaptureZone, countZones, isInZone } from './data/maps';

// 类型
export type {
  Nation, VehicleClass, Era, BattleMode, Team,
  ArmorPlate, ArmorLayout, ArmorSide, ArmorMaterial,
  ShellKind, ShellDefinition, PenetrationPoint,
  ModuleType, ModuleState, VehicleModule,
  CrewRole, CrewMember,
  VehicleDefinition, Armament, MobilitySpec,
  Vec2, Entity, GameEvent, SpallCone, MatchStats,
  HitResult, HitContext,
} from './types';

// 运行时载具类型（定义在 vehicles/Vehicle.ts）
export type { VehicleRuntime } from './vehicles/Vehicle';
export type { FireState } from './damage/Fire';
export type { Branch } from './economy/TechTree';
export type { Modification, ModificationCategory, ModificationEffect } from './economy/Modifications';

/**
 * 引擎门面 — 封装常用组合操作
 */
import { EntityManager } from './core/EntityManager';
import { EventBus, eventBus } from './core/EventBus';
import { GameLoop } from './core/GameLoop';
import { buildShellDb } from './vehicles/ShellTypes';
import { VEHICLE_MAP } from './data/vehicles';

export class Engine {
  readonly entities: EntityManager;
  readonly events: EventBus;
  readonly loop: GameLoop;
  readonly shellDb: Map<string, import('./types').ShellDefinition>;

  constructor() {
    this.entities = new EntityManager();
    this.events = eventBus;
    this.loop = new GameLoop(this.entities, this.events);
    this.shellDb = buildShellDb();
  }

  /** 重置引擎（新战斗） */
  reset(): void {
    this.entities.reset();
    this.events.reset();
  }

  /** 获取载具定义 */
  getVehicle(defId: string) {
    return VEHICLE_MAP[defId];
  }
}
