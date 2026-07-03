// 战斗 —— 即时命中扫描 (hitscan)
import type { Player, Enemy, WeaponId } from "@/types";
import { WEAPONS } from "@/data/weapons";
import { castRay } from "@/utils/collision";
import { sound } from "@/data/sound";

export interface HitResult {
  enemyId: number;
  killed: boolean;
}

const ENEMY_RADIUS = 0.42;

/**
 * 玩家开火命中扫描。返回被命中的敌人列表（每发弹丸一条）。
 */
export function fireWeapon(
  player: Player,
  enemies: Enemy[],
  grid: number[][],
): HitResult[] {
  const def = WEAPONS[player.weapon];
  const pellets = def.pellets ?? 1;
  const results: HitResult[] = [];

  for (let i = 0; i < pellets; i++) {
    const spread = (Math.random() - 0.5) * def.spread * 2;
    const ang = player.dir + spread + (Math.random() - 0.5) * 0.01;
    const rdx = Math.cos(ang);
    const rdy = Math.sin(ang);

    // 墙体距离
    const wall = castRay(grid, player.pos.x, player.pos.y, rdx, rdy);
    const wallDist = wall ? wall.dist : def.range;

    // 寻找最近被命中的敌人
    let best: Enemy | null = null;
    let bestT = Infinity;
    for (const e of enemies) {
      if (e.state === "DEAD") continue;
      const ex = e.pos.x - player.pos.x;
      const ey = e.pos.y - player.pos.y;
      const t = ex * rdx + ey * rdy; // 沿射线投影
      if (t <= 0 || t > Math.min(wallDist, def.range)) continue;
      const perpX = ex - rdx * t;
      const perpY = ey - rdy * t;
      const perp = Math.hypot(perpX, perpY);
      if (perp < ENEMY_RADIUS && t < bestT) {
        bestT = t;
        best = e;
      }
    }

    if (best) {
      const killed = applyDamage(best, def.damage);
      results.push({ enemyId: best.id, killed });
    }
  }

  if (results.length > 0) {
    sound.enemyHit();
  }
  return results;
}

/** 对敌人造成伤害，返回是否致死 */
export function applyDamage(enemy: Enemy, dmg: number): boolean {
  if (enemy.state === "DEAD") return false;
  enemy.hp -= dmg;
  enemy.hurtFlash = 0.18;
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.state = "DEAD";
    enemy.deadTimer = 0;
    sound.enemyDeath();
    return true;
  }
  // 受击立即警觉
  if (enemy.state === "IDLE") {
    enemy.state = "CHASE";
    enemy.alertTimer = 6;
  }
  return false;
}

/** 玩家受击：先扣护甲再扣血 */
export function damagePlayer(player: Player, amount: number) {
  if (player.armor > 0) {
    const absorbed = Math.min(player.armor, amount * 0.6);
    player.armor -= absorbed;
    amount -= absorbed;
  }
  player.hp = Math.max(0, player.hp - amount);
  player.hurtFlash = 0.4;
}

export function weaponDef(id: WeaponId) {
  return WEAPONS[id];
}
