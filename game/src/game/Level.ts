// 关卡运行时状态
import type { LevelData, Player, Enemy, Pickup } from "@/types";
import { createPlayer } from "./Player";
import { createEnemies } from "./Enemy";
import { createPickups } from "./Pickup";

export interface World {
  level: LevelData;
  grid: number[][];
  player: Player;
  enemies: Enemy[];
  pickups: Pickup[];
  startTime: number;
  shotsFired: number;
  shotsHit: number;
  kills: number;
}

export function loadWorld(level: LevelData): World {
  return {
    level,
    grid: level.grid,
    player: createPlayer(level),
    enemies: createEnemies(level),
    pickups: createPickups(level),
    startTime: performance.now(),
    shotsFired: 0,
    shotsHit: 0,
    kills: 0,
  };
}

export function aliveEnemies(world: World): Enemy[] {
  return world.enemies.filter((e) => e.state !== "DEAD");
}
