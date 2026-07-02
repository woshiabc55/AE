// 像素骑士 II：骑士像素精灵
// 银甲骑士 + 红披风 + 蓝视缝面甲 + 红羽冠 + 双手剑。
// 精灵块 14×26 grid（屏幕 42×78），原点左上，脚下底部。
// 状态差异化：待机呼吸、跑步摆腿、跳跃/下落、三段连斩挥剑角度、冲刺前倾、受击后仰、施法举剑、死亡坍塌。
// flash>0 时整体白色覆盖。facing=-1 时水平镜像。

import { PIXEL as P, PAL } from "../data/config";
import { pxRect, px, thickLine, withFacing } from "./pixelArt";

type Ctx = CanvasRenderingContext2D;

export type KnightState =
  | "idle"
  | "run"
  | "jump"
  | "fall"
  | "attack1"
  | "attack2"
  | "attack3"
  | "dash"
  | "hurt"
  | "dead"
  | "cast";

export interface KnightDrawOpts {
  state: KnightState;
  t: number;
  runPhase: number;
  attackProgress: number; // 0..1
  attackIndex: number; // 0..2 对应三段连斩
  flash: number; // >0 触发白色覆盖
  facing: 1 | -1;
}

const GW = 14;
const GH = 26;
const BLOCK_W = GW * P;
const BLOCK_H = GH * P;

export function drawKnight(ctx: Ctx, o: KnightDrawOpts): void {
  if (o.state === "dead") {
    drawKnightDead(ctx, o);
    return;
  }

  // —— 姿态参数 ——
  const breath = Math.sin(o.t * 3) * 0.4;
  let bodyDy = -breath;
  let legBX = 0;
  let legFX = 0;
  let legBD = 0;
  let legFD = 0;
  let swordAng = -1.1; // 0=水平向右，负=向上
  let bladeLen = 7;
  let bladeW = 2;
  let lean = 0;
  let headDx = 0;
  let armRaise = 0;

  switch (o.state) {
    case "idle":
      bodyDy = -breath;
      swordAng = -1.1;
      break;
    case "run": {
      const s = Math.sin(o.runPhase * Math.PI * 2);
      bodyDy = -Math.abs(s) * 1.3;
      legBX = -s * 1.6;
      legFX = s * 1.6;
      legBD = Math.max(0, s) * 2.2;
      legFD = Math.max(0, -s) * 2.2;
      swordAng = -1.0 + s * 0.12;
      break;
    }
    case "jump":
      bodyDy = -2;
      legBX = -1.2;
      legFX = 1.0;
      legBD = 1.5;
      legFD = 1.5;
      swordAng = -1.4;
      headDx = -0.5;
      break;
    case "fall":
      legBX = -1.6;
      legFX = 1.6;
      legBD = 0.5;
      swordAng = -0.55;
      headDx = 0.3;
      break;
    case "attack1":
    case "attack2":
    case "attack3": {
      const p = o.attackProgress;
      const idx = o.attackIndex;
      bladeW = idx === 2 ? 3 : 2;
      bladeLen = idx === 2 ? 8 : 7;
      // 蓄力 -> 挥出：角度从后上 -> 前下
      if (p < 0.35) {
        swordAng = -1.1 + (p / 0.35) * -0.5; // -> -1.6 后扬
      } else {
        const q = (p - 0.35) / 0.65;
        swordAng = -1.6 + q * 2.5; // -> 0.9 前下
      }
      bodyDy = -0.6;
      lean = 0.6;
      headDx = 0.4;
      break;
    }
    case "dash":
      lean = 2.2;
      bodyDy = 0.4;
      legBX = -2.2;
      legFX = 1.2;
      swordAng = -0.35;
      headDx = 0.8;
      break;
    case "hurt":
      lean = -1.2;
      bodyDy = 0.5;
      swordAng = 0.3;
      headDx = -0.6;
      break;
    case "cast":
      bodyDy = -1.2;
      armRaise = -1.6;
      swordAng = -1.35;
      break;
  }

  let tint: string | null = null;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, tint ?? c);
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, tint ?? c);
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, tint ?? c);

  const drawBody = () => {
    const dy = Math.round(bodyDy);
    const capeSway = Math.round(Math.sin(o.t * 2 + 0.5) * 0.6);

    // 披风（背后，先画）
    PX(3, 7 + dy, 1, 9, PAL.capeDark);
    PX(4, 7 + dy, 1, 9, PAL.capeRed);
    PX(4 + capeSway, 16 + dy, 1, 1, PAL.capeRed);
    PX(3, 15 + dy, 2, 1, PAL.capeDark);

    // 后腿
    const lbx = Math.round(legBX);
    const lfx = Math.round(legFX);
    const lbd = Math.round(legBD);
    const lfd = Math.round(legFD);
    PX(4 + lbx, 16 + dy, 2, 7 - lbd, PAL.armorMid);
    PX(4 + lbx, 23 - lbd + dy, 2, 3, PAL.armorDark);
    // 前腿
    PX(8 + lfx, 16 + dy, 2, 7 - lfd, PAL.armorLight);
    PX(8 + lfx, 23 - lfd + dy, 2, 3, PAL.leather);

    // 躯干甲
    PX(4, 7 + dy, 6, 8, PAL.armorLight);
    PX(8, 7 + dy, 2, 8, PAL.armorMid);
    PX(4, 7 + dy, 1, 8, PAL.armorDark);
    PX(6, 9 + dy, 2, 2, PAL.gold); // 胸甲徽
    // 肩甲
    PX(3, 7 + dy, 1, 2, PAL.armorLight);
    PX(10, 7 + dy, 1, 2, PAL.armorLight);
    // 腰带 + 扣
    PX(4, 15 + dy, 6, 1, PAL.gold);
    PX1(6, 15 + dy, PAL.armorDark);
    PX1(7, 15 + dy, PAL.armorDark);

    // 头盔
    const hx = 4 + Math.round(headDx) + Math.round(lean);
    const hy = 2 + dy;
    PX(hx, hy, 6, 4, PAL.armorLight);
    PX(hx + 4, hy, 2, 4, PAL.armorMid);
    PX(hx + 1, hy + 2, 4, 1, PAL.visorGlow); // 蓝视缝
    PX1(hx + 1, hy + 2, PAL.visorDark);
    PX(hx, hy + 3, 6, 1, PAL.armorDark); // 下颌
    // 羽冠
    PX(hx + 2, hy - 2, 2, 2, PAL.plumeRed);
    PX1(hx + 1, hy - 1, PAL.plumeRed);
    PX1(hx + 4, hy - 3, PAL.plumeRed);
    // 脖颈
    PX(hx + 2, hy + 4, 2, 1, PAL.armorDark);

    // 后臂
    PX(3, 8 + dy, 1, 5, PAL.armorMid);
    // 前臂（持剑）
    const armY = 8 + dy + Math.round(armRaise);
    PX(10, armY, 2, 4, PAL.armorLight);
    PX(10, armY + 4, 2, 1, PAL.gold); // 手套

    // 双手剑：剑柄在前手
    const sx = 11 * P;
    const sy = (armY + 4) * P;
    const ex = sx + Math.cos(swordAng) * bladeLen * P;
    const ey = sy + Math.sin(swordAng) * bladeLen * P;
    // 剑柄（向后）
    TL(
      sx,
      sy,
      sx + Math.cos(swordAng + Math.PI) * 1.4 * P,
      sy + Math.sin(swordAng + Math.PI) * 1.4 * P,
      2 * P,
      PAL.leather,
    );
    // 剑格（垂直于剑刃）
    const gx2 = -Math.sin(swordAng);
    const gy2 = Math.cos(swordAng);
    TL(
      sx + gx2 * 1.6 * P,
      sy + gy2 * 1.6 * P,
      sx - gx2 * 1.6 * P,
      sy - gy2 * 1.6 * P,
      1.5 * P,
      PAL.gold,
    );
    // 剑刃 + 高光
    TL(sx, sy, ex, ey, bladeW * P, PAL.blade);
    TL(sx, sy, ex, ey, Math.max(1, bladeW - 1) * P * 0.5, PAL.white);
  };

  withFacing(ctx, o.facing, BLOCK_W, () => {
    drawBody();
    if (o.flash > 0) {
      ctx.globalAlpha = Math.min(1, o.flash * 3);
      tint = PAL.white;
      drawBody();
      tint = null;
      ctx.globalAlpha = 1;
    }
  });
}

