// 敌人管理器：PvE 敌人 AI + 生成 + 渲染（billboard sprite）
import * as THREE from "three";
import { ENEMIES } from "@/content/enemies";
import { makeSoldierSprite, makeSparkWithColor } from "@/core/textures";
import type { World } from "./World";
import type { Player } from "./Player";
import { CELL } from "@/content/maps";
import { distSq, clamp } from "@/lib/utils";

interface Enemy {
  id: number;
  defId: string;
  pos: THREE.Vector3;
  hp: number;
  maxHp: number;
  armor: number;
  alive: boolean;
  sprite: THREE.Sprite;
  // AI 状态
  state: "idle" | "patrol" | "alert" | "attack" | "dead";
  fireCooldown: number;
  moveTarget: THREE.Vector3;
  // 警戒贡献
  alertContribution: number;
}

export interface EnemyHit {
  enemy: Enemy;
  t: number;
  hitY: number;
  isHead: boolean;
  died: boolean;
  damage: number;
}

export class EnemyManager {
  readonly group = new THREE.Group();
  private world: World;
  private player: Player;
  private enemies: Enemy[] = [];
  private nextId = 0;
  private spriteCache: Record<string, THREE.Texture> = {};
  private sparkPool: THREE.Sprite[] = [];
  private sparkTex: THREE.Texture;
  private sparkColor: string;
  onEnemyKilled?: (enemy: Enemy) => void;
  onPlayerHit?: (damage: number) => void;
  onAlertIncrease?: (amount: number) => void;

  constructor(world: World, player: Player, sparkColor: string) {
    this.world = world;
    this.player = player;
    this.sparkColor = sparkColor;
    this.sparkTex = makeSparkWithColor(sparkColor);
  }

  private getSprite(defId: string): THREE.Texture {
    const def = ENEMIES[defId];
    if (!this.spriteCache[defId]) {
      this.spriteCache[defId] = makeSoldierSprite(def.faction, def.type);
    }
    return this.spriteCache[defId];
  }

