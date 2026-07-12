// weapon.js — 武器系统 + 真实感枪支绘制
// 三把独特武器, Canvas矢量绘制, 金属质感, 正式持枪点位, 后坐力/装弹/枪口焰动画

// 武器数据定义
export const WEAPONS = [
  {
    id: 'pistol',
    name: 'M9 PISTOL',
    ammoMax: 12,
    reserveMax: 60,
    damage: 34,
    fireRate: 0.18,     // 最小射击间隔(秒)
    reloadTime: 1.1,
    spread: 0.012,      // 散射弧度
    pellets: 1,
    auto: false,
    recoil: 14,         // 后坐力强度
    kickPitch: 6,       // 视角上抬
    sound: 'pistol',
  },
  {
    id: 'smg',
    name: 'MP7 SMG',
    ammoMax: 30,
    reserveMax: 150,
    damage: 18,
    fireRate: 0.07,
    reloadTime: 1.6,
    spread: 0.05,
    pellets: 1,
    auto: true,
    recoil: 8,
    kickPitch: 3.5,
    sound: 'smg',
  },
  {
    id: 'shotgun',
    name: 'M870 SHOTGUN',
    ammoMax: 6,
    reserveMax: 30,
    damage: 14,         // 每颗弹丸
    fireRate: 0.85,
    reloadTime: 2.2,
    spread: 0.13,
    pellets: 8,
    auto: false,
    recoil: 26,
    kickPitch: 11,
    sound: 'shotgun',
  },
];

export class WeaponSystem {
  constructor() {
    this.current = 0;
    this.ammo = WEAPONS.map(w => w.ammoMax);
    this.reserve = WEAPONS.map(w => w.reserveMax);
    this.unlocked = [true, false, false];

    // 动画状态
    this.state = 'idle';     // idle | firing | reloading | switching
    this.stateTimer = 0;
    this.fireCooldown = 0;
    this.recoilOffset = 0;   // 枪向后/上偏移
    this.muzzleFlash = 0;    // 枪口焰计时
    this.slideOffset = 0;    // 套筒后拉量(手枪)
    this.pumpOffset = 0;     // 泵动量(霰弹枪)
    this.switchProgress = 1; // 切换进度 0->1
    this.lastFireTime = 0;
    this.smoothRecoil = 0;
  }

  get def() { return WEAPONS[this.current]; }
  get ammoInMag() { return this.ammo[this.current]; }
  get ammoReserve() { return this.reserve[this.current]; }

  switchTo(idx) {
    if (idx === this.current || !this.unlocked[idx]) return;
    if (this.state === 'reloading') return;
    this.current = idx;
    this.state = 'switching';
    this.stateTimer = 0.35;
    this.switchProgress = 0;
  }

  // 尝试射击, 返回 true 则发射
  tryFire(now) {
    if (this.state === 'reloading' || this.state === 'switching') return false;
    if (this.fireCooldown > 0) return false;
    if (this.ammo[this.current] <= 0) return false;
    this.ammo[this.current]--;
    this.fireCooldown = this.def.fireRate;
    this.state = 'firing';
    this.stateTimer = this.def.fireRate * 0.8;
    this.muzzleFlash = 0.06;
    this.recoilOffset = this.def.recoil;
    this.slideOffset = 1;  // 手枪套筒
    this.pumpOffset = 1;   // 霰弹枪泵
    this.lastFireTime = now;
    return true;
  }

  // 装弹
  reload() {
    if (this.state === 'reloading' || this.state === 'switching') return;
    if (this.ammo[this.current] >= this.def.ammoMax) return;
    if (this.reserve[this.current] <= 0) return;
    this.state = 'reloading';
    this.stateTimer = this.def.reloadTime;
  }

  unlock(idx) { this.unlocked[idx] = true; }

  addReserve(idx, amount) {
    this.reserve[idx] = Math.min(WEAPONS[idx].reserveMax, this.reserve[idx] + amount);
  }

