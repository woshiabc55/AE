// 像素骑士 II：场景瓦片（视差背景 + 地面 + 火把）
// drawParallax(ctx, theme, cameraX, cameraY, time)：多层视差（天空渐变/月亮/远山/古堡剪影/雾/火把）。
// drawGround(ctx, theme, cameraX)：地面带。
// TORCH_POSITIONS：火把世界 X 坐标数组。
// 主题配色：graveyard 深夜蓝紫、swamp 腐绿雾、frost 冰蓝、volcano 熔岩红橙、void 暗紫虚空、throne 暗金王座。
// 基于 PAL 调色板，按主题微调。视口 VIEW_W×VIEW_H，地面 GROUND_Y。

import { PAL, VIEW_W, VIEW_H, GROUND_Y } from "../data/config";

type Ctx = CanvasRenderingContext2D;
export type TileTheme = "graveyard" | "swamp" | "frost" | "volcano" | "void" | "throne";

// 世界火把位置（世界 X）
export const TORCH_POSITIONS: number[] = [240, 620, 1040, 1460, 1880, 2300, 2720];

interface ThemePal {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  moon: string;
  moonGlow: string;
  mountFar: string;
  mountMid: string;
  castle: string;
  fog: string;
  ground: string;
  groundTop: string;
  fire: string;
  core: string;
  star: string;
}

const T: Record<TileTheme, ThemePal> = {
  graveyard: {
    skyTop: PAL.skyTop, skyMid: PAL.skyMid, skyHorizon: PAL.skyHorizon,
    moon: PAL.moon, moonGlow: PAL.moonGlow,
    mountFar: PAL.castleFar, mountMid: PAL.castleMid, castle: PAL.pillar,
    fog: PAL.fog, ground: PAL.ground, groundTop: PAL.groundTop,
    fire: PAL.torchFire, core: PAL.torchCore, star: PAL.moonGlow,
  },
  swamp: {
    skyTop: "#050a08", skyMid: "#0a1410", skyHorizon: "#16302a",
    moon: "#9fc8b0", moonGlow: "#5a8a6a",
    mountFar: "#10211a", mountMid: "#173526", castle: "#1d3a2a",
    fog: "#1f3a2c", ground: "#0a1410", groundTop: "#2a4a32",
    fire: PAL.torchFire, core: PAL.ghoulGlow, star: PAL.ghoulGlow,
  },
  frost: {
    skyTop: "#070b16", skyMid: "#0e1830", skyHorizon: "#2b4a78",
    moon: "#e8f2ff", moonGlow: PAL.visorGlow,
    mountFar: "#1a2a44", mountMid: "#243a5c", castle: "#2e4a6e",
    fog: "#3a5878", ground: "#0a1424", groundTop: "#5a82b0",
    fire: PAL.torchFire, core: PAL.visorGlow, star: PAL.white,
  },
  volcano: {
    skyTop: "#0a0608", skyMid: "#1a0a0c", skyHorizon: "#5a1a12",
    moon: "#ffb074", moonGlow: PAL.torchFire,
    mountFar: "#2a0e10", mountMid: "#3a1612", castle: "#4a1c14",
    fog: "#5a2418", ground: "#140808", groundTop: "#7a2a18",
    fire: PAL.torchCore, core: PAL.torchFire, star: PAL.torchFire,
  },
  void: {
    skyTop: "#040308", skyMid: "#0a0618", skyHorizon: "#24104a",
    moon: "#c4a8ff", moonGlow: "#7b5ea7",
    mountFar: "#120a24", mountMid: "#1c1238", castle: "#241a44",
    fog: "#2a1c4a", ground: "#080414", groundTop: "#3a2a5a",
    fire: PAL.dust, core: "#b989ff", star: "#b989ff",
  },
  throne: {
    skyTop: "#0a0808", skyMid: "#14100c", skyHorizon: "#3a2e14",
    moon: PAL.gold, moonGlow: PAL.spark,
    mountFar: "#1a1610", mountMid: "#241e14", castle: "#2e2618",
    fog: "#3a3018", ground: "#0c0a08", groundTop: "#5a4a22",
    fire: PAL.torchFire, core: PAL.gold, star: PAL.spark,
  },
};

