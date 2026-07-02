// 玩家：第一人称控制 + 跳跃物理 + 护甲 + 受伤
import * as THREE from "three";
import { PLATFORM_HEIGHT } from "@/content/maps";
import type { OperatorDef } from "@/types";
import type { PlayerBonuses } from "@/types";
import type { World } from "./World";
import type { Input } from "@/core/Input";

const GRAVITY = 22;
const JUMP_VEL = 7.2;
const EYE_H = 1.6;

export class Player {
  readonly camera: THREE.PerspectiveCamera;
  position = new THREE.Vector3();
  yaw = 0;
  pitch = 0;
  private op: OperatorDef;
  private bonuses: PlayerBonuses;
  hp: number;
  maxHp: number;
  team: "alpha" | "bravo" = "alpha";
  armor: number; // 护甲吸收比例
  armorPoints: number;
  maxArmor: number;
  speed: number;
  alive = true;
  respawnTimer = 0;
  isSprinting = false;
  // 跳跃物理
  private velY = 0;
  private onGround = true;
  private groundY = EYE_H;
  // 击杀连击
  killStreak = 0;
  // 技能冷却
  skillCooldowns: Record<string, number> = {};
  // 镜头抖动
  private shake = 0;
  adsFov = 75;
  private adsCurrent = 75;
  // 警戒度贡献（玩家射击时累积）
  shotNoise = 0;

  constructor(camera: THREE.PerspectiveCamera, op: OperatorDef, bonuses: PlayerBonuses) {
    this.camera = camera;
    this.op = op;
    this.bonuses = bonuses;
    this.maxHp = op.maxHp + bonuses.maxHp;
    this.hp = this.maxHp;
    this.armor = op.armor;
    this.maxArmor = op.armorPoints + bonuses.maxArmor;
    this.armorPoints = this.maxArmor;
    this.speed = op.speed * (1 + bonuses.speed);
  }

  get isOnGround() { return this.onGround; }

  spawn(x: number, z: number) {
    this.position.set(x, EYE_H, z);
    this.velY = 0;
    this.onGround = true;
    this.groundY = EYE_H;
    this.alive = true;
    this.hp = this.maxHp;
    this.armorPoints = this.maxArmor;
    this.respawnTimer = 0;
    this.killStreak = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.shake = 0;
  }

  setAdsFov(fov: number) {
    this.adsFov = fov;
  }

  addShake(amount: number) {
    this.shake = Math.min(1, this.shake + amount);
  }

  addArmor(amount: number): number {
    if (this.armorPoints >= this.maxArmor) return 0;
    const before = this.armorPoints;
    this.armorPoints = Math.min(this.maxArmor, this.armorPoints + amount);
    return this.armorPoints - before;
  }

  addHp(amount: number): number {
    if (this.hp >= this.maxHp) return 0;
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return this.hp - before;
  }

  takeDamage(amount: number): boolean {
    if (!this.alive) return false;
    let dmgToHp = amount;
    if (this.armorPoints > 0) {
      const absorb = amount * this.armor;
      const armorDmg = Math.min(this.armorPoints, absorb);
      this.armorPoints -= armorDmg;
      dmgToHp = amount - armorDmg;
    }
    this.hp = Math.max(0, this.hp - dmgToHp);
    if (this.hp <= 0) {
      this.alive = false;
      this.respawnTimer = 3;
      this.killStreak = 0;
    }
    return !this.alive;
  }

  update(dt: number, input: Input, world: World, aiming: boolean, recoilPitch: number, recoilYaw: number) {
    if (!this.alive) {
      this.respawnTimer = Math.max(0, this.respawnTimer - dt);
      return;
    }
    // 鼠标转向
    const md = input.consumeMouseDelta();
    this.yaw -= md.dx * 0.002;
    this.pitch -= md.dy * 0.002;
    this.pitch += recoilPitch;
    this.yaw += recoilYaw;
    this.pitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, this.pitch));

    // 移动
    const move = input.getMove();
    const sprinting = input.isDown("ShiftLeft") && move.z < 0 && !aiming;
    this.isSprinting = sprinting;
    let sp = this.speed * (sprinting ? 1.4 : 1) * (aiming ? 0.5 : 1);
    if (sprinting) sp *= 1.3;
    // 水域减速（基于当前位置）
    if (world.isOnWater(this.position.x, this.position.z)) sp *= 0.5;
    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    // forward: -z in local
    const fx = -sinY * move.z + cosY * move.x;
    const fz = -cosY * move.z - sinY * move.x;
    let nx = this.position.x + fx * sp * dt;
    let nz = this.position.z + fz * sp * dt;
    // 碰撞
    const collided = world.collide(nx, nz, 0.4);
    nx = collided.x;
    nz = collided.z;

    // 跳跃物理
    const onPlatform = world.isOnPlatform(nx, nz);
    const targetGroundY = onPlatform ? EYE_H + PLATFORM_HEIGHT : EYE_H;
    if (this.onGround && input.isDown("Space")) {
      this.velY = JUMP_VEL;
      this.onGround = false;
    }
    if (!this.onGround) {
      this.velY -= GRAVITY * dt;
      this.position.y += this.velY * dt;
      if (this.position.y <= targetGroundY) {
        this.position.y = targetGroundY;
        this.velY = 0;
        this.onGround = true;
      }
    } else {
      // 跟随高台高度（走上/走下）
      if (Math.abs(this.position.y - targetGroundY) > 0.02) {
        if (targetGroundY < this.position.y) {
          this.onGround = false;
          this.velY = 0;
        } else {
          this.position.y = targetGroundY;
        }
      }
      this.groundY = targetGroundY;
    }

    this.position.x = nx;
    this.position.z = nz;

    // 镜头抖动衰减
    this.shake = Math.max(0, this.shake - dt * 3);
    const shakeX = (Math.random() - 0.5) * this.shake * 0.02;
    const shakeY = (Math.random() - 0.5) * this.shake * 0.02;

    // FOV 平滑（瞄准）
    const targetFov = aiming ? this.adsFov : 75;
    this.adsCurrent += (targetFov - this.adsCurrent) * Math.min(1, dt * 10);
    if (Math.abs(this.camera.fov - this.adsCurrent) > 0.1) {
      this.camera.fov = this.adsCurrent;
      this.camera.updateProjectionMatrix();
    }

    // 应用相机姿态
    this.camera.position.copy(this.position);
    this.camera.position.y += shakeY;
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw + shakeX;
    this.camera.rotation.x = this.pitch;
  }

  dispose() {
    // 无资源需要释放
  }
}
