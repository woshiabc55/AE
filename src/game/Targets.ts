import * as THREE from "three";
import { makeTargetSprite, makeSpark } from "./textures";
import type { World } from "./World";

// 靶场靶标：billboard sprite，命中后倒下并定时重生
// 多种靶标：静态 / 线性移动 / 圆周移动 / 弹出(限时) / 仅爆头

export interface TargetHitResult {
  target: Target;
  /** 命中点距离(沿射线) */
  t: number;
  /** 命中点 Y(用于判定头/胸) */
  hitY: number;
  /** 是否爆头 */
  isHead: boolean;
}

type TargetKind = "static" | "linear" | "circular" | "popup" | "headOnly";

interface Target {
  sprite: THREE.Sprite;
  pos: THREE.Vector3;
  alive: boolean;
  kind: TargetKind;
  /** 重生倒计时(秒)，0=可重生 */
  respawnTimer: number;
  /** 线性移动：起点/终点 + 相位 */
  move?: { from: THREE.Vector3; to: THREE.Vector3; phase: number; speed: number };
  /** 圆周移动：圆心 + 半径 + 角度 + 角速度 */
  circle?: { center: THREE.Vector3; radius: number; angle: number; omega: number };
  /** 弹出靶：存活时间倒计时 */
  popup?: { lifeTimer: number; lifeMax: number };
  /** 受击白闪 */
  hitFlash: number;
  /** 命中半径(仅爆头靶更小) */
  hitRadius: number;
  /** 头部中心 Y(仅爆头靶更高) */
  headY: number;
}

const HIT_RADIUS = 1.3;
const HEAD_RADIUS = 0.55; // 仅爆头靶更小
const HEAD_Y = 1.9; // 头部中心高度
const HEAD_BAND = 0.35; // 头部判定带宽
const RESPAWN_TIME = 1.6;
const POPUP_LIFE = 2.2; // 弹出靶存活时间

export class TargetManager {
  group = new THREE.Group();
  targets: Target[] = [];
  private mat: THREE.SpriteMaterial;
  private headMat: THREE.SpriteMaterial; // 仅爆头靶用红材质
  private sparkMat: THREE.SpriteMaterial;
  private sparks: { sprite: THREE.Sprite; vel: THREE.Vector3; life: number; maxLife: number }[] = [];

  // 统计
  hits = 0;
  headshots = 0;
  shots = 0;
  // 计时挑战：会话开始时间(秒)，0=未开始
  challengeStart = 0;
  challengeActive = false;
  challengeDuration = 30; // 30 秒挑战
  challengeBest = 0; // 最佳命中数(从存档读取)

