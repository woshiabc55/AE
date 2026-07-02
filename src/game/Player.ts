import * as THREE from "three";
import type { Input } from "./Input";
import type { World } from "./World";
import type { OperatorDef } from "./operators";
import { PLATFORM_HEIGHT } from "./maps";

const EYE_H = 1.7;
const SPRINT_MULT = 1.5;
const ACCEL = 12;
const GRAVITY = 22; // 重力加速度
const JUMP_VEL = 7.2; // 起跳初速度

export class Player {
  position = new THREE.Vector3();
  yaw = 0;
  pitch = 0;
  hp: number;
  maxHp: number;
  armor: number; // 减伤系数(0~1)，由干员职业决定，保留用于计算
  armorPoints: number; // 当前护甲值(可消耗)
  maxArmor: number; // 最大护甲值
  speed: number;
  alive = true;
  respawnTimer = 0;
  kills = 0;
  deaths = 0;
  team: "alpha" | "bravo" = "alpha";
  private bobPhase = 0;
  private velX = 0;
  private velZ = 0;
  private velY = 0; // 垂直速度(跳跃/重力)
  private onGround = true; // 是否在地面上(可跳跃)
  private groundY = EYE_H; // 当前脚下地面高度(含高台)
  private smoothDX = 0;
  private smoothDY = 0;
  private shake = 0;
  private curFov = 75;
  private adsFovTarget = 75; // 瞄准 FOV(由 Weapon 设定)
  isSprinting = false;
  // 只读访问器：供外部（音效等）读取地面状态
  get isOnGround() { return this.onGround; }

  constructor(private camera: THREE.PerspectiveCamera, op: OperatorDef) {
    this.maxHp = op.maxHp;
    this.hp = op.maxHp;
    this.armor = op.armor;
    // 护甲值：根据职业减伤系数映射（突击50/侦察35/支援75）
    this.maxArmor = Math.round(50 + op.armor * 100);
    this.armorPoints = this.maxArmor;
    this.speed = op.speed;
    // adsFov 由 Weapon 每帧通过 setAdsFov 注入，这里给一个默认值
    this.adsFovTarget = 55;
  }

  // 设定瞄准 FOV 目标(干员不同倍率不同)
  setAdsFov(fov: number) {
    this.adsFovTarget = fov;
  }

  spawn(x: number, z: number) {
    this.position.set(x, EYE_H, z);
    this.yaw = 0;
    this.pitch = 0;
    this.hp = this.maxHp;
    this.armorPoints = this.maxArmor;
    this.alive = true;
    this.respawnTimer = 0;
    this.velX = 0;
    this.velZ = 0;
    this.velY = 0;
    this.onGround = true;
    this.groundY = EYE_H;
    this.shake = 0;
    this.curFov = 75;
    this.syncCamera();
  }

  // 补充护甲（拾取护甲包），返回实际补充量
  addArmor(amount: number): number {
    if (!this.alive) return 0;
    const before = this.armorPoints;
    this.armorPoints = Math.min(this.maxArmor, this.armorPoints + amount);
    return this.armorPoints - before;
  }

  addShake(amount: number) {
    this.shake = Math.min(1.2, this.shake + amount);
  }

  takeDamage(amount: number): boolean {
    if (!this.alive) return false;
    // 护甲优先吸收伤害：护甲减伤系数决定护甲吸收比例
    // 有护甲时：护甲吸收 amount*armor 的伤害，剩余穿透到 HP
    let dmgToHp = amount;
    if (this.armorPoints > 0) {
      const absorb = amount * this.armor; // 护甲吸收比例
      const armorDmg = Math.min(this.armorPoints, absorb);
      this.armorPoints -= armorDmg;
      dmgToHp = amount - armorDmg; // 穿透到 HP 的伤害
    }
    this.hp = Math.max(0, this.hp - dmgToHp);
    this.addShake(0.5);
    if (this.hp <= 0) {
      this.alive = false;
      this.deaths++;
      this.respawnTimer = 4;
      return true; // died
    }
    return false;
  }

