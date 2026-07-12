// player.js — 玩家控制器 (移动/转向/碰撞/视角摆动)
import { isSolid } from './map.js';

export class Player {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.pitch = 0;        // 垂直视角偏移
    this.fovScale = 0.66;  // FOV 平面缩放
    this.radius = 0.25;    // 碰撞半径
    this.speed = 3.2;      // 基础移速 格/秒
    this.sprintMul = 1.7;
    this.turnSpeed = 2.4;  // 键盘转向 弧度/秒
    this.mouseSens = 0.0022;

    // 状态
    this.health = 100;
    this.maxHealth = 100;
    this.armor = 0;
    this.maxArmor = 100;
    this.alive = true;

    // 视觉
    this.bobPhase = 0;
    this.bobAmount = 0;    // 当前摆动量 (用于武器)
    this.moveSway = { x: 0, y: 0 }; // 传给武器系统的摆动
    this.stepDist = 0;     // 累计行走距离 (用于脚步音)
  }

  reset(x, y, angle) {
    this.x = x; this.y = y; this.angle = angle;
    this.pitch = 0; this.bobPhase = 0; this.bobAmount = 0;
    this.health = 100; this.armor = 0; this.alive = true;
    this.moveSway = { x: 0, y: 0 };
  }

  update(dt, input, grid) {
    if (!this.alive) return;

    // --- 转向: 鼠标 + 方向键 ---
    const { dx: mdx, dy: mdy } = input.consumeMouseDelta();
    this.angle += mdx * this.mouseSens;
    this.pitch -= mdy * this.mouseSens * 0.8;
    // 限制俯仰
    this.pitch = Math.max(-160, Math.min(160, this.pitch));
    // 俯仰回弹
    this.pitch *= 0.92;

    const keyTurn = input.getTurn();
    this.angle += keyTurn * this.turnSpeed * dt;

    // --- 移动 ---
    const move = input.getMove();
    const sprint = input.isDown('ShiftLeft') || input.isDown('ShiftRight');
    const spd = this.speed * (sprint ? this.sprintMul : 1) * dt;

    let mvX = 0, mvY = 0;
    // 前后 (沿视线)
    mvX += Math.cos(this.angle) * move.y * spd;
    mvY += Math.sin(this.angle) * move.y * spd;
    // 左右 (垂直视线)
    mvX += Math.cos(this.angle + Math.PI / 2) * move.x * spd;
    mvY += Math.sin(this.angle + Math.PI / 2) * move.x * spd;

    // 碰撞检测 (分轴)
    const r = this.radius;
    const nx = this.x + mvX;
    const ny = this.y + mvY;
    if (!isSolid(grid, nx + Math.sign(mvX) * r, this.y - r) &&
        !isSolid(grid, nx + Math.sign(mvX) * r, this.y + r)) {
      this.x = nx;
    }
    if (!isSolid(grid, this.x - r, ny + Math.sign(mvY) * r) &&
        !isSolid(grid, this.x + r, ny + Math.sign(mvY) * r)) {
      this.y = ny;
    }

    // --- 视角摆动 (用于武器 + 屏幕摇) ---
    const moving = (move.x !== 0 || move.y !== 0) ? 1 : 0;
    const targetBob = moving * (sprint ? 1.3 : 1.0);
    this.bobAmount += (targetBob - this.bobAmount) * Math.min(1, dt * 8);

    if (moving) {
      this.bobPhase += dt * (sprint ? 12 : 8);
      this.stepDist += spd;
    } else {
      this.bobPhase += dt * 2; // 待机微摆
    }

    this.moveSway.x = Math.cos(this.bobPhase) * 6 * this.bobAmount;
    this.moveSway.y = Math.abs(Math.sin(this.bobPhase)) * 8 * this.bobAmount;
  }

  // 受伤
  damage(amount) {
    if (!this.alive) return 0;
    let dmg = amount;
    if (this.armor > 0) {
      const absorbed = Math.min(this.armor, dmg * 0.5);
      this.armor -= absorbed;
      dmg -= absorbed;
    }
    this.health -= dmg;
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
    }
    return dmg;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  addArmor(amount) {
    this.armor = Math.min(this.maxArmor, this.armor + amount);
  }
}
