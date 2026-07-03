// 后处理 —— 低分辨率离屏画布整数放大到主画布，叠加扫描线/震动/受击红边/低血脉冲
export interface PostFXState {
  /** 屏幕震动强度（像素，逐帧衰减） */
  shake: number;
  /** 受击红边强度 0..1（逐帧衰减） */
  hurtEdge: number;
  /** 玩家血量比例 0..1，越低红边越常驻 */
  hpRatio: number;
}

/**
 * 把 RW×RH 的离屏画布放大绘制到主画布
 */
export function blitScaled(
  main: CanvasRenderingContext2D,
  offscreen: HTMLCanvasElement,
  RW: number,
  RH: number,
  scale: number,
  shake: number,
) {
  const w = RW * scale;
  const h = RH * scale;
  const ox = (main.canvas.width - w) / 2 + (Math.random() - 0.5) * shake;
  const oy = (main.canvas.height - h) / 2 + (Math.random() - 0.5) * shake;
  main.imageSmoothingEnabled = false;
  main.clearRect(0, 0, main.canvas.width, main.canvas.height);
  // 黑色底
  main.fillStyle = "#0d0f0c";
  main.fillRect(0, 0, main.canvas.width, main.canvas.height);
  main.drawImage(offscreen, ox, oy, w, h);
}

/** 叠加扫描线 */
export function drawScanlines(ctx: CanvasRenderingContext2D) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let y = 0; y < H; y += 4) {
    ctx.fillRect(0, y, W, 2);
  }
}

/** 受击红边 + 低血脉冲 */
export function drawHurtEdge(ctx: CanvasRenderingContext2D, fx: PostFXState, time: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  // 低血常驻红边
  const lowHp = fx.hpRatio < 0.35 ? (0.35 - fx.hpRatio) / 0.35 : 0;
  const pulse = lowHp * (0.35 + 0.25 * Math.sin(time * 0.008));
  const strength = Math.max(fx.hurtEdge, pulse);
  if (strength <= 0) return;
  const grad = ctx.createRadialGradient(
    W / 2,
    H / 2,
    Math.min(W, H) * 0.3,
    W / 2,
    H / 2,
    Math.max(W, H) * 0.7,
  );
  grad.addColorStop(0, "rgba(255,0,0,0)");
  grad.addColorStop(1, `rgba(180,0,0,${strength})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

/** 暗角 */
export function drawVignette(ctx: CanvasRenderingContext2D) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const grad = ctx.createRadialGradient(
    W / 2,
    H / 2,
    Math.min(W, H) * 0.35,
    W / 2,
    H / 2,
    Math.max(W, H) * 0.7,
  );
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}