  update(dt: number, input: Input, world: World, aiming: boolean, recoilPitch: number, recoilYaw: number = 0) {
    if (!this.alive) {
      this.respawnTimer = Math.max(0, this.respawnTimer - dt);
      return;
    }

    const { dx, dy } = input.consumeMouseDelta();
    const smooth = 0.35;
    this.smoothDX = this.smoothDX * (1 - smooth) + dx * smooth;
    this.smoothDY = this.smoothDY * (1 - smooth) + dy * smooth;
    this.yaw -= this.smoothDX * 0.0024;
    this.pitch -= this.smoothDY * 0.0024;
    // 水平后坐力作用于 yaw(开火时枪口横向跳动)
    this.yaw -= recoilYaw;
    const lim = Math.PI / 2 - 0.05;
    this.pitch = Math.max(-lim, Math.min(lim, this.pitch));

    const move = input.getMove();
    const moving = move.x !== 0 || move.z !== 0;
    this.isSprinting =
      (input.isDown("ShiftLeft") || input.isDown("ShiftRight")) && moving;
    const speed = this.isSprinting ? this.speed * SPRINT_MULT : this.speed;
    // FOV：冲刺放宽 / 瞄准收紧
    const targetFov = this.isSprinting ? 84 : aiming ? this.adsFovTarget : 75;
    this.curFov += (targetFov - this.curFov) * Math.min(1, dt * 8);
    if (Math.abs(this.curFov - this.camera.fov) > 0.05) {
      this.camera.fov = this.curFov;
      this.camera.updateProjectionMatrix();
    }

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const targetVX = (-forward.x * move.z + right.x * move.x) * speed;
    const targetVZ = (-forward.z * move.z + right.z * move.x) * speed;
    const k = Math.min(1, dt * ACCEL);
    this.velX += (targetVX - this.velX) * k;
    this.velZ += (targetVZ - this.velZ) * k;
    if (!moving) {
      this.velX *= 1 - Math.min(1, dt * ACCEL);
      this.velZ *= 1 - Math.min(1, dt * ACCEL);
    }

    const RADIUS = 0.85;
    const nx = this.position.x + this.velX * dt;
    const nz = this.position.z + this.velZ * dt;
    if (!world.collides(nx, this.position.z, RADIUS)) this.position.x = nx;
    else this.velX *= 0.2;
    if (!world.collides(this.position.x, nz, RADIUS)) this.position.z = nz;
    else this.velZ *= 0.2;

    // —— 垂直物理：跳跃 + 重力 + 高台支撑 ——
    // 查询当前脚下地面高度（含高台）
    const onPlatform = world.isOnPlatform(this.position.x, this.position.z);
    const targetGroundY = onPlatform ? EYE_H + PLATFORM_HEIGHT : EYE_H;
    // 跳跃输入（仅地面时）
    if (this.onGround && input.isDown("Space")) {
      this.velY = JUMP_VEL;
      this.onGround = false;
    }
    if (!this.onGround) {
      this.velY -= GRAVITY * dt;
      this.position.y += this.velY * dt;
      // 落地检测
      if (this.position.y <= targetGroundY) {
        this.position.y = targetGroundY;
        this.velY = 0;
        this.onGround = true;
      }
    } else {
      // 在地面：跟随高台高度（走上高台/走下高台）
      if (Math.abs(this.position.y - targetGroundY) > 0.02) {
        // 走下高台：直接坠落
        if (targetGroundY < this.position.y) {
          this.onGround = false;
          this.velY = 0;
        } else {
          this.position.y = targetGroundY;
        }
      }
      this.groundY = targetGroundY;
    }

    const bobSpeed = this.isSprinting ? 13 : 9;
    if (moving && this.onGround) this.bobPhase += dt * bobSpeed;
    const curSpeed = Math.hypot(this.velX, this.velZ);
    const bobScale = Math.min(1, curSpeed / this.speed);
    const bob = (moving && this.onGround) ? Math.sin(this.bobPhase) * 0.06 * bobScale : (this.onGround ? Math.sin(this.bobPhase) * 0.02 : 0);
    // y = 地面高度 + 摇晃（跳跃时 y 已含垂直位移）
    if (this.onGround) this.position.y = targetGroundY + bob;

    this.shake = Math.max(0, this.shake - dt * 2.2);
    this.syncCamera(recoilPitch);
  }

  private syncCamera(recoilPitch = 0) {
    this.camera.position.copy(this.position);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    // 后坐力上抬叠加到 pitch(向上)
    this.camera.rotation.x = this.pitch + recoilPitch;
    if (this.shake > 0) {
      const s = this.shake * 0.04;
      this.camera.rotation.y += (Math.random() - 0.5) * s;
      this.camera.rotation.x += (Math.random() - 0.5) * s;
    }
  }

  getForward(out: THREE.Vector3) {
    return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }
}
