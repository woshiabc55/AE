// engine/factory.ts
// 载具实例工厂：从 VehicleDef 创建 VehicleInstance

import {
  VehicleDef,
  VehicleInstance,
  CrewMember,
  WeaponState,
  ModuleState,
  Team,
  Vec3,
} from './types';
import { createAI } from './ai';

// 创建乘员列表
function makeCrew(count: number): CrewMember[] {
  const roles: CrewMember['role'][] = [
    'commander',
    'gunner',
    'driver',
    'loader',
    'mgunner',
  ];
  const crew: CrewMember[] = [];
  for (let i = 0; i < count; i++) {
    crew.push({ role: roles[i] ?? 'mgunner', alive: true });
  }
  return crew;
}

// 创建武器状态
function makeWeapons(def: VehicleDef): Record<string, WeaponState> {
  const result: Record<string, WeaponState> = {};
  for (const w of def.weapons) {
    result[w.id] = {
      ammoType: w.ammo[0],
      magazine: w.magazine,
      reloadTimer: 0,
      fireCooldown: 0,
      overheated: false,
      heat: 0,
    };
  }
  return result;
}

// 创建模块状态
function makeModules(def: VehicleDef): Record<string, ModuleState> {
  const result: Record<string, ModuleState> = {};
  for (const m of def.modules) {
    result[m.id] = {
      hp: m.hp,
      maxHp: m.hp,
      state: 0,
    };
  }
  return result;
}

export function createVehicle(
  def: VehicleDef,
  team: Team,
  position: Vec3,
  isPlayer: boolean,
  aiDifficulty = 0.5
): VehicleInstance {
  return {
    id: `${def.id}_${team}_${Math.random().toString(36).slice(2, 8)}`,
    defId: def.id,
    team,
    isPlayer,
    position: { ...position },
    velocity: { x: 0, y: 0, z: 0 },
    heading: team === 'red' ? 45 : 225,
    turretAngle: 0,
    gunElevation: 0,
    hp: def.hp,
    maxHp: def.hp,
    isAlive: true,
    moduleStates: makeModules(def),
    crew: makeCrew(def.crew),
    weapons: makeWeapons(def),
    fire: { burning: false, intensity: 0, extinguishAttemptAt: 0 },
    ai: isPlayer ? undefined : createAI(aiDifficulty),
    killCount: 0,
  };
}

// 创建一局对战
export function createMatch(playerVehicleId: string, matchId = 'm1'): {
  playerVehicleId: string;
  red: string[];
  blue: string[];
} {
  return {
    playerVehicleId,
    red: [],
    blue: [],
  };
}