  update(dt) {
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        if (this.state === 'reloading') {
          // 完成装弹
          const need = this.def.ammoMax - this.ammo[this.current];
          const take = Math.min(need, this.reserve[this.current]);
          this.ammo[this.current] += take;
          this.reserve[this.current] -= take;
        }
        this.state = 'idle';
      }
    }
    if (this.switchProgress < 1) {
      this.switchProgress = Math.min(1, this.switchProgress + dt / 0.35);
    }

    // 后坐力衰减
    this.recoilOffset *= Math.pow(0.001, dt); // 快速回弹
    this.smoothRecoil += (this.recoilOffset - this.smoothRecoil) * Math.min(1, dt * 30);
    if (this.muzzleFlash > 0) this.muzzleFlash -= dt;
    this.slideOffset *= Math.pow(0.0001, dt);
    this.pumpOffset *= Math.pow(0.0005, dt);
  }

  // 装弹进度 0..1
  reloadProgress() {
    if (this.state !== 'reloading') return 0;
    return 1 - (this.stateTimer / this.def.reloadTime);
  }

  // ============ 绘制 ============
  draw(ctx, W, H, sway) {
    ctx.save();

    // 基础位置: 屏幕底部偏下, 正式持枪点位 (居中, 略偏右营造透视)
    const baseX = W / 2;
    const baseY = H - 20;
    // 切换动画: 下沉再升起
    const switchY = this.state === 'switching'
      ? (1 - this.switchProgress) * 220
      : (this.switchProgress < 1 ? (1 - this.switchProgress) * 120 : 0);
    // 装弹动画: 枪下沉+旋转
    let reloadY = 0, reloadRot = 0;
    if (this.state === 'reloading') {
      const p = this.reloadProgress();
      // 下沉阶段 0-0.3, 停留 0.3-0.7, 升起 0.7-1
      if (p < 0.35) {
        reloadY = (p / 0.35) * 130;
        reloadRot = (p / 0.35) * 0.35;
      } else if (p < 0.7) {
        reloadY = 130; reloadRot = 0.35;
      } else {
        reloadY = 130 * (1 - (p - 0.7) / 0.3);
        reloadRot = 0.35 * (1 - (p - 0.7) / 0.3);
      }
    }

    // 后坐力: 枪向后上偏移
    const recoilY = -this.smoothRecoil * 0.6;
    const recoilX = this.smoothRecoil * 0.15;

    ctx.translate(
      baseX + sway.x + recoilX,
      baseY + sway.y + switchY + reloadY + recoilY
    );
    if (reloadRot) ctx.rotate(reloadRot);

    const scale = Math.min(W, H) / 720;
    ctx.scale(scale, scale);

    // 按武器类型绘制
    switch (this.def.id) {
      case 'pistol':  this._drawPistol(ctx); break;
      case 'smg':     this._drawSMG(ctx); break;
      case 'shotgun': this._drawShotgun(ctx); break;
    }

    // 枪口焰
    if (this.muzzleFlash > 0) this._drawMuzzleFlash(ctx);

    ctx.restore();
  }

  // ---------- 手枪绘制 ----------
  _drawPistol(ctx) {
    // 正式持枪点位: 双手持枪, 枪口朝上对准准星
    // 枪身以 (0,0) 为握把顶部参考点

    const slide = this.slideOffset * 14; // 套筒后拉位移

    // === 右手 (主手, 握把) ===
    this._drawHand(ctx, -22, 40, -0.15, 'right');

    // === 左手 (副手, 扶住套筒座前方) ===
    this._drawHand(ctx, 26, -30, 0.1, 'left');

    // === 枪身 ===
    ctx.save();
    ctx.translate(-slide, 0);

    // 枪管/套筒 (主体, 金属渐变)
    const bodyGrad = ctx.createLinearGradient(-18, -60, 18, -60);
    bodyGrad.addColorStop(0, '#1a1d22');
    bodyGrad.addColorStop(0.3, '#3a3f47');
    bodyGrad.addColorStop(0.5, '#5a6068');
    bodyGrad.addColorStop(0.7, '#3a3f47');
    bodyGrad.addColorStop(1, '#15171b');
    ctx.fillStyle = bodyGrad;

    // 套筒轮廓 (长方形+斜角)
    ctx.beginPath();
    ctx.moveTo(-16, -10);
    ctx.lineTo(-18, -75);
    ctx.lineTo(8, -78);
    ctx.lineTo(16, -72);
    ctx.lineTo(16, -10);
    ctx.closePath();
    ctx.fill();

    // 套筒防滑纹
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(-14, -68 + i * 5, 26, 1.5);
    }

    // 枪管口 (前端圆孔)
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.ellipse(14, -74, 3, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // 枪管内壁高光
    ctx.strokeStyle = 'rgba(120,130,140,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(14, -74, 3, 4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 准星 (前部)
    ctx.fillStyle = '#2a2d33';
    ctx.fillRect(13, -82, 3, 6);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(14, -81, 1, 3);

    // 套筒座框架 (套筒下方)
    const frameGrad = ctx.createLinearGradient(0, -10, 0, 10);
    frameGrad.addColorStop(0, '#2a2d33');
    frameGrad.addColorStop(1, '#15171b');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(-14, -12, 28, 18);

    // 扳机护圈
    ctx.strokeStyle = '#1a1d22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 8, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // 扳机
    ctx.fillStyle = '#2a2d33';
    ctx.fillRect(-2, 4, 4, 7);

    ctx.restore();

    // === 握把 (不随套筒移动) ===
    const gripGrad = ctx.createLinearGradient(-12, 0, 12, 0);
    gripGrad.addColorStop(0, '#0e0f12');
    gripGrad.addColorStop(0.4, '#2a2d33');
    gripGrad.addColorStop(0.6, '#3a3f47');
    gripGrad.addColorStop(1, '#0e0f12');
    ctx.fillStyle = gripGrad;

    ctx.save();
    ctx.translate(0, 8);
    ctx.rotate(-0.12); // 握把后倾 (正式持枪角度)
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.lineTo(10, 52);
    ctx.lineTo(-10, 52);
    ctx.closePath();
    ctx.fill();

    // 握把防滑纹理
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-9, 4 + i * 7, 18, 2);
    }
    // 弹匣释放钮
    ctx.fillStyle = '#4a5058';
    ctx.fillRect(-13, 6, 3, 4);
    ctx.restore();

    // 弹匣底端外露
    ctx.fillStyle = '#1a1d22';
    ctx.fillRect(-6, 56, 12, 4);
  }

  // ---------- 冲锋枪绘制 ----------
  _drawSMG(ctx) {
    this._drawHand(ctx, -10, 50, -0.1, 'right');
    this._drawHand(ctx, 30, 10, 0.05, 'left');

    // 枪身主体 (更长)
    const bodyGrad = ctx.createLinearGradient(-22, -50, 22, -50);
    bodyGrad.addColorStop(0, '#15171b');
    bodyGrad.addColorStop(0.35, '#3a3f47');
    bodyGrad.addColorStop(0.55, '#4a5058');
    bodyGrad.addColorStop(0.75, '#2a2d33');
    bodyGrad.addColorStop(1, '#0e0f12');
    ctx.fillStyle = bodyGrad;

    // 机匣
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(-18, -55);
    ctx.lineTo(24, -58);
    ctx.lineTo(30, -50);
    ctx.lineTo(30, -8);
    ctx.closePath();
    ctx.fill();

    // 机匣顶部导轨
    ctx.fillStyle = '#0e0f12';
    ctx.fillRect(-16, -60, 44, 5);
    ctx.fillStyle = 'rgba(80,90,100,0.3)';
    for (let i = 0; i < 6; i++) ctx.fillRect(-14 + i * 7, -59, 4, 2);

    // 枪管
    ctx.fillStyle = '#1a1d22';
    ctx.fillRect(28, -52, 22, 7);
    // 枪管口
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.ellipse(49, -48, 3, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,110,120,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(49, -48, 3, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 准星
    ctx.fillStyle = '#2a2d33';
    ctx.fillRect(46, -58, 3, 5);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(47, -57, 1, 2.5);

    // 弹匣 (弯曲, 前置)
    const magGrad = ctx.createLinearGradient(0, -8, 0, 40);
    magGrad.addColorStop(0, '#2a2d33');
    magGrad.addColorStop(1, '#0e0f12');
    ctx.fillStyle = magGrad;
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.lineTo(16, -6);
    ctx.lineTo(14, 38);
    ctx.lineTo(2, 38);
    ctx.closePath();
    ctx.fill();
    // 弹匣纹
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (let i = 0; i < 4; i++) ctx.fillRect(5, 2 + i * 8, 10, 1.5);

    // 握把 (后置)
    ctx.save();
    ctx.translate(-8, 8);
    ctx.rotate(-0.15);
    const gripGrad = ctx.createLinearGradient(-8, 0, 8, 0);
    gripGrad.addColorStop(0, '#0e0f12');
    gripGrad.addColorStop(0.5, '#2a2d33');
    gripGrad.addColorStop(1, '#0e0f12');
    ctx.fillStyle = gripGrad;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.lineTo(7, 42);
    ctx.lineTo(-7, 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-6, 4 + i * 7, 13, 2);
    ctx.restore();

    // 折叠枪托
    ctx.fillStyle = '#1a1d22';
    ctx.fillRect(-22, -50, 6, 8);
    ctx.fillRect(-26, -48, 5, 4);

    // 扳机护圈
    ctx.strokeStyle = '#15171b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2, 6, 7, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }

  // ---------- 霰弹枪绘制 ----------
  _drawShotgun(ctx) {
    const pump = this.pumpOffset * 12; // 泵动后拉位移

    this._drawHand(ctx, -8, 52, -0.1, 'right'); // 主手握把
    this._drawHand(ctx, 20, 10 + pump, 0, 'left'); // 副手泵筒

    // 双管枪管
    const barrelGrad = ctx.createLinearGradient(-12, -70, 18, -70);
    barrelGrad.addColorStop(0, '#0e0f12');
    barrelGrad.addColorStop(0.3, '#3a3f47');
    barrelGrad.addColorStop(0.5, '#5a6068');
    barrelGrad.addColorStop(0.7, '#3a3f47');
    barrelGrad.addColorStop(1, '#0e0f12');
    ctx.fillStyle = barrelGrad;

    // 主枪管
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-12, -72);
    ctx.lineTo(22, -76);
    ctx.lineTo(26, -70);
    ctx.lineTo(26, -12);
    ctx.closePath();
    ctx.fill();

    // 枪管口 (大口径)
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.ellipse(24, -73, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,110,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(24, -73, 5, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 准星 (珠状)
    ctx.fillStyle = '#2a2d33';
    ctx.beginPath();
    ctx.arc(22, -82, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb000';
    ctx.beginPath();
    ctx.arc(22, -82, 1, 0, Math.PI * 2);
    ctx.fill();

    // 泵筒 (前握把下方圆筒, 随副手移动)
    ctx.save();
    ctx.translate(0, pump);
    const pumpGrad = ctx.createLinearGradient(0, -8, 0, 14);
    pumpGrad.addColorStop(0, '#2a2d33');
    pumpGrad.addColorStop(0.5, '#4a3a2a');
    pumpGrad.addColorStop(1, '#1a1410');
    ctx.fillStyle = pumpGrad;
    ctx.beginPath();
    ctx.roundRect(8, -8, 22, 18, 4);
    ctx.fill();
    // 泵筒防滑纹
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (let i = 0; i < 5; i++) ctx.fillRect(10 + i * 4, -6, 2, 14);
    ctx.restore();

    // 机匣
    const recvGrad = ctx.createLinearGradient(0, -12, 0, 8);
    recvGrad.addColorStop(0, '#3a3f47');
    recvGrad.addColorStop(1, '#15171b');
    ctx.fillStyle = recvGrad;
    ctx.fillRect(-10, -12, 24, 16);

    // 握把
    ctx.save();
    ctx.translate(-6, 6);
    ctx.rotate(-0.18);
    const gripGrad = ctx.createLinearGradient(-9, 0, 9, 0);
    gripGrad.addColorStop(0, '#0e0f12');
    gripGrad.addColorStop(0.5, '#3a3328');
    gripGrad.addColorStop(1, '#0e0f12');
    ctx.fillStyle = gripGrad;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, 0);
    ctx.lineTo(8, 46);
    ctx.lineTo(-8, 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 0; i < 6; i++) ctx.fillRect(-7, 4 + i * 7, 15, 2);
    ctx.restore();

    // 扳机护圈
    ctx.strokeStyle = '#15171b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2, 6, 8, 0.3, Math.PI - 0.3);
    ctx.stroke();
    ctx.fillStyle = '#2a2d33';
    ctx.fillRect(-4, 3, 4, 8);
  }

  // ---------- 手部绘制 (战术手套) ----------
  _drawHand(ctx, x, y, rot, side) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // 手背 (战术手套, 暗色)
    const handGrad = ctx.createLinearGradient(-14, -10, 14, 20);
    handGrad.addColorStop(0, '#1a2028');
    handGrad.addColorStop(0.5, '#2c3640');
    handGrad.addColorStop(1, '#14181e');
    ctx.fillStyle = handGrad;

    // 手掌主体
    ctx.beginPath();
    ctx.roundRect(-12, -8, 24, 26, 6);
    ctx.fill();

    // 手指 (握持弯曲)
    ctx.fillStyle = '#1a2028';
    ctx.beginPath();
    ctx.roundRect(-11, 14, 8, 10, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-2, 15, 8, 9, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(6, 14, 6, 8, 3);
    ctx.fill();

    // 手指关节高光
    ctx.fillStyle = 'rgba(80,100,120,0.2)';
    ctx.fillRect(-10, -6, 22, 3);

    // 护手 / 袖口
    const cuffGrad = ctx.createLinearGradient(-14, -14, 14, -14);
    cuffGrad.addColorStop(0, '#0a0c10');
    cuffGrad.addColorStop(0.5, '#1e2630');
    cuffGrad.addColorStop(1, '#0a0c10');
    ctx.fillStyle = cuffGrad;
    ctx.beginPath();
    ctx.roundRect(-14, -16, 28, 12, 4);
    ctx.fill();

    // 袖口魔术贴细节
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-12, -14, 24, 2);
    if (side === 'right') {
      ctx.fillStyle = '#ffb000';
      ctx.fillRect(8, -13, 4, 1.5);
    }

    ctx.restore();
  }

  // ---------- 枪口焰 ----------
  _drawMuzzleFlash(ctx) {
    const intensity = this.muzzleFlash / 0.06;
    // 不同枪口焰大小
    let size = 30;
    if (this.def.id === 'smg') size = 22;
    if (this.def.id === 'shotgun') size = 50;

    // 确定枪口位置
    let mx = 14, my = -74;
    if (this.def.id === 'smg') { mx = 49; my = -48; }
    if (this.def.id === 'shotgun') { mx = 24; my = -73; }

    ctx.save();
    ctx.translate(mx, my);

    // 外层光晕
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.5);
    glow.addColorStop(0, `rgba(255,240,180,${0.9 * intensity})`);
    glow.addColorStop(0.3, `rgba(255,180,60,${0.6 * intensity})`);
    glow.addColorStop(0.7, `rgba(255,80,20,${0.25 * intensity})`);
    glow.addColorStop(1, 'rgba(255,40,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // 火星十字
    ctx.fillStyle = `rgba(255,255,220,${intensity})`;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.18, 0);
    ctx.lineTo(0, size * 0.4);
    ctx.lineTo(-size * 0.18, 0);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(0, size * 0.18);
    ctx.lineTo(size * 0.4, 0);
    ctx.lineTo(0, -size * 0.18);
    ctx.closePath();
    ctx.fill();

    // 核心白光
    ctx.fillStyle = `rgba(255,255,255,${intensity})`;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // 烟雾
    ctx.fillStyle = `rgba(120,120,130,${0.15 * intensity})`;
    ctx.beginPath();
    ctx.arc(0, -size * 0.5, size * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 提供给外部的视角后坐力 (上抬)
  getRecoilPitch() {
    return this.smoothRecoil * (this.def.kickPitch / this.def.recoil);
  }
}
