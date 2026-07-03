// 敌人 AI —— 状态机：IDLE → ALERT → CHASE → ATTACK → DEAD
import type { Enemy, Player } from "@/types";
import { ENEMY_CONFIG, randomPatrolTarget } from "./Enemy";
import { dist, angleDiff, inViewCone, approach, dirVec } from "@/utils/math";
import { tryMove, lineBlocked } from "@/utils/collision";
import { sound } from "@/data/sound";

export interface AIContext {
  player: Player;
  grid: number[][];
  dt: number;
  /** 对玩家造成伤害 */
  damagePlayer: (amount: number) => void;
}

export function updateEnemyAI(enemy: Enemy, ctx: AIContext) {
  const { player, grid, dt } = ctx;
  const cfg = ENEMY_CONFIG[enemy.type];

  if (enemy.hurtFlash > 0) enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt);

  if (enemy.state === "DEAD") {
    enemy.deadTimer += dt;
    return;
  }

  const d = dist(enemy.pos, player.pos);
  const toPlayerAng = Math.atan2(player.pos.y - enemy.pos.y, player.pos.x - enemy.pos.x);
  const hasLOS = !lineBlocked(grid, enemy.pos.x, enemy.pos.y, player.pos.x, player.pos.y);
  const canSee = hasLOS && d < cfg.sightRange && inViewCone(enemy.pos, enemy.dir, player.pos, cfg.sightHalf);

  if (enemy.fireCooldown > 0) enemy.fireCooldown = Math.max(0, enemy.fireCooldown - dt);

  switch (enemy.state) {
    case "IDLE": {
      // 巡逻
      if (canSee || (hasLOS && d < 4)) {
        enemy.state = "CHASE";
        enemy.alertTimer = 6;
        sound.alarm();
        break;
      }
      if (!enemy.patrolTarget || dist(enemy.pos, enemy.patrolTarget) < 0.3) {
        enemy.patrolTarget = randomPatrolTarget(enemy.pos, grid);
      }
      moveToward(enemy, enemy.patrolTarget, cfg.speed * 0.4, grid, dt);
      break;
    }
    case "CHASE":
    case "ALERT": {
      enemy.alertTimer -= dt;
      if (canSee) enemy.alertTimer = 6;
      if (enemy.alertTimer <= 0) {
        enemy.state = "IDLE";
        enemy.patrolTarget = null;
        break;
      }
      if (hasLOS && d < cfg.range) {
        enemy.state = "ATTACK";
        break;
      }
      moveToward(enemy, player.pos, cfg.speed, grid, dt);
      // 朝向玩家
      enemy.dir = approachAngle(enemy.dir, toPlayerAng, dt * 4);
      break;
    }
    case "ATTACK": {
      enemy.dir = approachAngle(enemy.dir, toPlayerAng, dt * 5);
      if (!hasLOS || d > cfg.range * 1.2) {
        enemy.state = "CHASE";
        break;
      }
      if (enemy.fireCooldown <= 0) {
        enemy.fireCooldown = cfg.fireRate;
        // 命中判定：距离越近越准
        const hitChance = cfg.accuracy * (1 - Math.min(0.6, d / (cfg.range * 1.4)));
        if (Math.random() < hitChance) {
          ctx.damagePlayer(cfg.damage);
        }
        sound.shoot(enemy.type === "shotgunner" ? "shotgun" : enemy.type === "rifleman" ? "rifle" : "pistol");
      }
      // 近距离后撤/侧移避免贴脸（保持距离）
      if (d < cfg.range * 0.4) {
        const away = { x: enemy.pos.x - dirVec(toPlayerAng).x, y: enemy.pos.y - dirVec(toPlayerAng).y };
        moveToward(enemy, away, cfg.speed * 0.5, grid, dt);
      }
      break;
    }
  }
}

function moveToward(enemy: Enemy, target: { x: number; y: number } | null, speed: number, grid: number[][], dt: number) {
  if (!target) return;
  const ang = Math.atan2(target.y - enemy.pos.y, target.x - enemy.pos.x);
  const dx = Math.cos(ang) * speed * dt;
  const dy = Math.sin(ang) * speed * dt;
  const before = { ...enemy.pos };
  enemy.pos = tryMove(grid, enemy.pos, dx, dy, 0.3);
  // 若被墙卡住，尝试侧移
  if (enemy.pos.x === before.x && enemy.pos.y === before.y) {
    const sideAng = ang + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2;
    enemy.pos = tryMove(grid, enemy.pos, Math.cos(sideAng) * speed * dt, Math.sin(sideAng) * speed * dt, 0.3);
  } else {
    enemy.dir = approachAngle(enemy.dir, ang, dt * 6);
    enemy.animPhase += speed * dt * 4;
  }
}

function approachAngle(current: number, target: number, maxDelta: number): number {
  let d = angleDiff(target, current);
  if (Math.abs(d) <= maxDelta) return target;
  return current + Math.sign(d) * maxDelta;
}
