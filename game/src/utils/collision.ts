// 碰撞检测 · 圆形玩家 vs 网格墙体，带滑墙
import type { Vec2 } from "@/types";

/**
 * 尝试把实体从 from 沿 (dx,dy) 移动到 to，遇到墙体则沿单轴滑动。
 * @param grid 地图网格（0=空地，>0=墙）
 * @param radius 碰撞半径（格）
 * @returns 实际到达位置
 */
export function tryMove(
  grid: number[][],
  from: Vec2,
  dx: number,
  dy: number,
  radius: number,
): Vec2 {
  // 分轴尝试：先 X 后 Y，实现滑墙
  let nx = from.x;
  let ny = from.y;

  if (dx !== 0) {
    const probeX = from.x + dx;
    if (!hitsWall(grid, probeX, from.y, radius)) {
      nx = probeX;
    }
  }
  if (dy !== 0) {
    const probeY = from.y + dy;
    if (!hitsWall(grid, nx, probeY, radius)) {
      ny = probeY;
    }
  }
  return { x: nx, y: ny };
}

/** 检测以为中心、半径 radius 的圆是否碰到墙 */
export function hitsWall(grid: number[][], x: number, y: number, radius: number): boolean {
  const minX = Math.floor(x - radius);
  const maxX = Math.floor(x + radius);
  const minY = Math.floor(y - radius);
  const maxY = Math.floor(y + radius);
  for (let gy = minY; gy <= maxY; gy++) {
    for (let gx = minX; gx <= maxX; gx++) {
      if (!isWall(grid, gx, gy)) continue;
      // 圆与方格的最近点距离
      const cx = clamp(x, gx, gx + 1);
      const cy = clamp(y, gy, gy + 1);
      const ddx = x - cx;
      const ddy = y - cy;
      if (ddx * ddx + ddy * ddy < radius * radius) return true;
    }
  }
  return false;
}

export function isWall(grid: number[][], gx: number, gy: number): boolean {
  if (gy < 0 || gy >= grid.length) return true;
  if (gx < 0 || gx >= grid[0].length) return true;
  return grid[gy][gx] !== 0;
}

/** 网格是否可通行（含边界） */
export function isWalkable(grid: number[][], gx: number, gy: number): boolean {
  if (gy < 0 || gy >= grid.length) return false;
  if (gx < 0 || gx >= grid[0].length) return false;
  return grid[gy][gx] === 0;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** DDA 光线步进，返回最近墙体命中信息；若无命中返回 null */
export function castRay(
  grid: number[][],
  ox: number,
  oy: number,
  rayDirX: number,
  rayDirY: number,
): { dist: number; cellX: number; cellY: number; side: 0 | 1; tile: number } | null {
  let mapX = Math.floor(ox);
  let mapY = Math.floor(oy);

  const deltaX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
  const deltaY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

  let stepX: number;
  let stepY: number;
  let sideX: number;
  let sideY: number;

  if (rayDirX < 0) {
    stepX = -1;
    sideX = (ox - mapX) * deltaX;
  } else {
    stepX = 1;
    sideX = (mapX + 1 - ox) * deltaX;
  }
  if (rayDirY < 0) {
    stepY = -1;
    sideY = (oy - mapY) * deltaY;
  } else {
    stepY = 1;
    sideY = (mapY + 1 - oy) * deltaY;
  }

  let side: 0 | 1 = 0;
  let guard = 0;
  while (guard++ < 256) {
    if (sideX < sideY) {
      sideX += deltaX;
      mapX += stepX;
      side = 0;
    } else {
      sideY += deltaY;
      mapY += stepY;
      side = 1;
    }
    if (!isWall(grid, mapX, mapY)) continue;
    const d = side === 0 ? sideX - deltaX : sideY - deltaY;
    return { dist: d, cellX: mapX, cellY: mapY, side, tile: grid[mapY][mapX] };
  }
  return null;
}

/** 线段是否被墙阻挡（用于敌人视野/LOS） */
export function lineBlocked(
  grid: number[][],
  ax: number,
  ay: number,
  bx: number,
  by: number,
): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const steps = Math.ceil(Math.hypot(dx, dy) * 4);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = ax + dx * t;
    const y = ay + dy * t;
    if (isWall(grid, Math.floor(x), Math.floor(y))) return true;
  }
  return false;
}
