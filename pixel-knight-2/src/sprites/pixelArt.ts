// 像素骑士 II：程序化像素绘制工具集
// 提供 Canvas 2D 基础像素原语，供所有精灵模块共用。
// 统一约定：精灵在局部坐标 (0,0) 起绘制，1 个 grid 单位 = PIXEL 个屏幕像素，
// 精灵"脚下"落在精灵块底部（y = gridH * PIXEL）。调用方负责把 ctx 平移到精灵左上角。
// 所有颜色取自 data/config 的 PAL 调色板，确保全局配色统一。

import { PIXEL } from "../data/config";

type Ctx = CanvasRenderingContext2D;

/** 屏幕坐标填充矩形（底层原语） */
export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/** 网格单位单像素块：在 (gx, gy) 绘制 PIXEL×PIXEL 块 */
export function px(ctx: Ctx, gx: number, gy: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(gx * PIXEL, gy * PIXEL, PIXEL, PIXEL);
}

/** 网格单位矩形块：从 (gx, gy) 起 gw×gh 个像素块 */
export function pxRect(
  ctx: Ctx,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(gx * PIXEL, gy * PIXEL, gw * PIXEL, gh * PIXEL);
}

/** 粗线（屏幕坐标）：用于剑刃/法杖等斜向部件，stroke 实现 */
export function thickLine(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** save/restore 变换包装 */
export function withTransform(ctx: Ctx, fn: () => void): void {
  ctx.save();
  fn();
  ctx.restore();
}

/** facing 水平镜像包装：以精灵块宽度（屏幕像素）为轴翻转，面向左(facing=-1)时镜像 */
export function withFacing(
  ctx: Ctx,
  facing: 1 | -1,
  blockPxW: number,
  fn: () => void,
): void {
  withTransform(ctx, () => {
    if (facing === -1) {
      ctx.translate(blockPxW, 0);
      ctx.scale(-1, 1);
    }
    fn();
  });
}

/** 从字符串数组网格绘制：每字符对应 paletteMap 颜色，' '/'.' 为透明 */
export function pixelGrid(
  ctx: Ctx,
  grid: string[],
  x: number,
  y: number,
  scale: number,
  paletteMap: Record<string, string>,
): void {
  for (let gy = 0; gy < grid.length; gy++) {
    const row = grid[gy];
    for (let gx = 0; gx < row.length; gx++) {
      const ch = row[gx];
      if (ch === " " || ch === ".") continue;
      const color = paletteMap[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + gx * scale, y + gy * scale, scale, scale);
    }
  }
}

export { PIXEL };
