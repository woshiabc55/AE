// 像素骑士 II：弹幕像素绘制
// drawProjectiles(ctx, list, particles?) 按 ProjectileKind 分发：
// holyBolt 圣光弹（径向光晕+拖尾）、lightning 落雷（锯齿电光+预警虚线+落地圆光）、
// poisonBall 毒球（绿光晕+滴落）、iceSpike 冰锥（菱形结晶+霜尾）、shadowBolt 暗影弹（紫光尾）、
// fireball 火球（橙红+焰尾）、holyWave 圣光波（扩散环）。
// 类型严格对齐 src/data/types.ts 的 ProjectileC / ProjectileKind。配色取自 PAL。

import type { ProjectileC } from "../data/types";
import { PAL } from "../data/config";

type Ctx = CanvasRenderingContext2D;

// 暗影紫（对齐 bosses.ts 影系 themeColor）
const SHADOW = "#7b5ea7";

export interface ProjectileRender extends ProjectileC {
  x: number;
  y: number;
  t?: number; // 可选：用于闪烁/光芒动画，由调用方注入
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

/** 绘制全部弹幕，并向 particles 注入拖尾粒子 */
export function drawProjectiles(
  ctx: Ctx,
  list: ProjectileRender[],
  particles?: Particle[],
): void {
  for (const pr of list) {
    switch (pr.kind) {
      case "holyBolt":
        drawHolyBolt(ctx, pr, particles);
        break;
      case "lightning":
        drawLightning(ctx, pr, particles);
        break;
      case "poisonBall":
        drawPoisonBall(ctx, pr, particles);
        break;
      case "iceSpike":
        drawIceSpike(ctx, pr, particles);
        break;
      case "shadowBolt":
        drawShadowBolt(ctx, pr, particles);
        break;
      case "fireball":
        drawFireball(ctx, pr, particles);
        break;
      case "holyWave":
        drawHolyWave(ctx, pr, particles);
        break;
    }
  }
}

function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number): void {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function pushParticle(
  particles: Particle[] | undefined,
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
  size: number,
  color: string,
): void {
  if (!particles) return;
  if (particles.length > 400) return;
  particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
}

// ===== 圣光弹 =====
function drawHolyBolt(ctx: Ctx, pr: ProjectileRender, parts: Particle[] | undefined): void {
  const { x, y } = pr;
  const r = pr.radius;
  glow(ctx, x, y, r * 2.2, PAL.gold, 0.25);
  glow(ctx, x, y, r * 1.4, PAL.white, 0.4);
  // 核心
  ctx.fillStyle = PAL.white;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  // 径向光芒
  const a = pr.t ?? 0;
  const ang = (a * 6) % (Math.PI * 2);
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.7;
  for (let i = 0; i < 4; i++) {
    const aa = ang + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(aa) * r * 0.8, y + Math.sin(aa) * r * 0.8);
    ctx.lineTo(x + Math.cos(aa) * r * 1.8, y + Math.sin(aa) * r * 1.8);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // 拖尾
  const dir = Math.atan2(pr.vy, pr.vx);
  pushParticle(parts, x - Math.cos(dir) * r, y - Math.sin(dir) * r, -Math.cos(dir) * 30, -Math.sin(dir) * 30, 0.3, 3, PAL.gold);
}

// ===== 落雷 =====
function drawLightning(ctx: Ctx, pr: ProjectileRender, parts: Particle[] | undefined): void {
  const tx = pr.targetX ?? pr.x;
  const ty = pr.targetY ?? pr.y;
  if (!pr.landed) {
    // 预警：虚线下落标记
    ctx.strokeStyle = PAL.visorGlow;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    // 落点圆光（蓄能）
    const pulse = 0.5 + 0.5 * Math.sin(((pr.t ?? 0) * 12));
    glow(ctx, tx, ty, 14 + pulse * 6, PAL.visorGlow, 0.3 + pulse * 0.2);
    ctx.strokeStyle = PAL.white;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(tx, ty, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    return;
  }
  // 已落雷：锯齿电光
  const lt = pr.landTimer ?? 0;
  const fade = Math.max(0, 1 - lt / 0.35);
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 3;
  ctx.globalAlpha = fade;
  ctx.beginPath();
  let cx = tx;
  let cy = 0;
  ctx.moveTo(cx, cy);
  const segs = 10;
  for (let i = 1; i <= segs; i++) {
    const ny = (ty / segs) * i;
    const nx = tx + (i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 4);
    ctx.lineTo(nx, ny);
    cx = nx;
    cy = ny;
  }
  ctx.lineTo(tx, ty);
  ctx.stroke();
  // 蓝色外芯
  ctx.strokeStyle = PAL.visorGlow;
  ctx.lineWidth = 6;
  ctx.globalAlpha = fade * 0.4;
  ctx.stroke();
  ctx.globalAlpha = 1;
  // 落地圆光（扩散）
  const rr = 14 + lt * 90;
  glow(ctx, tx, ty, rr, PAL.visorGlow, 0.25 * fade);
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.8 * fade;
  ctx.beginPath();
  ctx.arc(tx, ty, rr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // 火花粒子
  if (fade > 0.4 && parts) {
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      pushParticle(parts, tx, ty, Math.cos(a) * 120, Math.sin(a) * 120 - 40, 0.3, 2, PAL.visorGlow);
    }
  }
}

// ===== 毒球 =====
function drawPoisonBall(ctx: Ctx, pr: ProjectileRender, parts: Particle[] | undefined): void {
  const { x, y } = pr;
  const r = pr.radius;
  glow(ctx, x, y, r * 2, PAL.ghoulGlow, 0.3);
  ctx.fillStyle = PAL.armorDark;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.ghoulGlow;
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  // 滴落
  if (parts && Math.random() < 0.5) {
    pushParticle(parts, x, y + r, 0, 40, 0.5, 2, PAL.ghoulGlow);
  }
}

// ===== 冰锥 =====
function drawIceSpike(ctx: Ctx, pr: ProjectileRender, parts: Particle[] | undefined): void {
  const { x, y } = pr;
  const r = pr.radius;
  const ang = Math.atan2(pr.vy, pr.vx);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  glow(ctx, 0, 0, r * 1.8, PAL.visorGlow, 0.3);
  // 菱形结晶
  ctx.fillStyle = PAL.moonGlow;
  ctx.beginPath();
  ctx.moveTo(r * 1.4, 0);
  ctx.lineTo(0, r * 0.7);
  ctx.lineTo(-r * 0.8, 0);
  ctx.lineTo(0, -r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.white;
  ctx.beginPath();
  ctx.moveTo(r * 1.1, 0);
  ctx.lineTo(0, r * 0.35);
  ctx.lineTo(-r * 0.4, 0);
  ctx.lineTo(0, -r * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (parts && Math.random() < 0.4) {
    pushParticle(parts, x, y, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 0.4, 2, PAL.moonGlow);
  }
}

// ===== 暗影弹 =====
function drawShadowBolt(ctx: Ctx, pr: ProjectileRender, parts: Particle[] | undefined): void {
  const { x, y } = pr;
  const r = pr.radius;
  const ang = Math.atan2(pr.vy, pr.vx);
  glow(ctx, x, y, r * 2.2, SHADOW, 0.4);
  ctx.fillStyle = PAL.outline;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // 椭圆弹体 + 尾翼
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.2, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SHADOW;
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, 0, r * 0.7, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (parts && Math.random() < 0.6) {
    pushParticle(parts, x, y, -Math.cos(ang) * 20, -Math.sin(ang) * 20, 0.4, 3, SHADOW);
  }
}

// ===== 火球 =====
function drawFireball(ctx: Ctx, pr: ProjectileRender, parts: Particle[] | undefined): void {
  const { x, y } = pr;
  const r = pr.radius;
  const fl = 0.8 + 0.2 * Math.sin((pr.t ?? 0) * 20);
  glow(ctx, x, y, r * 2.4, PAL.torchFire, 0.35);
  glow(ctx, x, y, r * 1.5, PAL.torchCore, 0.5 * fl);
  ctx.fillStyle = PAL.blood;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.torchFire;
  ctx.beginPath();
  ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.torchCore;
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  // 焰尾
  const dir = Math.atan2(pr.vy, pr.vx);
  if (parts) {
    pushParticle(parts, x - Math.cos(dir) * r, y - Math.sin(dir) * r, -Math.cos(dir) * 30 + (Math.random() - 0.5) * 20, -Math.sin(dir) * 30 + (Math.random() - 0.5) * 20, 0.35, 3, PAL.torchFire);
  }
}

// ===== 圣光波（扩散环）=====
function drawHolyWave(ctx: Ctx, pr: ProjectileRender, _parts: Particle[] | undefined): void {
  const { x, y } = pr;
  // 用 life/maxLife 推进半径
  const prog = 1 - pr.life / pr.maxLife;
  const rr = pr.radius * (0.4 + prog * 1.6);
  const fade = Math.max(0, pr.life / pr.maxLife);
  glow(ctx, x, y, rr, PAL.gold, 0.2 * fade);
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.8 * fade;
  ctx.beginPath();
  ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 2;
  ctx.globalAlpha = fade;
  ctx.beginPath();
  ctx.arc(x, y, rr * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}