function drawKnightDead(ctx: Ctx, o: KnightDrawOpts): void {
  let tint: string | null = null;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, tint ?? c);
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, tint ?? c);
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, tint ?? c);
  const draw = () => {
    // 倒地横躺
    PX(1, 22, 1, 2, PAL.capeDark);
    PX(2, 21, 9, 4, PAL.armorMid);
    PX(2, 21, 9, 1, PAL.armorLight);
    PX(6, 23, 2, 1, PAL.gold);
    PX(11, 21, 3, 4, PAL.armorLight); // 头盔
    PX(12, 22, 2, 1, PAL.visorDark);
    PX1(13, 20, PAL.plumeRed);
    PX(0, 24, 3, 2, PAL.capeRed); // 披风散落
    PX(0, 20, 1, 4, PAL.capeDark);
    TL(0, 18 * P, 6 * P, 18 * P, 2 * P, PAL.blade); // 落剑
    TL(6 * P, 18 * P, 6 * P, 18 * P, 1.5 * P, PAL.bladeShadow);
  };
  withFacing(ctx, o.facing, BLOCK_W, () => {
    draw();
    if (o.flash > 0) {
      ctx.globalAlpha = Math.min(1, o.flash * 3);
      tint = PAL.white;
      draw();
      tint = null;
      ctx.globalAlpha = 1;
    }
  });
}

export { BLOCK_W as KNIGHT_BLOCK_W, BLOCK_H as KNIGHT_BLOCK_H };