/** 多层视差背景 */
export function drawParallax(
  ctx: Ctx,
  theme: TileTheme,
  cameraX: number,
  _cameraY: number,
  time: number,
): void {
  const p = T[theme] ?? T.graveyard;

  // 1. 天空渐变
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyHorizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

  // 星点（轻微视差）
  drawStars(ctx, p.star, cameraX * 0.05, time);

  // 2. 月亮（视差 0.1）
  const moonX = 980 - cameraX * 0.1;
  const moonY = 120;
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = p.moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.moon;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
  ctx.fill();
  // 月坑
  ctx.fillStyle = p.moonGlow;
  ctx.beginPath();
  ctx.arc(moonX - 14, moonY - 8, 7, 0, Math.PI * 2);
  ctx.arc(moonX + 10, moonY + 12, 5, 0, Math.PI * 2);
  ctx.fill();

  // 3. 远山（视差 0.3）
  drawMountainRange(ctx, GROUND_Y - 40, p.mountFar, cameraX * 0.3, 60, 360);

  // 4. 中景古堡剪影（视差 0.55）
  drawCastleRange(ctx, GROUND_Y - 20, p.mountMid, p.castle, cameraX * 0.55, 520);

  // 5. 雾带（视差 0.8，随时间漂移）
  const fogOff = (cameraX * 0.8 + time * 14) % 600;
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = p.fog;
  for (let i = -1; i < VIEW_W / 600 + 1; i++) {
    const fx = i * 600 - fogOff;
    ctx.beginPath();
    ctx.ellipse(fx + 300, GROUND_Y - 30, 320, 36, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 6. 火把（视差 1.0）
  for (const wx of TORCH_POSITIONS) {
    const sx = wx - cameraX;
    if (sx < -40 || sx > VIEW_W + 40) continue;
    drawTorch(ctx, sx, GROUND_Y - 4, time, p);
  }
}

function drawStars(ctx: Ctx, color: string, off: number, time: number): void {
  ctx.fillStyle = color;
  // 伪随机星点
  for (let i = 0; i < 80; i++) {
    const sx = ((i * 197) % VIEW_W) - (off % VIEW_W);
    const x = sx < 0 ? sx + VIEW_W : sx;
    const y = (i * 53) % 360;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + i));
    ctx.globalAlpha = tw * 0.7;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawMountainRange(
  ctx: Ctx,
  baseY: number,
  color: string,
  off: number,
  peakH: number,
  spacing: number,
): void {
  ctx.fillStyle = color;
  const span = spacing * 2;
  const o = ((off % span) + span) % span;
  for (let i = -1; i < VIEW_W / spacing + 2; i++) {
    const x = i * spacing - o;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x + spacing / 2, baseY - peakH - (i % 2) * 20);
    ctx.lineTo(x + spacing, baseY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCastleRange(
  ctx: Ctx,
  baseY: number,
  far: string,
  near: string,
  off: number,
  spacing: number,
): void {
  const span = spacing;
  const o = ((off % span) + span) % span;
  for (let i = -1; i < VIEW_W / spacing + 2; i++) {
    const x = i * spacing - o;
    drawCastle(ctx, x, baseY, spacing, far, near);
  }
}

function drawCastle(
  ctx: Ctx,
  x: number,
  baseY: number,
  w: number,
  far: string,
  near: string,
): void {
  // 主体塔楼
  ctx.fillStyle = far;
  ctx.fillRect(x + w * 0.2, baseY - 90, w * 0.6, 90);
  // 中央高塔
  ctx.fillStyle = near;
  ctx.fillRect(x + w * 0.42, baseY - 140, w * 0.16, 140);
  // 侧塔
  ctx.fillRect(x + w * 0.1, baseY - 60, w * 0.1, 60);
  ctx.fillRect(x + w * 0.8, baseY - 60, w * 0.1, 60);
  // 城垛
  ctx.fillStyle = near;
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(x + w * 0.2 + i * (w * 0.6) / 6, baseY - 96, w * 0.6 / 12, 8);
  }
  // 窗（暗光）
  ctx.fillStyle = PAL.skyTop;
  ctx.fillRect(x + w * 0.46, baseY - 120, 4, 8);
  ctx.fillRect(x + w * 0.5, baseY - 110, 4, 8);
}

function drawTorch(ctx: Ctx, x: number, baseY: number, time: number, p: ThemePal): void {
  // 火把杆
  ctx.fillStyle = PAL.leather;
  ctx.fillRect(x - 2, baseY - 22, 4, 22);
  ctx.fillStyle = PAL.boneDark;
  ctx.fillRect(x - 2, baseY - 22, 1, 22);
  // 火焰（抖动）
  const flick = Math.sin(time * 14 + x) * 0.4 + Math.sin(time * 23 + x * 0.3) * 0.3;
  const fw = 8 + flick * 2;
  const fh = 16 + flick * 4;
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = p.fire;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 26, fw + 4, fh + 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.fire;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 28, fw / 2, fh / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.core;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 30, fw / 3, fh / 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // 光晕投地
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = p.fire;
  ctx.beginPath();
  ctx.arc(x, baseY, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** 地面带（GROUND_Y..VIEW_H） */
export function drawGround(ctx: Ctx, theme: TileTheme, cameraX: number): void {
  const p = T[theme] ?? T.graveyard;
  // 主体
  ctx.fillStyle = p.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  // 顶面高光
  ctx.fillStyle = p.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 4);
  ctx.fillStyle = p.ground;
  ctx.fillRect(0, GROUND_Y + 4, VIEW_W, 2);
  // 纹理：碎石/裂纹（随相机滚动）
  const off = ((cameraX % 80) + 80) % 80;
  ctx.fillStyle = p.groundTop;
  for (let i = -1; i < VIEW_W / 80 + 2; i++) {
    const x = i * 80 - off;
    ctx.fillRect(x + 10, GROUND_Y + 18, 6, 3);
    ctx.fillRect(x + 36, GROUND_Y + 30, 4, 2);
    ctx.fillRect(x + 58, GROUND_Y + 14, 5, 3);
  }
  // 裂纹暗线
  ctx.fillStyle = PAL.skyTop;
  for (let i = -1; i < VIEW_W / 160 + 2; i++) {
    const x = i * 160 - ((cameraX % 160) + 160) % 160;
    ctx.fillRect(x + 20, GROUND_Y + 8, 30, 1);
    ctx.fillRect(x + 70, GROUND_Y + 22, 24, 1);
  }
}
