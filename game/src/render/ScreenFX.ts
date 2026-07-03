// 屏幕特效状态 —— 震动/受击红边/命中标记
import type { PostFXState } from "@/engine/PostFX";

export class ScreenFX {
  shake = 0;
  hurtEdge = 0;
  hitMarker = 0; // 命中标记显示计时
  killMarker = 0; // 击杀标记

  update(dt: number) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.hurtEdge > 0) this.hurtEdge = Math.max(0, this.hurtEdge - dt * 1.8);
    if (this.hitMarker > 0) this.hitMarker = Math.max(0, this.hitMarker - dt * 3);
    if (this.killMarker > 0) this.killMarker = Math.max(0, this.killMarker - dt * 2);
  }

  addShake(amount: number) {
    this.shake = Math.min(10, this.shake + amount);
  }
  addHurt() {
    this.hurtEdge = Math.min(0.8, this.hurtEdge + 0.6);
  }
  addHit() {
    this.hitMarker = 1;
  }
  addKill() {
    this.killMarker = 1;
    this.hitMarker = 1;
  }

  toPostFX(hpRatio: number): PostFXState {
    return { shake: this.shake, hurtEdge: this.hurtEdge, hpRatio };
  }
}

/** 绘制命中标记（十字斜线） */
export function drawHitMarker(ctx: CanvasRenderingContext2D, fx: ScreenFX) {
  if (fx.hitMarker <= 0) return;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const cx = W / 2;
  const cy = H / 2;
  const s = 10 + (1 - fx.hitMarker) * 6;
  const kill = fx.killMarker > 0;
  ctx.strokeStyle = kill ? `rgba(255,80,80,${fx.hitMarker})` : `rgba(255,255,255,${fx.hitMarker})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - s, cy - s);
  ctx.lineTo(cx - s / 2, cy - s / 2);
  ctx.moveTo(cx + s, cy - s);
  ctx.lineTo(cx + s / 2, cy - s / 2);
  ctx.moveTo(cx - s, cy + s);
  ctx.lineTo(cx - s / 2, cy + s / 2);
  ctx.moveTo(cx + s, cy + s);
  ctx.lineTo(cx + s / 2, cy + s / 2);
  ctx.stroke();
}
