import * as THREE from "three";
import { makeTargetSprite, makeSpark } from "./textures";
import type { World } from "./World";

// 靶场靶标：billboard sprite，命中后倒下并定时重生
// 部分靶标为移动靶（沿固定路线往返）

export interface TargetHitResult {
  target: Target;
  /** 命中点距离(沿射线) */
  t: number;
  /** 命中点 Y(用于判定头/胸) */
  hitY: number;
  /** 是否爆头 */
  isHead: boolean;
}

interface Target {
  sprite: THREE.Sprite;
  pos: THREE.Vector3;
  alive: boolean;
  /** 重生倒计时(秒)，0=可重生 */
  respawnTimer: number;
  /** 移动靶：起点/终点 + 相位 */
  move?: { from: THREE.Vector3; to: THREE.Vector3; phase: number; speed: number };
  /** 受击白闪 */
  hitFlash: number;
}

const HIT_RADIUS = 1.3;
const HEAD_Y = 1.9; // 头部中心高度
const HEAD_BAND = 0.35; // 头部判定带宽
const RESPAWN_TIME = 1.6;

export class TargetManager {
  group = new THREE.Group();
  targets: Target[] = [];
  private mat: THREE.SpriteMaterial;
  private sparkMat: THREE.SpriteMaterial;
  private sparks: { sprite: THREE.Sprite; vel: THREE.Vector3; life: number; maxLife: number }[] = [];

  // 统计
  hits = 0;
  headshots = 0;
  shots = 0;

  constructor() {
    this.mat = new THREE.SpriteMaterial({
      map: makeTargetSprite(),
      transparent: true,
      fog: true,
      depthWrite: false,
    });
    this.sparkMat = new THREE.SpriteMaterial({
      map: makeSpark(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false,
    });
  }

  // 生成静态靶
  spawnStatic(x: number, z: number) {
    const t = this.makeTarget();
    t.pos.set(x, 1.3, z);
    t.sprite.position.copy(t.pos);
    this.targets.push(t);
    this.group.add(t.sprite);
  }

  // 生成移动靶：在 from-to 之间往返
  spawnMoving(from: { x: number; z: number }, to: { x: number; z: number }, speed = 2.4) {
    const t = this.makeTarget();
    t.pos.set(from.x, 1.3, from.z);
    t.sprite.position.copy(t.pos);
    t.move = {
      from: new THREE.Vector3(from.x, 1.3, from.z),
      to: new THREE.Vector3(to.x, 1.3, to.z),
      phase: Math.random() * Math.PI * 2,
      speed,
    };
    this.targets.push(t);
    this.group.add(t.sprite);
  }

  private makeTarget(): Target {
    const sprite = new THREE.Sprite(this.mat);
    sprite.scale.set(2.0, 2.6, 1);
    return { sprite, pos: new THREE.Vector3(), alive: true, respawnTimer: 0, hitFlash: 0 };
  }

  // 按地图布局布置靶标
  populateForWorld(world: World) {
    const p = world.parsed;
    const cx = p.capture.x;
    const cz = p.capture.z;
    // 据点周围环形静态靶
    const ringCount = 6;
    const ringR = Math.min(10, p.halfW * 0.35);
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      this.spawnStatic(cx + Math.cos(a) * ringR, cz + Math.sin(a) * ringR);
    }
    // 远距静态靶（沿地图边缘）
    const far = Math.min(p.halfW, p.halfH) * 0.8;
    this.spawnStatic(cx - far, cz - far * 0.3);
    this.spawnStatic(cx + far, cz - far * 0.3);
    this.spawnStatic(cx - far * 0.3, cz + far);
    this.spawnStatic(cx + far * 0.3, cz + far);
    // 移动靶：横向穿越
    const moveR = Math.min(p.halfW * 0.5, 14);
    this.spawnMoving(
      { x: cx - moveR, z: cz + 4 },
      { x: cx + moveR, z: cz + 4 },
      3.0,
    );
    this.spawnMoving(
      { x: cx - moveR * 0.7, z: cz - 6 },
      { x: cx + moveR * 0.7, z: cz - 6 },
      2.2,
    );
  }

