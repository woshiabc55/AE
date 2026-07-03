// 精灵渲染 —— billboard 绘制，用 Z-buffer 做墙体遮挡
import { distanceShade } from "@/utils/color";

export interface RenderSprite {
  x: number;
  y: number;
  canvas: HTMLCanvasElement;
  /** 相对墙高缩放（1=与墙等高） */
  scale: number;
  /** 浮动偏移（像素，正=上抬） */
  bob: number;
}

/**
 * 绘制全部精灵（已按距离排序，远→近）
 */
export function renderSprites(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  camDir: number,
  planeLen: number,
  sprites: RenderSprite[],
  zbuffer: Float32Array,
  RW: number,
  RH: number,
  pitchPx: number,
  maxView: number,
) {
  const dirX = Math.cos(camDir);
  const dirY = Math.sin(camDir);
  const planeX = -dirY * planeLen;
  const planeY = dirX * planeLen;
  const invDet = 1 / (planeX * dirY - dirX * planeY);
  const halfW = RW / 2;
  const halfH = RH / 2;

  for (const sp of sprites) {
    const sx = sp.x - camX;
    const sy = sp.y - camY;
    const transformX = invDet * (dirY * sx - dirX * sy);
    const transformY = invDet * (-planeY * sx + planeX * sy); // 深度
    if (transformY <= 0.1) continue; // 在身后

    const screenX = halfW * (1 + transformX / transformY);
    const wallH = RH / transformY;
    const spriteH = wallH * sp.scale;
    const spriteW = spriteH * (sp.canvas.width / sp.canvas.height);

    // 脚贴地板：地板线 = horizon + wallH/2
    const floorLine = halfH + wallH / 2 + pitchPx;
    const drawStartY = floorLine - spriteH + sp.bob;
    const drawStartX = screenX - spriteW / 2;

    const dsX = Math.floor(drawStartX);
    const deX = Math.ceil(drawStartX + spriteW);
    const texW = sp.canvas.width;
    const bright = distanceShade(transformY, maxView);

    for (let stripe = dsX; stripe < deX; stripe++) {
      if (stripe < 0 || stripe >= RW) continue;
      if (transformY >= zbuffer[stripe]) continue; // 被墙挡住
      const texX = ((stripe - drawStartX) / spriteW) * texW;
      const tx = Math.floor(texX);
      if (tx < 0 || tx >= texW) continue;
      const dsY = Math.max(0, Math.floor(drawStartY));
      const deY = Math.min(RH, Math.ceil(drawStartY + spriteH));
      const sh = deY - dsY;
      if (sh <= 0) continue;
      const srcY = ((dsY - drawStartY) / spriteH) * sp.canvas.height;
      const srcH = (sh / spriteH) * sp.canvas.height;
      ctx.drawImage(sp.canvas, tx, srcY, 1, srcH, stripe, dsY, 1, sh);
    }

    // 距离压暗
    if (bright < 0.99) {
      const dsY = Math.max(0, Math.floor(drawStartY));
      const deY = Math.min(RH, Math.ceil(drawStartY + spriteH));
      ctx.fillStyle = `rgba(0,0,0,${1 - bright})`;
      for (let stripe = dsX; stripe < deX; stripe++) {
        if (stripe < 0 || stripe >= RW) continue;
        if (transformY >= zbuffer[stripe]) continue;
        ctx.fillRect(stripe, dsY, 1, deY - dsY);
      }
    }
  }
}