  spawn(defId: string, x: number, z: number) {
    const def = ENEMIES[defId];
    if (!def) return;
    const tex = this.getSprite(defId);
    const mat = new THREE.SpriteMaterial({ map: tex, fog: true });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, 1.0, z);
    sprite.scale.set(1.2, 1.2, 1);
    this.group.add(sprite);
    const enemy: Enemy = {
      id: this.nextId++,
      defId,
      pos: new THREE.Vector3(x, 1.0, z),
      hp: def.maxHp,
      maxHp: def.maxHp,
      armor: def.armor,
      alive: true,
      sprite,
      state: "idle",
      fireCooldown: Math.random() * 2,
      moveTarget: new THREE.Vector3(x, 1.0, z),
      alertContribution: def.alertContribution,
    };
    this.enemies.push(enemy);
  }

  get aliveEnemies() { return this.enemies.filter((e) => e.alive); }
  get allEnemies() { return this.enemies; }

  aliveCount(): number {
    return this.enemies.filter((e) => e.alive).length;
  }

  // 射线检测敌人
  raycastEnemies(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number, wallDist: number): EnemyHit | null {
    if (wallDist <= 0) return null;
    const effectiveRange = Math.min(maxDist, wallDist);
    let nearest: EnemyHit | null = null;
    let nearestT = effectiveRange;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      // 球心在 1.4 高度
      const dx = e.pos.x - origin.x;
      const dy = 1.4 - origin.y;
      const dz = e.pos.z - origin.z;
      const t = dx * dir.x + dy * dir.y + dz * dir.z;
      if (t < 0 || t > nearestT) continue;
      const px = origin.x + dir.x * t;
      const py = origin.y + dir.y * t;
      const pz = origin.z + dir.z * t;
      const distSqToCenter = (px - e.pos.x) ** 2 + (py - 1.4) ** 2 + (pz - e.pos.z) ** 2;
      if (distSqToCenter < 0.64) { // 半径 0.8
        const hitY = py;
        const isHead = hitY > 1.7;
        nearest = { enemy: e, t, hitY, isHead, died: false, damage: 0 };
        nearestT = t;
      }
    }
    return nearest;
  }

  // 敌人受击
  damageEnemy(enemy: Enemy, damage: number, isHead: boolean): boolean {
    if (!enemy.alive) return false;
    const def = ENEMIES[enemy.defId];
    let dmg = damage;
    if (isHead) dmg *= 2.0;
    // 护甲吸收
    if (enemy.armor > 0) {
      dmg *= (1 - enemy.armor);
    }
    enemy.hp -= dmg;
    // 命中火花
    this.spawnSpark(enemy.pos, isHead);
    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.state = "dead";
      enemy.sprite.visible = false;
      this.onEnemyKilled?.(enemy);
      return true;
    }
    // 被击中后进入警戒
    if (enemy.state === "idle" || enemy.state === "patrol") {
      enemy.state = "attack";
      this.onAlertIncrease?.(enemy.alertContribution);
    }
    return false;
  }

  private spawnSpark(pos: THREE.Vector3, big: boolean) {
    const mat = new THREE.SpriteMaterial({ map: this.sparkTex, fog: true, transparent: true, opacity: 1 });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    sprite.position.y = 1.4;
    sprite.scale.set(big ? 0.6 : 0.4, big ? 0.6 : 0.4, 1);
    this.group.add(sprite);
    this.sparkPool.push(sprite);
  }

  update(dt: number) {
    const now = performance.now();
    // 火花池衰减
    for (let i = this.sparkPool.length - 1; i >= 0; i--) {
      const s = this.sparkPool[i];
      const mat = s.material as THREE.SpriteMaterial;
      mat.opacity -= dt * 4;
      s.scale.multiplyScalar(1 + dt * 2);
      if (mat.opacity <= 0) {
        this.group.remove(s);
        mat.dispose();
        this.sparkPool.splice(i, 1);
      }
    }
    // 敌人 AI
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const def = ENEMIES[e.defId];
      // billboard 朝向相机
      e.sprite.quaternion.copy(this.player.camera.quaternion);

      // 距离玩家
      const distToPlayer = Math.sqrt(distSq(e.pos.x, e.pos.z, this.player.position.x, this.player.position.z));

      // AI 行为
      if (e.state === "idle" || e.state === "patrol") {
        // 巡逻：在原地小幅游走
        if (now % 3000 < 50) {
          e.moveTarget.x = e.pos.x + (Math.random() - 0.5) * 4;
          e.moveTarget.z = e.pos.z + (Math.random() - 0.5) * 4;
        }
        // 玩家靠近 (<15m) 或开枪噪音 → 警戒
        if (distToPlayer < 15 || this.player.shotNoise > 0.5) {
          e.state = "attack";
          this.onAlertIncrease?.(e.alertContribution * 0.3);
        }
      } else if (e.state === "attack") {
        // 朝玩家移动 + 射击
        const dx = this.player.position.x - e.pos.x;
        const dz = this.player.position.z - e.pos.z;
        const len = Math.hypot(dx, dz);
        if (len > 0.001) {
          // 保持距离：狙击手远，重装近
          const desiredDist = def.type === "sniper" ? 18 : def.type === "heavy" ? 8 : 10;
          if (len > desiredDist + 2) {
            e.pos.x += (dx / len) * def.speed * dt;
            e.pos.z += (dz / len) * def.speed * dt;
          } else if (len < desiredDist - 2) {
            e.pos.x -= (dx / len) * def.speed * dt;
            e.pos.z -= (dz / len) * def.speed * dt;
          }
        }
        // 射击
        e.fireCooldown -= dt;
        const fireRange = def.type === "sniper" ? 40 : 25;
        if (e.fireCooldown <= 0 && distToPlayer < fireRange) {
          e.fireCooldown = def.type === "sniper" ? 2.5 : def.type === "heavy" ? 0.5 : 1.2;
          // 命中判定：基于距离
          const hitChance = clamp(0.7 - distToPlayer * 0.02, 0.15, 0.7);
          if (Math.random() < hitChance) {
            this.onPlayerHit?.(def.damage);
          }
        }
      }

      // 碰撞
      const collided = this.world.collide(e.pos.x, e.pos.z, 0.4);
      e.pos.x = collided.x;
      e.pos.z = collided.z;
      e.sprite.position.x = e.pos.x;
      e.sprite.position.z = e.pos.z;
    }
    // 衰减玩家射击噪音
    this.player.shotNoise = Math.max(0, this.player.shotNoise - dt * 2);
  }

  // 清理死亡敌人
  cleanupDead() {
    this.enemies = this.enemies.filter((e) => {
      if (!e.alive) {
        this.group.remove(e.sprite);
        (e.sprite.material as THREE.SpriteMaterial).dispose();
        return false;
      }
      return true;
    });
  }

  // 警戒传播：附近敌人也进入攻击
  alertNearby(x: number, z: number, radius: number) {
    const r2 = radius * radius;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.state === "idle" || e.state === "patrol") {
        if (distSq(e.pos.x, e.pos.z, x, z) < r2) {
          e.state = "attack";
        }
      }
    }
  }

  reset() {
    for (const e of this.enemies) {
      this.group.remove(e.sprite);
      (e.sprite.material as THREE.SpriteMaterial).dispose();
    }
    this.enemies = [];
    for (const s of this.sparkPool) {
      this.group.remove(s);
      (s.material as THREE.SpriteMaterial).dispose();
    }
    this.sparkPool = [];
  }

  dispose() {
    this.reset();
    Object.values(this.spriteCache).forEach((t) => t.dispose());
    this.sparkTex.dispose();
  }
}