  constructor() {
    this.mat = new THREE.SpriteMaterial({
      map: makeTargetSprite(),
      transparent: true,
      fog: true,
      depthWrite: false,
    });
    // 仅爆头靶：红色调材质
    this.headMat = new THREE.SpriteMaterial({
      map: makeTargetSprite(),
      transparent: true,
      fog: true,
      depthWrite: false,
      color: 0xff5566,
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
    const t = this.makeTarget("static");
    t.pos.set(x, 1.3, z);
    t.sprite.position.copy(t.pos);
    this.targets.push(t);
    this.group.add(t.sprite);
  }

  // 生成线性移动靶：在 from-to 之间往返
  spawnMoving(from: { x: number; z: number }, to: { x: number; z: number }, speed = 2.4) {
    const t = this.makeTarget("linear");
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

  // 生成圆周移动靶：绕 center 半径 r 转，角速度 omega
  spawnCircular(center: { x: number; z: number }, radius: number, omega: number) {
    const t = this.makeTarget("circular");
    t.circle = {
      center: new THREE.Vector3(center.x, 1.3, center.z),
      radius,
      angle: Math.random() * Math.PI * 2,
      omega,
    };
    t.pos.set(center.x + radius, 1.3, center.z);
    t.sprite.position.copy(t.pos);
    this.targets.push(t);
    this.group.add(t.sprite);
  }

  // 生成弹出靶：命中或超时后消失，定时重生
  spawnPopup(x: number, z: number) {
    const t = this.makeTarget("popup");
    t.pos.set(x, 1.3, z);
    t.sprite.position.copy(t.pos);
    t.popup = { lifeTimer: POPUP_LIFE, lifeMax: POPUP_LIFE };
    this.targets.push(t);
    this.group.add(t.sprite);
  }

  // 生成仅爆头靶：只命中头部才算(小靶，高位)
  spawnHeadOnly(x: number, z: number) {
    const t = this.makeTarget("headOnly");
    t.pos.set(x, HEAD_Y, z); // 直接放在头部高度
    t.sprite.position.copy(t.pos);
    t.sprite.scale.set(1.1, 1.1, 1); // 更小
    t.hitRadius = HEAD_RADIUS;
    t.headY = HEAD_Y;
    // 用红色材质
    t.sprite.material = this.headMat;
    this.targets.push(t);
    this.group.add(t.sprite);
  }

  private makeTarget(kind: TargetKind): Target {
    const sprite = new THREE.Sprite(this.mat);
    sprite.scale.set(2.0, 2.6, 1);
    return {
      sprite,
      pos: new THREE.Vector3(),
      alive: true,
      kind,
      respawnTimer: 0,
      hitFlash: 0,
      hitRadius: HIT_RADIUS,
      headY: HEAD_Y,
    };
  }

  // 按地图布局布置靶标（含多种训练科目）
  populateForWorld(world: World) {
    const p = world.parsed;
    const cx = p.capture.x;
    const cz = p.capture.z;
    // 1) 据点周围环形静态靶
    const ringCount = 6;
    const ringR = Math.min(10, p.halfW * 0.35);
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      this.spawnStatic(cx + Math.cos(a) * ringR, cz + Math.sin(a) * ringR);
    }
    // 2) 远距静态靶（沿地图边缘）
    const far = Math.min(p.halfW, p.halfH) * 0.8;
    this.spawnStatic(cx - far, cz - far * 0.3);
    this.spawnStatic(cx + far, cz - far * 0.3);
    this.spawnStatic(cx - far * 0.3, cz + far);
    this.spawnStatic(cx + far * 0.3, cz + far);
    // 3) 线性移动靶：横向穿越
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
    // 4) 圆周移动靶：绕据点转
    this.spawnCircular({ x: cx, z: cz }, 8, 1.2);
    this.spawnCircular({ x: cx, z: cz }, 12, -0.8);
    // 5) 弹出靶：随机位置
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 6 + Math.random() * 8;
      this.spawnPopup(cx + Math.cos(a) * r, cz + Math.sin(a) * r);
    }
    // 6) 仅爆头靶：高位精准训练
    this.spawnHeadOnly(cx - 6, cz - 8);
    this.spawnHeadOnly(cx + 6, cz - 8);
    this.spawnHeadOnly(cx, cz + 10);
  }

  // 启动计时挑战
  startChallenge() {
    this.challengeStart = performance.now() / 1000;
    this.challengeActive = true;
    this.hits = 0;
    this.headshots = 0;
    this.shots = 0;
  }

  // 计时挑战剩余时间(秒)
  challengeRemaining(): number {
    if (!this.challengeActive) return 0;
    const elapsed = performance.now() / 1000 - this.challengeStart;
    return Math.max(0, this.challengeDuration - elapsed);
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
      // 靶心 Y：仅爆头靶用 headY，其余用 1.4(胸高)
      const targetCenterY = t.kind === "headOnly" ? t.headY : 1.4;
      const sx = t.pos.x - origin.x;
      const sy = targetCenterY - origin.y;
      const sz = t.pos.z - origin.z;
      const proj = sx * dir.x + sy * dir.y + sz * dir.z;
      if (proj < 0 || proj > maxDist || proj > wallDist) continue;
      const px = origin.x + dir.x * proj - t.pos.x;
      const py = origin.y + dir.y * proj - targetCenterY;
      const pz = origin.z + dir.z * proj - t.pos.z;
      const perp = Math.hypot(px, py, pz);
      if (perp < t.hitRadius && proj < bestT) {
        bestT = proj;
        best = t;
      }
    }
    if (!best) return null;
    const hitY = origin.y + dir.y * bestT;
    // 仅爆头靶：始终视为爆头(因为只能命中头部)
    const isHead = best.kind === "headOnly" ? true : Math.abs(hitY - HEAD_Y) < HEAD_BAND;
    return { target: best, t: bestT, hitY, isHead };
  }

  // 命中处理：倒下 + 粒子 + 计数
  registerHit(target: Target, hitY: number, isHead: boolean) {
    target.alive = false;
    // 弹出靶与仅爆头靶重生更慢
    target.respawnTimer = target.kind === "popup" || target.kind === "headOnly" ? 2.5 : RESPAWN_TIME;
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
    // 计时挑战结束判定
    if (this.challengeActive && this.challengeRemaining() <= 0) {
      this.challengeActive = false;
      if (this.hits > this.challengeBest) {
        this.challengeBest = this.hits;
      }
    }
    for (const t of this.targets) {
      if (!t.alive) {
        t.respawnTimer -= dt;
        if (t.respawnTimer <= 0) {
          t.alive = true;
          t.sprite.visible = true;
          t.hitFlash = 0;
          // 弹出靶重生时重置存活时间
          if (t.popup) t.popup.lifeTimer = t.popup.lifeMax;
        } else {
          continue;
        }
      }
      // 弹出靶：超时自动消失
      if (t.popup) {
        t.popup.lifeTimer -= dt;
        if (t.popup.lifeTimer <= 0) {
          t.alive = false;
          t.sprite.visible = false;
          t.respawnTimer = 1.5;
          continue;
        }
      }
      // 线性移动
      if (t.move) {
        t.move.phase += dt * t.move.speed;
        const k = (Math.sin(t.move.phase) + 1) / 2; // 0..1
        t.pos.lerpVectors(t.move.from, t.move.to, k);
      }
      // 圆周移动
      if (t.circle) {
        t.circle.angle += dt * t.circle.omega;
        t.pos.x = t.circle.center.x + Math.cos(t.circle.angle) * t.circle.radius;
        t.pos.z = t.circle.center.z + Math.sin(t.circle.angle) * t.circle.radius;
      }
      // sprite 同步（轻微 bob）
      const bob = Math.sin(performance.now() / 1000 * 3 + t.pos.x) * 0.03;
      const baseY = t.kind === "headOnly" ? t.headY : 1.3;
      t.sprite.position.set(t.pos.x, baseY + bob, t.pos.z);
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
      if (t.popup) t.popup.lifeTimer = t.popup.lifeMax;
    }
    this.hits = 0;
    this.headshots = 0;
    this.shots = 0;
    this.challengeActive = false;
  }

  dispose() {
    this.mat.map?.dispose();
    this.mat.dispose();
    this.headMat.map?.dispose();
    this.headMat.dispose();
    this.sparkMat.map?.dispose();
    this.sparkMat.dispose();
  }
}
