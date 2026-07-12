// 将 AI 生成的图像量化为拼豆网格像素数据
// 流程：加载图 → 缩放绘制到 gridSize×gridSize → 逐像素量化到最近拼豆色 → 过滤背景

import { BEAD_PALETTE } from "@/utils/colors";
import { loadImage } from "./client";
import { cellKey } from "@/engine/gridUtils";

/** 预计算 RGB 数组，加速最近色查找 */
const PALETTE_RGB: Array<{ hex: string; r: number; g: number; b: number }> =
  BEAD_PALETTE.map((c) => {
    const n = parseInt(c.hex.slice(1), 16);
    return { hex: c.hex, r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  });

function nearestBead(r: number, g: number, b: number): string {
  let best = PALETTE_RGB[0];
  let bestD = Infinity;
  for (const p of PALETTE_RGB) {
    const dr = r - p.r;
    const dg = g - p.g;
    const db = b - p.b;
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best.hex;
}

/**
 * 把图像 URL 转换为拼豆像素 Record<"x,y", color>
 * @param gridSize 目标网格尺寸
 * @param bgThreshold 亮度低于此值（0~255）的像素视为背景透明（默认 28，过滤近黑背景）
 * @param mirror 是否启用半面镜像（只取左半，右半自动镜像）
 */
export async function imageToPixels(
  imageUrl: string,
  gridSize: number,
  opts: { bgThreshold?: number; mirror?: boolean; signal?: AbortSignal } = {},
): Promise<Record<string, string>> {
  const { bgThreshold = 28, mirror = false, signal } = opts;
  const img = await loadImage(imageUrl, signal);

  const canvas = document.createElement("canvas");
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("无法创建画布上下文");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // 绘制时保持比例并居中裁剪
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const side = Math.min(srcW, srcH);
  const sx = (srcW - side) / 2;
  const sy = (srcH - side) / 2;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, gridSize, gridSize);

  const { data } = ctx.getImageData(0, 0, gridSize, gridSize);
  const result: Record<string, string> = {};

  const halfEnd = mirror ? Math.floor(gridSize / 2) : gridSize;

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < halfEnd; x++) {
      const i = (y * gridSize + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      // 透明或过暗 → 跳过
      if (a < 40) continue;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma < bgThreshold) continue;
      const hex = nearestBead(r, g, b);
      result[cellKey(x, y)] = hex;
      if (mirror) {
        const mx = gridSize - 1 - x;
        result[cellKey(mx, y)] = hex;
      }
    }
  }
  return result;
}
