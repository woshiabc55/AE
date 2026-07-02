// 粒子系统：血、火花、尘、余烬 + 伤害飘字

import { PAL } from "@/data/config";
import type { Particle } from "@/data/types";

const MAX = 320;
const MAX_TEXTS = 24;

export interface FloatText {
  x: number;
  y: number;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  size: number;
}

export class Particles {
  list: Particle[] = [];
  texts: FloatText[] = [];

  private add(p: Particle) {
    if (this.list.length >= MAX) this.list.shift();
    this.list.push(p);
  }

  blood(x: number, y: number, dir: number, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * 1.2 + dir;
      const sp = 120 + Math.random() * 260;
      this.add({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
        life: 0.5 + Math.random() * 0.4, maxLife: 0.9,
        size: 2 + Math.random() * 2,
        color: Math.random() < 0.7 ? PAL.blood : "#7a0e1a",
        gravity: 1600, kind: "blood",
      });
    }
  }

  spark(x: number, y: number, count = 6, color: string = PAL.spark) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 220;
      this.add({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.25 + Math.random() * 0.25, maxLife: 0.5,
        size: 1 + Math.random() * 2,
        color: Math.random() < 0.5 ? color : PAL.torchFire,
        gravity: 400, kind: "spark",
      });
    }
  }

  dust(x: number, y: number, count = 6) {
    for (let i = 0; i < count; i++) {
      this.add({
        x: x + (Math.random() - 0.5) * 20, y,
        vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 80,
        life: 0.4 + Math.random() * 0.4, maxLife: 0.8,
        size: 2 + Math.random() * 3, color: PAL.dust,
        gravity: 200, kind: "dust",
      });
    }
  }

  ember(x: number, y: number, color: string = PAL.torchFire) {
    this.add({
      x: x + (Math.random() - 0.5) * 6, y,
      vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 50,
      life: 0.8 + Math.random() * 0.6, maxLife: 1.4,
      size: 1 + Math.random() * 1.5,
      color: Math.random() < 0.5 ? color : PAL.torchCore,
      gravity: -80, kind: "ember",
    });
  }

  ring(x: number, y: number, color: string, count = 12, speed = 200) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      this.add({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        life: 0.4, maxLife: 0.4, size: 2, color,
        gravity: 0, kind: "spark",
      });
    }
  }

  /** 伤害飘字 */
  floatText(x: number, y: number, text: string, color: string, crit = false) {
    if (this.texts.length >= MAX_TEXTS) this.texts.shift();
    this.texts.push({
      x, y, vy: -60, vx: (Math.random() - 0.5) * 30,
      life: 0.9, maxLife: 0.9, text, color,
      size: crit ? 18 : 13,
    });
  }

  update(dt: number) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.life -= dt;
      if (p.life <= 0) { this.list.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.98;
    }
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) { this.texts.splice(i, 1); continue; }
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vy += 30 * dt;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.list) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
    }
    ctx.globalAlpha = 1;
    // 飘字
    ctx.textAlign = "center";
    for (const t of this.texts) {
      const a = Math.max(0, Math.min(1, t.life / t.maxLife));
      ctx.globalAlpha = a;
      ctx.font = `bold ${t.size}px "JetBrains Mono", monospace`;
      ctx.fillStyle = "#05070f";
      ctx.fillText(t.text, Math.round(t.x) + 1, Math.round(t.y) + 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "start";
  }

  clear() { this.list.length = 0; this.texts.length = 0; }
}
