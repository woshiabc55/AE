// game.js — 游戏状态管理 + 战斗逻辑 + 关卡流程
import { Player } from './player.js';
import { WeaponSystem, WEAPONS } from './weapon.js';
import { Raycaster } from './raycaster.js';
import { SpriteRenderer } from './sprites.js';
import { Enemy, Item } from './enemy.js';
import { HUD } from './hud.js';
import { AudioSystem } from './audio.js';
import { cloneLevel, tileAt, TILE, isSolid } from './map.js';

export const STATE = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  LEVEL_CLEAR: 'levelClear',
  GAME_OVER: 'gameOver',
  VICTORY: 'victory',
  HOWTO: 'howto',
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.state = STATE.MENU;

    this.player = new Player(2.5, 2.5, 0);
    this.weapons = new WeaponSystem();
    this.raycaster = new Raycaster(this.ctx);
    this.spriteRenderer = new SpriteRenderer(this.ctx);
    this.hud = new HUD();
    this.audio = new AudioSystem();

    this.levelIdx = 0;
    this.level = null;
    this.enemies = [];
    this.items = [];
    this.kills = 0;
    this.score = 0;
    this.totalKills = 0;
    this.levelStartTime = 0;
    this.levelTime = 0;
    this.bullets = []; // 敌人子弹特效
    this.hitMarkers = []; // 命中标记
    this.input = null; // 由main注入
  }

  loadLevel(idx) {
    this.level = cloneLevel(idx);
    this.levelIdx = idx;
    this.player.reset(this.level.start.x, this.level.start.y, this.level.start.dir);
    // 解锁武器 (按关卡递增)
    if (idx >= 1) this.weapons.unlock(1); // SMG
    if (idx >= 2) this.weapons.unlock(2); // Shotgun

    this.enemies = this.level.enemies.map(e => new Enemy(e.x, e.y, e.type));
    this.items = this.level.items.map(i => new Item(i.x, i.y, i.type));
    this.kills = 0;
    this.levelStartTime = performance.now();
    this.levelTime = 0;
    this.bullets = [];
    this.hitMarkers = [];
  }

  startGame() {
    this.audio.init();
    this.audio.resume();
    this.weapons = new WeaponSystem();
    this.totalKills = 0;
    this.score = 0;
    this.loadLevel(0);
    this.setState(STATE.PLAYING);
    this.hud.show();
  }

  setState(s) {
    this.state = s;
    // 覆盖层显隐
    const ids = ['menu', 'howto', 'pause', 'levelClear', 'gameOver', 'victory', 'loading'];
    ids.forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('hud').classList.toggle('hidden', s !== STATE.PLAYING);
    if (s === STATE.MENU) document.getElementById('menu').classList.remove('hidden');
    else if (s === STATE.HOWTO) document.getElementById('howto').classList.remove('hidden');
    else if (s === STATE.PAUSED) document.getElementById('pause').classList.remove('hidden');
    else if (s === STATE.LEVEL_CLEAR) document.getElementById('levelClear').classList.remove('hidden');
    else if (s === STATE.GAME_OVER) document.getElementById('gameOver').classList.remove('hidden');
    else if (s === STATE.VICTORY) document.getElementById('victory').classList.remove('hidden');
  }

  togglePause() {
    if (this.state === STATE.PLAYING) this.setState(STATE.PAUSED);
    else if (this.state === STATE.PAUSED) this.setState(STATE.PLAYING);
  }

  // ============ 主更新 ============
  update(dt) {
    if (this.state !== STATE.PLAYING) return;
    const now = performance.now();
    this.levelTime = (now - this.levelStartTime) / 1000;

    const input = this.input;

    // 玩家
    this.player.update(dt, input, this.level.grid);
    // 后坐力影响视角
    this.player.pitch += this.weapons.getRecoilPitch();

    // 武器
    this.weapons.update(dt);

    // 切换武器
    if (input.wasPressed('Digit1')) this.weapons.switchTo(0);
    if (input.wasPressed('Digit2')) this.weapons.switchTo(1);
    if (input.wasPressed('Digit3')) this.weapons.switchTo(2);
    if (input.wasPressed('KeyR')) {
      if (this.weapons.reload()) this.audio.reload();
    }

    // 射击: 半自动需点击边沿, 全自动按住即可
    const wantFire = this.weapons.def.auto ? input.mouse.down : input.mouseClicked;
    if (wantFire) {
      if (this.weapons.ammoInMag > 0) {
        if (this.weapons.tryFire(now)) {
          this.audio.shoot(this.weapons.def.id);
          this.hud.pulseCrosshair();
          this.raycaster.shake(this.weapons.def.recoil * 0.3);
          this._handleShot();
        }
      } else {
        // 空仓提示
        if (this.weapons.fireCooldown <= 0) {
          this.audio.empty();
          this.weapons.fireCooldown = 0.3;
        }
      }
    }

    // 敌人
    let aliveCount = 0;
    for (const e of this.enemies) {
      e.update(dt, this.player, this.level.grid, (enemy, player) => {
        this._enemyShoot(enemy, player);
      });
      if (e.alive) aliveCount++;
    }

    // 子弹特效
    for (const b of this.bullets) { b.life -= dt; b.t += dt; }
    this.bullets = this.bullets.filter(b => b.life > 0);
    // 命中标记
    for (const h of this.hitMarkers) h.life -= dt;
    this.hitMarkers = this.hitMarkers.filter(h => h.life > 0);

    // 物品
    for (const it of this.items) {
      it.update(dt);
      if (!it.taken) {
        const d = Math.hypot(it.x - this.player.x, it.y - this.player.y);
        if (d < 0.5) this._pickup(it);
      }
    }

    // 出口检测
    if (aliveCount === 0) {
      const exTile = tileAt(this.level.grid, this.player.x, this.player.y);
      if (exTile === TILE.EXIT) {
        this._completeLevel();
      }
    }

    // 衰减震动
    this.raycaster.decayShake();

    // 死亡
    if (!this.player.alive) {
      this._gameOver();
    }

    // 更新HUD
    this.hud.update(this.player, this.weapons, this.level, this.levelIdx, this.totalKills, this.score, aliveCount);
  }

  // ============ 射击命中判定 (hitscan) ============
  _handleShot() {
    const def = this.weapons.def;
    for (let p = 0; p < def.pellets; p++) {
      const spread = (Math.random() - 0.5) * def.spread * 2;
      const ang = this.player.angle + spread;
      this._castBullet(ang, def.damage);
    }
  }

  _castBullet(angle, damage) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const maxRange = 20;
    const step = 0.05;
    let dist = 0;
    let hitEnemy = null;
    let hitDist = maxRange;

    // 先找墙距离
    let wallDist = maxRange;
    let cx = this.player.x, cy = this.player.y;
    for (let d = 0; d < maxRange; d += step) {
      cx = this.player.x + dx * d;
      cy = this.player.y + dy * d;
      if (isSolid(this.level.grid, cx, cy)) { wallDist = d; break; }
    }

    // 找最近的敌人 (在墙距离内)
    let bestDist = wallDist;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      // 敌人AABB近似为圆
      const er = 0.35;
      const ex = e.x - this.player.x;
      const ey = e.y - this.player.y;
      // 投影到射线方向
      const proj = ex * dx + ey * dy;
      if (proj < 0 || proj > bestDist) continue;
      // 垂直距离
      const perp = Math.abs(ex * dy - ey * dx);
      if (perp < er) {
        bestDist = proj;
        hitEnemy = e;
      }
    }

    if (hitEnemy) {
      const killed = hitEnemy.takeDamage(damage);
      this.audio.hit();
      this.hitMarkers.push({ life: 0.3, t: 0 });
      if (killed) {
        this.kills++;
        this.totalKills++;
        this.score += hitEnemy.def.score;
        this.audio.kill();
      }
    }
  }

  // ============ 敌人射击 ============
  _enemyShoot(enemy, player) {
    const dist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    // 命中概率: 距离越远越低
    const hitChance = Math.max(0.15, 0.7 - dist * 0.05);
    this.bullets.push({
      x: enemy.x, y: enemy.y,
      tx: player.x, ty: player.y,
      life: 0.15, t: 0,
      hit: Math.random() < hitChance,
    });
    if (Math.random() < hitChance) {
      const dmg = player.damage(enemy.def.damage);
      if (dmg > 0) {
        this.audio.hurt();
        this.hud.showDamage();
        this.raycaster.shake(6);
      }
    }
  }

  // ============ 拾取物品 ============
  _pickup(item) {
    item.taken = true;
    this.audio.pickup();
    if (item.type === 'med') {
      this.player.heal(35);
      this.hud.showPickup('+35 生命');
    } else if (item.type === 'armor') {
      this.player.addArmor(50);
      this.hud.showPickup('+50 护甲');
    } else if (item.type === 'ammo') {
      // 给所有已解锁武器补弹
      let total = 0;
      for (let i = 0; i < WEAPONS.length; i++) {
        if (this.weapons.unlocked[i]) {
          const add = Math.floor(WEAPONS[i].ammoMax * 1.5);
          this.weapons.addReserve(i, add);
          total += add;
        }
      }
      this.hud.showPickup('+' + total + ' 弹药');
    }
  }

  // ============ 关卡完成 ============
  _completeLevel() {
    this.audio.levelClear();
    // 评分
    const time = this.levelTime;
    let rank = 'S';
    if (time > 60) rank = 'A';
    if (time > 120) rank = 'B';
    if (time > 180) rank = 'C';
    // 时间奖励
    const timeBonus = Math.max(0, Math.floor((180 - time) * 10));
    this.score += timeBonus;

    document.getElementById('lcKills').textContent = this.kills;
    document.getElementById('lcTime').textContent = Math.floor(time) + 's';
    document.getElementById('lcRank').textContent = rank;

    if (this.levelIdx >= 2) {
      // 最后一关 — 胜利
      document.getElementById('vicKills').textContent = this.totalKills;
      document.getElementById('vicScore').textContent = this.score;
      this.setState(STATE.VICTORY);
    } else {
      this.setState(STATE.LEVEL_CLEAR);
    }
  }

  nextLevel() {
    this.loadLevel(this.levelIdx + 1);
    this.setState(STATE.PLAYING);
  }

  _gameOver() {
    this.setState(STATE.GAME_OVER);
  }

  retry() {
    this.loadLevel(this.levelIdx);
    this.setState(STATE.PLAYING);
  }

  // ============ 渲染 ============
  render() {
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;

    if (this.state === STATE.MENU || this.state === STATE.HOWTO) {
      // 菜单背景: 简单渲染
      ctx.fillStyle = '#05070a';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    if (!this.level) return;

    // 1. 墙壁/地板
    this.raycaster.render(this.player, this.level.grid);

    // 2. 精灵 (敌人 + 物品)
    const sprites = [...this.enemies.filter(e => e.alive || e.deathTimer < 2), ...this.items];
    this.spriteRenderer.render(sprites, this.player, this.raycaster.zBuffer, W, H, this.player.pitch);

    // 3. 敌人子弹特效
    this._renderBullets();

    // 4. 命中标记 (屏幕中心X)
    this._renderHitMarkers();

    // 5. 武器 (最上层)
    this.weapons.draw(ctx, W, H, this.player.moveSway);

    // 6. 死亡时屏幕渐暗
    if (!this.player.alive) {
      ctx.fillStyle = 'rgba(120,0,0,0.4)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  _renderBullets() {
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;
    const halfH = H / 2 + this.player.pitch;
    const dirX = Math.cos(this.player.angle);
    const dirY = Math.sin(this.player.angle);
    const planeX = -Math.sin(this.player.angle) * this.player.fovScale;
    const planeY = Math.cos(this.player.angle) * this.player.fovScale;

    for (const b of this.bullets) {
      const dx = b.x - this.player.x;
      const dy = b.y - this.player.y;
      const invDet = 1.0 / (planeX * dirY - dirX * planeY);
      const transformX = invDet * (dirY * dx - dirX * dy);
      const transformY = invDet * (-planeY * dx + planeX * dy);
      if (transformY <= 0.1) continue;
      const screenX = (W / 2) * (1 + transformX / transformY);
      const alpha = b.life / 0.15;
      // 弹道线 (从敌人到玩家的闪光)
      ctx.strokeStyle = `rgba(255,200,80,${alpha * 0.6})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(screenX, halfH - 20);
      ctx.lineTo(screenX, halfH + 20);
      ctx.stroke();
    }
  }

  _renderHitMarkers() {
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;
    for (const h of this.hitMarkers) {
      const alpha = h.life / 0.3;
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = 2;
      const cx = W / 2, cy = H / 2;
      const s = 8;
      // X形命中标记
      ctx.beginPath();
      ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx - s/2, cy - s/2);
      ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx + s/2, cy - s/2);
      ctx.moveTo(cx - s, cy + s); ctx.lineTo(cx - s/2, cy + s/2);
      ctx.moveTo(cx + s, cy + s); ctx.lineTo(cx + s/2, cy + s/2);
      ctx.stroke();
    }
  }

  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.raycaster.resize(w, h);
  }
}