  // 射线检测：返回最近存活靶标
  raycastTargets(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDist: number,
    wallDist: number,
  ): TargetHitResult | null {
    let best: Target | null = null;
    let bestT = Infinity;
    for (const t of this.targets) {
      if (!t.alive) continue;
      const sx = t.pos.x - origin.x;
      const sy = 1.4 - origin.y; // 靶心胸高 1.4
      const sz = t.pos.z - origin.z;
      const proj = sx * dir.x + sy * dir.y + sz * dir.z;
      if (proj < 0 || proj > maxDist || proj > wallDist) continue;
      const px = origin.x + dir.x * proj - t.pos.x;
      const py = origin.y + dir.y * proj - 1.4;
      const pz = origin.z + dir.z * proj - t.pos.z;
      const perp = Math.hypot(px, py, pz);
      if (perp < HIT_RADIUS && proj < bestT) {
        bestT = proj;
        best = t;
      }
    }
    if (!best) return null;
    const hitY = origin.y + dir.y * bestT;
    const isHead = Math.abs(hitY - HEAD_Y) < HEAD_BAND;
    return { target: best, t: bestT, hitY, isHead };
  }

  // 命中处理：倒下 + 粒子 + 计数
  registerHit(target: Target, hitY: number, isHead: boolean) {
    target.alive = false;
    target.respawnTimer = RESPAWN_TIME;
    target.sprite.visible = false;
    target.hitFlash = 1;
    this.hits++;
    if (isHead) this.headshots++;
    // 命中粒子
    const p = new THREE.Vector3(target.pos.x, hitY, target.pos.z);
    this.spawnSparks(p, isHead ? 14 : 8);
  }

  private spawnSparks(pos: THREE.Vector3, n: number) {
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(this.sparkMat);
      s.scale.set(0.4, 0.4, 1);
      s.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 2.5;
      const vel = new THREE.Vector3(
        Math.cos(ang) * sp,
        1 + Math.random() * 2.5,
        Math.sin(ang) * sp,
      );
      this.sparks.push({ sprite: s, vel, life: 0.6, maxLife: 0.6 });
      this.group.add(s);
    }
  }

  update(dt: number, world: World) {
    for (const t of this.targets) {
      if (!t.alive) {
        t.respawnTimer -= dt;
        if (t.respawnTimer <= 0) {
          t.alive = true;
          t.sprite.visible = true;
          t.hitFlash = 0;
        } else {
          continue;
        }
      }
      // 移动靶
      if (t.move) {
        t.move.phase += dt * t.move.speed;
        const k = (Math.sin(t.move.phase) + 1) / 2; // 0..1
        t.pos.lerpVectors(t.move.from, t.move.to, k);
      }
      // sprite 同步（轻微 bob）
      const bob = Math.sin(performance.now() / 1000 * 3 + t.pos.x) * 0.03;
      t.sprite.position.set(t.pos.x, 1.3 + bob, t.pos.z);
      // 受击闪白（命中瞬间）
      t.hitFlash = Math.max(0, t.hitFlash - dt * 4);
    }
    // 粒子更新
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.group.remove(sp.sprite);
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vel.y -= 5 * dt;
      sp.sprite.position.x += sp.vel.x * dt;
      sp.sprite.position.y += sp.vel.y * dt;
      sp.sprite.position.z += sp.vel.z * dt;
      sp.sprite.material.opacity = sp.life / sp.maxLife;
      sp.sprite.scale.setScalar((0.4 * sp.life) / sp.maxLife + 0.1);
    }
    void world;
  }

  // 重置所有靶标（重生）
  resetAll() {
    for (const t of this.targets) {
      t.alive = true;
      t.respawnTimer = 0;
      t.hitFlash = 0;
      t.sprite.visible = true;
    }
    this.hits = 0;
    this.headshots = 0;
    this.shots = 0;
  }

  dispose() {
    this.mat.map?.dispose();
    this.mat.dispose();
    this.sparkMat.map?.dispose();
    this.sparkMat.dispose();
  }
}
