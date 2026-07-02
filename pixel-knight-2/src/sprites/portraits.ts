// 像素骑士 II：圣痕纪元 — NPC 像素肖像（半身像）
// 使用字符串网格 + 调色板映射绘制，在对话框中显示。
// 每个 NPC 一张 ~14×16 半身像，与其主题色对应。

import { pixelGrid } from "./pixelArt";

type Ctx = CanvasRenderingContext2D;

const SCALE = 4; // 肖像绘制缩放（每像素 4 屏幕像素）

// 通用调色板键（多张肖像共用）
// k=黑 outline, s=皮肤, h=发色, r=袍色, r2=袍暗色, e=眼/发光, a=装饰, w=白, g=金, m=嘴/暗部
const PAL: Record<string, string> = {
  k: "#05070f",
  s: "#d8b896", s2: "#a8846a",
  w: "#e8e4f0",
  g: "#e8c47a", g2: "#9a7e44",
  m: "#5a2030",
};

// 各 NPC 调色板（合并到 PAL 之上）
function paletteFor(color: string): Record<string, string> {
  return { ...PAL, r: color, r2: shade(color, -0.4), h: shade(color, -0.2), e: shade(color, 0.5), a: shade(color, 0.3) };
}

/** 把颜色调亮/调暗，amt 正数变亮、负数变暗 */
function shade(hex: string, amt: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const adj = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c * amt : (255 - c) * amt))));
  const toHex = (c: number) => adj(c).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// === 肖像网格（14 宽 × 16 高）===
// 莫恩：灰袍兜帽，阴影遮脸，发光双眼
const MOURN_GRID = [
  "..............",
  "....rrrrrr....",
  "...rrrrrrrrr..",
  "..rrrrrrrrrrr.",
  "..rrhkhhkhrr..",
  "..rreekkeerr..",
  "..rreekkeerr..",
  "..rssssssssr..",
  "..rsmmmmmmmsr.",
  "..rssssssssr..",
  ".rrrrrrrrrrrr.",
  "rrrrrrrrrrrrrr",
  "rrrraaaaaarrrr",
  "rrrrrrrrrrrrrr",
  ".rrrrrrrrrrrr.",
  "..rrRRRRRRrr..",
];

// 古铎：红铜皮肤，络腮胡，铁匠护目镜
const GUDU_GRID = [
  "..............",
  "...hhhhhhhh...",
  "..hhhhhhhhhh..",
  "..hssssssssh..",
  "..hsgssgssh...",  // 护目镜 g
  "..hssssssssh..",
  "..hssssssssh..",
  "..hsmssmssh...",  // 胡须开始 m
  "..hsmmmmmssh..",
  "..hsmmmmmssh..",
  "...ssssssss...",
  "..rrrrrrrrrr..",
  ".rrgrrrrrgrrr.",
  "rrrrrrrrrrrrrr",
  ".rrrrrrrrrrrr.",
  "..rrrrrrrrrr..",
];

// 艾莉丝：银发圣女，圣光冠冕
const ALICE_GRID = [
  "..wwwwwwwwww..",
  ".wwgwgwgwgww..",
  "..whhhhhhhhw..",
  "..whssssssshw.",
  "..wssssssssw..",
  "..wseesseesw..",
  "..wssssssssw..",
  "..wsmssmsssw..",
  "..wssssssssw..",
  "...ssssssss...",
  "..wwwwwwwwww..",
  ".wwwwwwwwwwww.",
  "wwgwwwwwwgwww.",
  ".wwwwwwwwwwww.",
  "..wwwwwwwwww..",
  "...wwwwwwww...",
];

// 维恩：墨绿游商，三角帽，独眼罩
const VANE_GRID = [
  ".kkkkkkkkkkkk.",
  "kkkkkkkkkkkkkk",
  "krrrrrrrrrrrrk",
  ".ksssssssssk..",
  "..ssssssssss..",
  "..skssssssks..",  // 眼罩 k
  "..sessssssees.",  // 另一眼发光 e
  "..ssssssssss..",
  "..ssmssssmss..",
  "..ssssssssss..",
  "...rrrrrrrr...",
  "..rrrrrrrrrr..",
  ".rrgrrrrrgrrr.",
  "rrrrrrrrrrrrrr",
  ".rrrrrrrrrrrr.",
  "..rrrrrrrrrr..",
];

// 凯恩：堕落骑士，破损头盔，伤疤
const KANE_GRID = [
  "..mmmmmmmmmm..",
  ".mrrrrrrrrrrm.",
  ".mrmrrrrrmrrm.",  // 头盔破损
  "mmrrssssssrrmm",
  "mrsssssssssrm",
  "mrsskssssssrm",  // 伤疤 k
  "mrsesssssesrm",
  "mrsssssssssrm",
  "mrssmmssssrm.",
  ".mssssssssm..",
  ".mmrrrrrrmm...",
  "mmmmrrrrmmmmm",
  "mrrrrrrrrrrrm",
  "mrrrrrrrrrrrm",
  ".mmmmmmmmmmm.",
  "..mmmmmmmmmm..",
];

const PORTRAITS: Record<string, { grid: string[]; color: string }> = {
  mourn: { grid: MOURN_GRID, color: "#8a9bb8" },
  gudu: { grid: GUDU_GRID, color: "#c87850" },
  alice: { grid: ALICE_GRID, color: "#5fd0ff" },
  vane: { grid: VANE_GRID, color: "#3ddc84" },
  kane: { grid: KANE_GRID, color: "#c01828" },
};

/** 绘制 NPC 肖像到指定 ctx 的 (x, y) 位置 */
export function drawPortrait(ctx: Ctx, npcId: string, x: number, y: number, scale = SCALE): void {
  const p = PORTRAITS[npcId];
  if (!p) return;
  const pal = paletteFor(p.color);
  // R 用主题色，单独覆盖回主题色（shade 已生成 r2/h/e/a）
  pal.r = p.color;
  pixelGrid(ctx, p.grid, x, y, scale, pal);
}

/** 获取 NPC 肖像的像素尺寸（宽×高，不含缩放后的屏幕尺寸） */
export function portraitSize(npcId: string, scale = SCALE): { w: number; h: number } {
  const p = PORTRAITS[npcId];
  if (!p) return { w: 0, h: 0 };
  const h = p.grid.length;
  const w = p.grid[0]?.length ?? 0;
  return { w: w * scale, h: h * scale };
}
