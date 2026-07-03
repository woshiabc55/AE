// 光线投射 —— 逐列 DDA 投射，绘制墙纹理切片并填充 Z-buffer
import { castRay } from "@/utils/collision";
import { distanceShade } from "@/utils/color";
import { atlas, WALL_TEX_SIZE } from "./TextureAtlas";

export interface Camera {
  x: number;
  y: number;
  dir: number;
  /** 视场半角正切（plane 长度） */
  planeLen: number;
}

/**
 * 渲染所有墙列到 ctx，并写入每列深度到 zbuffer
 * @param pitchPx 俯仰导致的水平线像素偏移（正=仰视，墙上移）
 * @param maxView 最远可见距离（格）
 */
export function renderWalls(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  grid: number[][],
  zbuffer: Float32Array,
  RW: number,
  RH: number,
  pitchPx: number,
  maxView: number,
) {
  const dirX = Math.cos(cam.dir);
  const dirY = Math.sin(cam.dir);
  const planeX = -dirY * cam.planeLen;
  const planeY = dirX * cam.planeLen;

  for (let x = 0; x < RW; x++) {
    const cameraX = (2 * x) / RW - 1; // -1..1
    const rayDirX = dirX + planeX * cameraX;
    const rayDirY = dirY + planeY * cameraX;

    const hit = castRay(grid, cam.x, cam.y, rayDirX, rayDirY);
    if (!hit) {
      zbuffer[x] = Infinity;
      continue;
    }
    const perpDist = hit.dist;
    zbuffer[x] = perpDist;

    const lineH = RH / perpDist;
    let drawStart = -lineH / 2 + RH / 2 + pitchPx;
    const drawEnd = lineH / 2 + RH / 2 + pitchPx;
    const ds = drawStart | 0;
    const de = drawEnd | 0;

    // 纹理 X 坐标
    let wallX =
      hit.side === 0
        ? cam.y + perpDist * rayDirY
        : cam.x + perpDist * rayDirX;
    wallX -= Math.floor(wallX);
    let texX = (wallX * WALL_TEX_SIZE) | 0;
    if (hit.side === 0 && rayDirX > 0) texX = WALL_TEX_SIZE - texX - 1;
    if (hit.side === 1 && rayDirY < 0) texX = WALL_TEX_SIZE - texX - 1;

    const tex = atlas.getWall(hit.tile);

    // 绘制墙切片（裁剪到画布）
    const sy = Math.max(0, ds);
    const sh = Math.min(RH, de) - sy;
    if (sh > 0) {
      const srcY = ((sy - ds) / lineH) * WALL_TEX_SIZE;
      const srcH = (sh / lineH) * WALL_TEX_SIZE;
      ctx.drawImage(tex, texX, srcY, 1, srcH, x, sy, 1, sh);
    }

    // 明暗：距离衰减 + 侧墙压暗
    let bright = distanceShade(perpDist, maxView);
    if (hit.side === 1) bright *= 0.68;
    if (bright < 0.99) {
      ctx.fillStyle = `rgba(0,0,0,${1 - bright})`;
      ctx.fillRect(x, sy, 1, sh);
    }
  }
}
