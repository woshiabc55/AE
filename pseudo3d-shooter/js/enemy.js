// enemy.js — 敌人实体 + AI + 精灵渲染
import { isSolid } from './map.js';

// 敌人类型定义
const ENEMY_TYPES = {
  guard: {
    health: 60,
    speed: 1.4,
    damage: 8,
    fireRate: 1.2,
    range: 9,
    sightRange: 12,
    score: 100,
    color: { body: '#3a4a2a', accent: '#6a8a4a', skin: '#8a7a5a' },
    height: 0.9,
  },
  soldier: {
    health: 100,
    speed: 1.8,
    damage: 12,
    fireRate: 0.9,
    range: 11,
    sightRange: 14,
    score: 200,
    color: { body: '#2a3a4a', accent: '#4a6a8a', skin: '#8a7a5a' },
    height: 0.95,
  },
  heavy: {
    health: 200,
    speed: 1.1,
    damage: 18,
    fireRate: 0.7,
    range: 12,
    sightRange: 15,
    score: 400,
    color: { body: '#4a2a2a', accent: '#8a4a4a', skin: '#7a6a5a' },
    height: 1.1,
  },
};

export class Enemy {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    const def = ENEMY_TYPES[type];
    this.def = def;
    this.health = def.health;
    this.maxHealth = def.health;
    this.alive = true;
    this.state = 'idle';   // idle | alert | chase | attack | dead
    this.angle = 0;
    this.fireCooldown = 0;
    this.hitFlash = 0;
    this.deathTimer = 0;
    this.animPhase = Math.random() * Math.PI * 2;
    this.lastSeenPlayer = 0;
    this.targetX = x;
    this.targetY = y;
    this.moving = false;
    this.attackAnim = 0;
  }

  // 视线检测: 检查敌人到玩家之间是否有墙
  hasLineOfSight(player, grid) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.def.sightRange) return false;
    // 步进检测
    const steps = Math.ceil(dist * 4);
    const sx = dx / steps;
    const sy = dy / steps;
    let cx = this.x, cy = this.y;
    for (let i = 0; i < steps; i++) {
      cx += sx; cy += sy;
      if (isSolid(grid, cx, cy)) return false;
    }
    return true;
  }

  update(dt, player, grid, onShoot) {
    if (!this.alive) {
      this.deathTimer += dt;
      return;
    }
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.attackAnim > 0) this.attackAnim -= dt;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    const canSee = this.hasLineOfSight(player, grid) && player.alive;

    if (canSee) {
      this.lastSeenPlayer = 0;
      this.angle = Math.atan2(dy, dx);
      if (dist < this.def.range) {
        this.state = 'attack';
      } else {
        this.state = 'chase';
        this.targetX = player.x;
        this.targetY = player.y;
      }
    } else {
      this.lastSeenPlayer += dt;
      if (this.lastSeenPlayer > 3) {
        this.state = 'idle';
      } else if (this.state !== 'chase') {
        this.state = 'chase';
      }
    }

    // 行为
    this.moving = false;
    if (this.state === 'chase') {
      this._moveToward(this.targetX, this.targetY, dt, grid);
    } else if (this.state === 'attack') {
      // 攻击: 保持距离, 射击
      if (canSee && this.fireCooldown <= 0) {
        this.fireCooldown = this.def.fireRate;
        this.attackAnim = 0.2;
        onShoot(this, player);
      }
      // 太近则后退, 太远则靠近
      if (dist < 3) {
        this._moveAway(player.x, player.y, dt, grid);
      } else if (dist > this.def.range * 0.8) {
        this._moveToward(player.x, player.y, dt, grid);
      }
    }

    // 行走动画
    if (this.moving) this.animPhase += dt * 8;
  }

  _moveToward(tx, ty, dt, grid) {
    const dx = tx - this.x, dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.1) return;
    const spd = this.def.speed * dt;
    const nx = this.x + (dx / dist) * spd;
    const ny = this.y + (dy / dist) * spd;
    if (!isSolid(grid, nx, this.y)) this.x = nx;
    if (!isSolid(grid, this.x, ny)) this.y = ny;
    this.moving = true;
  }

  _moveAway(tx, ty, dt, grid) {
    const dx = this.x - tx, dy = this.y - ty;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.1) return;
    const spd = this.def.speed * dt;
    const nx = this.x + (dx / dist) * spd;
    const ny = this.y + (dy / dist) * spd;
    if (!isSolid(grid, nx, this.y)) this.x = nx;
    if (!isSolid(grid, this.x, ny)) this.y = ny;
    this.moving = true;
  }

  takeDamage(amount) {
    if (!this.alive) return false;
    this.health -= amount;
    this.hitFlash = 0.12;
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
      this.state = 'dead';
      this.deathTimer = 0;
      return true; // 击杀
    }
    // 被击中时进入警觉
    if (this.state === 'idle') this.state = 'chase';
    return false;
  }

  // 精灵渲染 (billboard)
  draw(ctx, screenX, screenY, scale, dist, player) {
    const def = this.def;
    const W = scale;
    const H = scale * def.height * 0.75;

    ctx.save();
    ctx.translate(screenX, screenY);

    // 距离雾化
    const fog = Math.max(0.15, 1 - dist / 14);
    ctx.globalAlpha = fog;

    // 死亡: 倒地动画
    let deadOffset = 0, deadRot = 0, deadAlpha = 1;
    if (!this.alive) {
      const t = Math.min(1, this.deathTimer / 0.5);
      deadOffset = t * H * 0.4;
      deadRot = t * 0.5;
      deadAlpha = 1 - Math.min(1, Math.max(0, (this.deathTimer - 1) / 1));
      ctx.globalAlpha = fog * deadAlpha;
      ctx.translate(0, deadOffset);
      ctx.rotate(deadRot);
    }

    // 受击闪白
    const flash = this.hitFlash > 0 ? 1 : 0;

    this._drawBody(ctx, W, H, flash, player);
    ctx.restore();
  }

  _drawBody(ctx, W, H, flash, player) {
    const c = this.def.color;
    const halfW = W / 2;
    const topY = -H;
    const legSwing = this.moving ? Math.sin(this.animPhase) * 4 : 0;
    const breathe = this.alive ? Math.sin(this.animPhase * 0.5) * 1.5 : 0;

    // === 影子 ===
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, halfW * 0.5, halfW * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // === 腿 ===
    const legColor = this._shade(c.body, 0.7);
    ctx.fillStyle = flash ? '#fff' : legColor;
    // 左腿
    ctx.fillRect(-halfW * 0.4 + legSwing, -H * 0.45, halfW * 0.3, H * 0.45);
    // 右腿
    ctx.fillRect(halfW * 0.1 - legSwing, -H * 0.45, halfW * 0.3, H * 0.45);
    // 靴子
    ctx.fillStyle = flash ? '#fff' : '#1a1a1a';
    ctx.fillRect(-halfW * 0.42 + legSwing, -H * 0.08, halfW * 0.34, H * 0.08);
    ctx.fillRect(halfW * 0.08 - legSwing, -H * 0.08, halfW * 0.34, H * 0.08);

    // === 身体 (躯干) ===
    const bodyY = -H * 0.85 + breathe;
    ctx.fillStyle = flash ? '#fff' : c.body;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.55, bodyY + H * 0.4);
    ctx.lineTo(-halfW * 0.45, bodyY);
    ctx.lineTo(halfW * 0.45, bodyY);
    ctx.lineTo(halfW * 0.55, bodyY + H * 0.4);
    ctx.closePath();
    ctx.fill();

    // 胸甲细节
    ctx.fillStyle = flash ? '#fff' : this._shade(c.body, 0.85);
    ctx.fillRect(-halfW * 0.35, bodyY + H * 0.1, halfW * 0.7, H * 0.2);
    // 装备带
    ctx.fillStyle = flash ? '#fff' : this._shade(c.accent, 0.6);
    ctx.fillRect(-halfW * 0.5, bodyY + H * 0.28, W * 0.05, H * 0.12);
    ctx.fillRect(halfW * 0.3, bodyY + H * 0.28, W * 0.05, H * 0.12);

    // === 手臂 ===
    ctx.fillStyle = flash ? '#fff' : c.body;
    // 持枪手臂前伸 (攻击姿势)
    const armExt = this.state === 'attack' ? H * 0.15 : 0;
    ctx.fillRect(halfW * 0.4, bodyY + H * 0.05, halfW * 0.25, H * 0.3 + armExt);
    ctx.fillRect(-halfW * 0.65, bodyY + H * 0.05, halfW * 0.25, H * 0.3);

    // === 头部 ===
    const headY = bodyY - H * 0.05;
    ctx.fillStyle = flash ? '#fff' : c.skin;
    ctx.beginPath();
    ctx.arc(0, headY, halfW * 0.32, 0, Math.PI * 2);
    ctx.fill();

    // 头盔
    ctx.fillStyle = flash ? '#fff' : this._shade(c.body, 0.9);
    ctx.beginPath();
    ctx.arc(0, headY - H * 0.02, halfW * 0.35, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-halfW * 0.35, headY - H * 0.02, halfW * 0.7, H * 0.04);

    // 面罩/护目镜
    ctx.fillStyle = flash ? '#fff' : '#1a1a1a';
    ctx.fillRect(-halfW * 0.25, headY + H * 0.01, halfW * 0.5, H * 0.06);
    // 护目镜反光
    if (!flash) {
      ctx.fillStyle = 'rgba(255,80,40,0.6)';
      ctx.fillRect(-halfW * 0.2, headY + H * 0.02, halfW * 0.15, H * 0.03);
      ctx.fillStyle = 'rgba(255,80,40,0.4)';
      ctx.fillRect(halfW * 0.05, headY + H * 0.02, halfW * 0.15, H * 0.03);
    }

    // === 持枪 ===
    if (this.alive) {
      ctx.fillStyle = '#15171b';
      const gunY = bodyY + H * 0.15;
      const gunX = halfW * 0.5;
      ctx.fillRect(gunX, gunY, halfW * 0.35, H * 0.06);
      // 枪管
      ctx.fillStyle = '#0a0b0d';
      ctx.fillRect(gunX + halfW * 0.3, gunY + H * 0.01, halfW * 0.2, H * 0.03);
      // 开枪闪光
      if (this.attackAnim > 0) {
        ctx.fillStyle = `rgba(255,220,120,${this.attackAnim * 4})`;
        ctx.beginPath();
        ctx.arc(gunX + halfW * 0.55, gunY + H * 0.03, halfW * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // === 血条 (上方) ===
    if (this.alive && this.health < this.maxHealth) {
      const barW = W * 0.6;
      const barH = 4;
      const barY = bodyY - H * 0.15;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2);
      ctx.fillStyle = '#3a0a0a';
      ctx.fillRect(-barW / 2, barY, barW, barH);
      const hpRatio = this.health / this.maxHealth;
      ctx.fillStyle = hpRatio > 0.5 ? '#38ff9c' : hpRatio > 0.25 ? '#ffb000' : '#ff2d4a';
      ctx.fillRect(-barW / 2, barY, barW * hpRatio, barH);
    }
  }

  _shade(color, factor) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgb(${Math.floor(r * factor)},${Math.floor(g * factor)},${Math.floor(b * factor)})`;
  }
}

// ============ 物品 ============
export class Item {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // ammo | med | armor
    this.taken = false;
    this.bob = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.bob += dt * 3;
  }

  draw(ctx, screenX, screenY, scale, dist) {
    if (this.taken) return;
    const fog = Math.max(0.2, 1 - dist / 14);
    ctx.save();
    ctx.translate(screenX, screenY + Math.sin(this.bob) * 4);
    ctx.globalAlpha = fog;
    const s = scale * 0.3;

    // 光晕
    const color = this.type === 'med' ? '#38ff9c' : this.type === 'armor' ? '#00e5ff' : '#ffb000';
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.8);
    glow.addColorStop(0, color + '88');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.8, 0, Math.PI * 2);
    ctx.fill();

    if (this.type === 'med') {
      // 医疗包 (白底红十字)
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(-s * 0.6, -s * 0.5, s * 1.2, s);
      ctx.fillStyle = '#ff2d4a';
      ctx.fillRect(-s * 0.12, -s * 0.35, s * 0.24, s * 0.7);
      ctx.fillRect(-s * 0.35, -s * 0.12, s * 0.7, s * 0.24);
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 1;
      ctx.strokeRect(-s * 0.6, -s * 0.5, s * 1.2, s);
    } else if (this.type === 'armor') {
      // 护甲 (盾形)
      ctx.fillStyle = '#1a3a5a';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.6);
      ctx.lineTo(s * 0.5, -s * 0.3);
      ctx.lineTo(s * 0.5, s * 0.2);
      ctx.lineTo(0, s * 0.6);
      ctx.lineTo(-s * 0.5, s * 0.2);
      ctx.lineTo(-s * 0.5, -s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#00e5ff';
      ctx.font = `bold ${s * 0.7}px Orbitron`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('A', 0, 0);
    } else {
      // 弹药盒
      ctx.fillStyle = '#2a2a1a';
      ctx.fillRect(-s * 0.6, -s * 0.4, s * 1.2, s * 0.8);
      ctx.fillStyle = '#ffb000';
      ctx.fillRect(-s * 0.5, -s * 0.3, s * 1.0, s * 0.15);
      // 弹药标识
      ctx.fillStyle = '#ffb000';
      ctx.font = `bold ${s * 0.5}px Orbitron`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AMMO', 0, s * 0.15);
      ctx.strokeStyle = '#5a4a1a';
      ctx.lineWidth = 1;
      ctx.strokeRect(-s * 0.6, -s * 0.4, s * 1.2, s * 0.8);
    }

    ctx.restore();
  }
}
