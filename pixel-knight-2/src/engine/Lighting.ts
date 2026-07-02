// 光照层：加法混合渲染火把光、玩家圣光、技能特效光、爆炸光

import { PAL } from "@/data/config";

export interface Light {
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  flicker?: number;
}

export class Lighting {
  lights: Light[] = [];

  add(l: Light) { this.lights.push(l); }
  clear() { this.lights.length = 0; }

  /** 火把持续光（由渲染器每帧添加） */
  addTorch(x: number, y: number, time: number) {
    const flick = 1 + Math.sin(time * 12 + x * 0.1) * 0.12 + Math.sin(time * 27) * 0.06;
    this.lights.push({ x, y, radius: 110 * flick, color: PAL.torchFire, intensity: 0.55 * flick, flicker: 1 });
    this.lights.push({ x, y, radius: 50 * flick, color: PAL.torchCore, intensity: 0.7 * flick });
  }

  /** 渲染到目标 ctx（加法混合） */
  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const l of this.lights) {
      const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.radius);
      const col = l.color;
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = l.intensity;
      ctx.fillStyle = g;
      ctx.fillRect(l.x - l.radius, l.y - l.radius, l.radius * 2, l.radius * 2);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
