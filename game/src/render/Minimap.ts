// 小地图 —— 俯视像素绘制到主画布左上角
import type { World } from "@/game/Level";
import type { Player } from "@/types";

export function drawMinimap(ctx: CanvasRenderingContext2D, world: World, size = 96) {
  const grid = world.grid;
  const rows = grid.length;
  const cols = grid[0].length;
  const dim = Math.max(rows, cols);
  const cell = size / dim;
  const ox = 12;
  const oy = 12;

  // 背景框
  ctx.fillStyle = "rgba(13,15,12,0.78)";
  ctx.fillRect(ox - 3, oy - 3, size + 6, size + 6);
  ctx.strokeStyle = "#ffb000";
  ctx.lineWidth = 1;
  ctx.strokeRect(ox - 3, oy - 3, size + 6, size + 6);

  // 墙
  ctx.fillStyle = "#2a3024";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (grid[y][x] !== 0) {
        ctx.fillRect(ox + x * cell, oy + y * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  // 拾取物
  for (const p of world.pickups) {
    if (p.taken) continue;
    ctx.fillStyle = p.type === "med" ? "#e8e8d8" : p.type === "armor" ? "#3aa6ff" : "#ffd23a";
    ctx.fillRect(ox + p.pos.x * cell - 1, oy + p.pos.y * cell - 1, 2, 2);
  }

  // 敌人
  for (const e of world.enemies) {
    if (e.state === "DEAD") continue;
    ctx.fillStyle = e.state === "IDLE" ? "#aa6020" : "#ff3b3b";
    ctx.fillRect(ox + e.pos.x * cell - 1, oy + e.pos.y * cell - 1, 2, 2);
  }

  // 玩家
  const pl: Player = world.player;
  const px = ox + pl.pos.x * cell;
  const py = oy + pl.pos.y * cell;
  ctx.fillStyle = "#3dd23a";
  ctx.fillRect(px - 1, py - 1, 2, 2);
  // 朝向线
  ctx.strokeStyle = "#3dd23a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(pl.dir) * 5, py + Math.sin(pl.dir) * 5);
  ctx.stroke();
}
