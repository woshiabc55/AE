// 敌人定义与工厂
import type { Enemy, EnemyType, LevelData, Vec2 } from "@/types";

export interface EnemyConfig {
  hp: number;
  speed: number;
  /** 攻击间隔（秒） */
  fireRate: number;
  damage: number;
  /** 开火距离（格） */
  range: number;
  /** 视野距离 */
  sightRange: number;
  /** 视野半角（弧度） */
  sightHalf: number;
  /** 命中概率（基础） */
  accuracy: number;
}

export const ENEMY_CONFIG: Record<EnemyType, EnemyConfig> = {
  grunt: {
    hp: 40,
    speed: 1.7,
    fireRate: 1.3,
    damage: 8,
    range: 11,
    sightRange: 14,
    sightHalf: 0.62,
    accuracy: 0.55,
  },
  rifleman: {
    hp: 65,
    speed: 1.5,
    fireRate: 0.85,
    damage: 10,
    range: 16,
    sightRange: 17,
    sightHalf: 0.55,
    accuracy: 0.62,
  },
  shotgunner: {
    hp: 85,
    speed: 2.0,
    fireRate: 1.6,
    damage: 18,
    range: 6,
    sightRange: 11,
    sightHalf: 0.7,
    accuracy: 0.7,
  },
};

let nextId = 1;

export function createEnemies(level: LevelData): Enemy[] {
  return level.enemies.map((e) => {
    const cfg = ENEMY_CONFIG[e.type];
    return {
      id: nextId++,
      pos: { ...e.pos },
      dir: Math.random() * Math.PI * 2,
      hp: cfg.hp,
      maxHp: cfg.hp,
      state: "IDLE",
      type: e.type,
      fireCooldown: Math.random() * 1.5,
      hurtFlash: 0,
      patrolTarget: null,
      deadTimer: 0,
      alertTimer: 0,
      animPhase: Math.random() * 10,
      counted: false,
    };
  });
}

/** 巡逻目标生成 */
export function randomPatrolTarget(pos: Vec2, grid: number[][]): Vec2 | null {
  for (let i = 0; i < 8; i++) {
    const ang = Math.random() * Math.PI * 2;
    const r = 2 + Math.random() * 4;
    const tx = pos.x + Math.cos(ang) * r;
    const ty = pos.y + Math.sin(ang) * r;
    const gx = Math.floor(tx);
    const gy = Math.floor(ty);
    if (gy >= 0 && gy < grid.length && gx >= 0 && gx < grid[0].length && grid[gy][gx] === 0) {
      return { x: tx, y: ty };
    }
  }
  return null;
}
