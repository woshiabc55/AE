// 像素骑士 II：敌人像素精灵
// 按 spriteId 分发：drawEnemy(ctx, spriteId, opts)。
// 共 27 个独立 sprite：biped(13)/tank(4)/flyer(5)/beast(5)。
// 每个精灵按主题上色（骨色/腐绿/暗影紫黑/冰霜蓝白/熔岩红橙），含 idle 呼吸 + run 摆腿 + attack 姿态 + hurt 后仰 + dead 坍塌。
// 配色统一取自 PAL。原点左上，脚下底部。facing=-1 镜像，flash>0 白色覆盖。

import { PIXEL as P, PAL } from "../data/config";
import { pxRect, px, thickLine, withFacing } from "./pixelArt";

type Ctx = CanvasRenderingContext2D;

export type EnemyState = "idle" | "run" | "attack" | "hurt" | "dead";

export interface EnemyDrawOpts {
  state: EnemyState;
  t: number;
  runPhase: number;
  attackProgress: number;
  flash: number;
  facing: 1 | -1;
}

// ===== 双足敌人配置（14×24 grid） =====
interface BipCfg {
  head: string;
  headShade: string;
  headDark: string;
  body: string;
  bodyShade: string;
  bodyDark: string;
  leg: string;
  boot: string;
  eye: string;
  accent: string;
  weapon: "sword" | "dagger" | "club" | "staff" | "bow" | "claw" | "none";
  blade: string;
  glow: string;
  skull?: boolean;
  hood?: string;
  ribs?: boolean;
  hunched?: boolean;
  cape?: string;
  capeDark?: string;
  shield?: boolean;
  quiver?: boolean;
}

const BIP_GW = 14;
const BIP_GH = 24;
const BIP_W = BIP_GW * P;
const BIP_H = BIP_GH * P;

function drawBiped(ctx: Ctx, o: EnemyDrawOpts, cfg: BipCfg): void {
  if (o.state === "dead") {
    drawBipedDead(ctx, o, cfg);
    return;
  }

  const breath = Math.sin(o.t * 2.5) * 0.4;
  let bodyDy = -breath;
  let legBX = 0;
  let legFX = 0;
  let legBD = 0;
  let legFD = 0;
  let wAng = -1.0;
  let lean = 0;
  let headDx = 0;
  let armRaise = 0;
  const melee = cfg.weapon === "sword" || cfg.weapon === "dagger" || cfg.weapon === "club" || cfg.weapon === "claw";

  if (o.state === "run") {
    const s = Math.sin(o.runPhase * Math.PI * 2);
    bodyDy = -Math.abs(s) * 1.1;
    legBX = -s * 1.5;
    legFX = s * 1.5;
    legBD = Math.max(0, s) * 2;
    legFD = Math.max(0, -s) * 2;
    wAng = melee ? -0.9 + s * 0.1 : -1.1;
  } else if (o.state === "attack") {
    const p = o.attackProgress;
    if (melee) {
      if (p < 0.4) wAng = -0.8 + (p / 0.4) * -0.7;
      else wAng = -1.5 + ((p - 0.4) / 0.6) * 2.2;
      lean = 0.5;
      headDx = 0.3;
    } else {
      armRaise = -1.2;
      lean = 0.2;
    }
  } else if (o.state === "hurt") {
    lean = -1;
    wAng = 0.4;
  }

  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, T(c));

  const drawHead = (hx: number, hy: number) => {
    if (cfg.hood) {
      PX(hx, hy, 5, 4, cfg.hood);
      PX(hx, hy - 1, 3, 1, cfg.hood);
      PX(hx + 4, hy, 1, 4, cfg.bodyDark);
      PX(hx + 1, hy + 2, 3, 1, PAL.outline);
      PX1(hx + 2, hy + 2, cfg.glow);
      PX1(hx + 3, hy + 2, cfg.glow);
    } else if (cfg.skull) {
      PX(hx, hy, 5, 4, cfg.head);
      PX(hx + 3, hy, 2, 4, cfg.headShade);
      PX1(hx + 1, hy + 2, PAL.outline);
      PX1(hx + 3, hy + 2, PAL.outline);
      PX1(hx + 2, hy + 2, cfg.glow);
      PX(hx + 1, hy + 4, 3, 1, cfg.headDark);
      PX1(hx + 1, hy + 4, PAL.outline);
      PX1(hx + 3, hy + 4, PAL.outline);
    } else {
      PX(hx, hy, 5, 4, cfg.head);
      PX(hx + 3, hy, 2, 4, cfg.headShade);
      PX(hx + 1, hy + 2, 3, 1, PAL.outline);
      PX1(hx + 2, hy + 2, cfg.eye);
      PX1(hx + 3, hy + 2, cfg.eye);
      PX(hx, hy + 3, 5, 1, cfg.headDark);
    }
  };

  const drawWeapon = (hx: number, hy: number) => {
    const sx = hx * P;
    const sy = hy * P;
    switch (cfg.weapon) {
      case "sword":
      case "dagger": {
        const len = cfg.weapon === "sword" ? 6 : 4;
        const ex = sx + Math.cos(wAng) * len * P;
        const ey = sy + Math.sin(wAng) * len * P;
        TL(sx, sy, sx + Math.cos(wAng + Math.PI) * 1 * P, sy + Math.sin(wAng + Math.PI) * 1 * P, 1.5 * P, PAL.leather);
        const gx2 = -Math.sin(wAng);
        const gy2 = Math.cos(wAng);
        TL(sx + gx2 * P, sy + gy2 * P, sx - gx2 * P, sy - gy2 * P, 1 * P, cfg.accent);
        TL(sx, sy, ex, ey, 2 * P, cfg.blade);
        break;
      }
      case "club": {
        const ex = sx + Math.cos(wAng) * 4 * P;
        const ey = sy + Math.sin(wAng) * 4 * P;
        TL(sx, sy, ex, ey, 2 * P, PAL.leather);
        ctx.fillStyle = T(cfg.accent);
        ctx.fillRect(ex - 1.5 * P, ey - 1.5 * P, 3 * P, 3 * P);
        break;
      }
      case "staff": {
        const tipY = (hy - 6) * P;
        TL(sx, sy, sx, tipY, 2 * P, PAL.leather);
        const bright = o.state === "attack" ? 1 : 0.55;
        ctx.fillStyle = T(cfg.glow);
        ctx.fillRect(sx - 2 * P, tipY - 2 * P, 4 * P, 4 * P);
        ctx.globalAlpha = 0.35 * bright;
        ctx.fillStyle = T(cfg.glow);
        ctx.beginPath();
        ctx.arc(sx, tipY, 5 * P, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
      case "bow": {
        // 弧形弓身 + 弓弦
        TL(sx, sy - 4 * P, sx - 1 * P, sy, 2 * P, PAL.leather);
        TL(sx - 1 * P, sy, sx, sy + 4 * P, 2 * P, PAL.leather);
        const pull = o.state === "attack" ? 1.5 * P : 0;
        ctx.strokeStyle = T(PAL.white);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4 * P);
        ctx.lineTo(sx - 1 * P + pull, sy);
        ctx.lineTo(sx, sy + 4 * P);
        ctx.stroke();
        break;
      }
      case "claw": {
        TL(sx, sy, sx + 3 * P, sy, 2 * P, cfg.body);
        for (let i = -1; i <= 1; i++) TL(sx + 3 * P, sy + i * P, sx + 5 * P, sy + i * P, 0.8 * P, cfg.glow);
        break;
      }
    }
  };

  const draw = () => {
    const dy = Math.round(bodyDy);
    const lbx = Math.round(legBX);
    const lfx = Math.round(legFX);
    const lbd = Math.round(legBD);
    const lfd = Math.round(legFD);

    // 披风/盾（后）
    if (cfg.cape) {
      PX(3, 7 + dy, 1, 8, cfg.capeDark!);
      PX(4, 7 + dy, 1, 8, cfg.cape);
    }
    if (cfg.shield) PX(2, 8 + dy, 1, 6, cfg.accent);
    if (cfg.quiver) {
      PX(2, 7 + dy, 1, 4, cfg.bodyDark);
      PX1(2, 6 + dy, cfg.accent);
    }
    // 后腿
    PX(4 + lbx, 15 + dy, 2, 7 - lbd, cfg.leg);
    PX(4 + lbx, 22 - lbd + dy, 2, 2, cfg.boot);
    // 前腿
    PX(8 + lfx, 15 + dy, 2, 7 - lfd, cfg.leg);
    PX(8 + lfx, 22 - lfd + dy, 2, 2, cfg.boot);
    // 躯干
    PX(4, 7 + dy, 6, 7, cfg.body);
    PX(8, 7 + dy, 2, 7, cfg.bodyShade);
    PX(4, 7 + dy, 1, 7, cfg.bodyDark);
    if (cfg.ribs) {
      PX(6, 9 + dy, 1, 4, cfg.bodyDark);
      PX(8, 9 + dy, 1, 4, cfg.bodyDark);
    }
    if (cfg.hunched) PX(5, 11 + dy, 4, 1, cfg.bodyDark); // 驼背阴影
    // 腰带
    PX(4, 14 + dy, 6, 1, cfg.accent);
    // 肩甲
    PX(3, 7 + dy, 1, 2, cfg.body);
    PX(10, 7 + dy, 1, 2, cfg.body);
    // 后臂
    PX(3, 8 + dy, 1, 4, cfg.bodyShade);
    // 前臂
    const armY = 8 + dy + Math.round(armRaise);
    PX(10, armY, 2, 4, cfg.body);
    PX(10, armY + 3, 2, 1, cfg.accent);
    // 头
    const hx = 4 + Math.round(headDx) + Math.round(lean);
    const hy = 2 + dy - (cfg.hunched ? 1 : 0);
    drawHead(hx, hy);
    // 武器（前手）
    drawWeapon(11, armY + 3);
  };

  withFacing(ctx, o.facing, BIP_W, () => {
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

function drawBipedDead(ctx: Ctx, o: EnemyDrawOpts, cfg: BipCfg): void {
  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, T(c));
  const draw = () => {
    PX(2, 21, 8, 3, cfg.body);
    PX(2, 21, 8, 1, cfg.bodyShade);
    PX(10, 21, 3, 3, cfg.head);
    PX1(11, 22, PAL.outline);
    PX1(12, 22, cfg.glow);
    PX(0, 22, 2, 2, cfg.leg);
    PX(0, 24, 4, 1, cfg.bodyDark);
    if (cfg.weapon === "sword" || cfg.weapon === "dagger")
      TL(0, 19 * P, 6 * P, 19 * P, 2 * P, cfg.blade);
  };
  withFacing(ctx, o.facing, BIP_W, () => {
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

// ===== 坦克敌人配置（18×28 grid） =====
interface TankCfg {
  head: string;
  headShade: string;
  headDark: string;
  body: string;
  bodyShade: string;
  bodyDark: string;
  leg: string;
  boot: string;
  eye: string;
  accent: string;
  weapon: "sword" | "club" | "none";
  blade: string;
  glow: string;
  skull?: boolean;
  shield?: boolean;
  rocky?: boolean;
}

const TANK_GW = 18;
const TANK_GH = 28;
const TANK_W = TANK_GW * P;
const TANK_H = TANK_GH * P;

function drawTank(ctx: Ctx, o: EnemyDrawOpts, cfg: TankCfg): void {
  if (o.state === "dead") {
    drawTankDead(ctx, o, cfg);
    return;
  }
  const breath = Math.sin(o.t * 2) * 0.5;
  let bodyDy = -breath;
  let legBX = 0;
  let legFX = 0;
  let legBD = 0;
  let legFD = 0;
  let wAng = -1.0;
  let lean = 0;
  if (o.state === "run") {
    const s = Math.sin(o.runPhase * Math.PI * 2);
    bodyDy = -Math.abs(s) * 1.2;
    legBX = -s * 1.8;
    legFX = s * 1.8;
    legBD = Math.max(0, s) * 2.5;
    legFD = Math.max(0, -s) * 2.5;
    wAng = -0.9 + s * 0.1;
  } else if (o.state === "attack") {
    const p = o.attackProgress;
    if (p < 0.4) wAng = -0.8 + (p / 0.4) * -0.8;
    else wAng = -1.6 + ((p - 0.4) / 0.6) * 2.4;
    lean = 0.6;
  } else if (o.state === "hurt") {
    lean = -1;
    wAng = 0.4;
  }

  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, T(c));

  const draw = () => {
    const dy = Math.round(bodyDy);
    const lbx = Math.round(legBX);
    const lfx = Math.round(legFX);
    const lbd = Math.round(legBD);
    const lfd = Math.round(legFD);
    // 盾
    if (cfg.shield) PX(3, 9 + dy, 2, 8, cfg.accent);
    // 后腿
    PX(6 + lbx, 19 + dy, 3, 8 - lbd, cfg.leg);
    PX(6 + lbx, 26 - lbd + dy, 3, 2, cfg.boot);
    // 前腿
    PX(11 + lfx, 19 + dy, 3, 8 - lfd, cfg.leg);
    PX(11 + lfx, 26 - lfd + dy, 3, 2, cfg.boot);
    // 躯干
    PX(5, 8 + dy, 9, 11, cfg.body);
    PX(11, 8 + dy, 3, 11, cfg.bodyShade);
    PX(5, 8 + dy, 1, 11, cfg.bodyDark);
    if (cfg.rocky) {
      PX(7, 11 + dy, 2, 2, cfg.bodyDark);
      PX(10, 13 + dy, 1, 1, cfg.bodyDark);
      PX(8, 15 + dy, 2, 1, cfg.accent);
    }
    PX(6, 10 + dy, 2, 2, cfg.accent); // 胸甲徽
    // 肩甲
    PX(4, 8 + dy, 2, 3, cfg.body);
    PX(13, 8 + dy, 2, 3, cfg.body);
    // 腰带
    PX(5, 19 + dy, 9, 1, cfg.accent);
    // 后臂
    PX(4, 9 + dy, 2, 6, cfg.bodyShade);
    // 前臂
    PX(13, 9 + dy, 2, 6, cfg.body);
    PX(13, 14 + dy, 2, 1, cfg.accent);
    // 头
    const hx = 6 + Math.round(lean);
    const hy = 2 + dy;
    PX(hx, hy, 6, 5, cfg.head);
    PX(hx + 4, hy, 2, 5, cfg.headShade);
    if (cfg.skull) {
      PX1(hx + 1, hy + 3, PAL.outline);
      PX1(hx + 4, hy + 3, PAL.outline);
      PX1(hx + 2, hy + 3, cfg.glow);
      PX(hx + 1, hy + 5, 4, 1, cfg.headDark);
    } else {
      PX(hx + 1, hy + 3, 4, 1, PAL.outline);
      PX1(hx + 2, hy + 3, cfg.eye);
      PX1(hx + 3, hy + 3, cfg.eye);
      PX(hx, hy + 4, 6, 1, cfg.headDark);
    }
    // 角/羽（boss 级坦克感）
    PX1(hx, hy, cfg.accent);
    PX1(hx + 5, hy, cfg.accent);
    // 武器
    const sx = 15 * P;
    const sy = 15 * P;
    if (cfg.weapon === "sword") {
      const len = 9;
      const ex = sx + Math.cos(wAng) * len * P;
      const ey = sy + Math.sin(wAng) * len * P;
      TL(sx, sy, sx + Math.cos(wAng + Math.PI) * 2 * P, sy + Math.sin(wAng + Math.PI) * 2 * P, 2.5 * P, PAL.leather);
      const gx2 = -Math.sin(wAng);
      const gy2 = Math.cos(wAng);
      TL(sx + gx2 * 2 * P, sy + gy2 * 2 * P, sx - gx2 * 2 * P, sy - gy2 * 2 * P, 2 * P, cfg.accent);
      TL(sx, sy, ex, ey, 3 * P, cfg.blade);
    } else if (cfg.weapon === "club") {
      const ex = sx + Math.cos(wAng) * 6 * P;
      const ey = sy + Math.sin(wAng) * 6 * P;
      TL(sx, sy, ex, ey, 3 * P, PAL.leather);
      ctx.fillStyle = T(cfg.accent);
      ctx.fillRect(ex - 2 * P, ey - 2 * P, 4 * P, 4 * P);
    }
  };

  withFacing(ctx, o.facing, TANK_W, () => {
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

function drawTankDead(ctx: Ctx, o: EnemyDrawOpts, cfg: TankCfg): void {
  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const draw = () => {
    PX(1, 24, 12, 4, cfg.body);
    PX(1, 24, 12, 1, cfg.bodyShade);
    PX(13, 24, 4, 4, cfg.head);
    PX1(14, 26, cfg.glow);
    PX1(16, 26, PAL.outline);
    PX(0, 27, 6, 1, cfg.bodyDark);
  };
  withFacing(ctx, o.facing, TANK_W, () => {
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

// ===== 飞行敌人（12×10 grid，翅膀展开更宽） =====
interface FlyCfg {
  body: string;
  bodyShade: string;
  wing: string;
  eye: string;
  accent: string;
  stripe?: boolean; // 蜜蜂条纹
  orb?: boolean; // 光球（妖精）
  beak?: boolean; // 鸦喙
}

const FLY_GW = 12;
const FLY_GH = 10;
const FLY_W = FLY_GW * P;
const FLY_H = FLY_GH * P;

function drawFlyer(ctx: Ctx, o: EnemyDrawOpts, cfg: FlyCfg): void {
  if (o.state === "dead") {
    drawFlyerDead(ctx, o, cfg);
    return;
  }
  const flap = Math.sin(o.t * 12 + (o.state === "attack" ? 2 : 0));
  const bob = Math.sin(o.t * 4) * 0.6;
  const wingUp = flap > 0;
  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));

  const draw = () => {
    const dy = Math.round(bob);
    if (cfg.orb) {
      // 光球：径向辉光 + 核心
      const cx = 6 * P;
      const cy = (5 + dy) * P;
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = T(cfg.body);
      ctx.beginPath();
      ctx.arc(cx, cy, 6 * P, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = T(cfg.eye);
      ctx.beginPath();
      ctx.arc(cx, cy, 4 * P, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      PX(5, 4 + dy, 2, 2, cfg.eye);
      // 翅膀
      const w0 = wingUp ? 3 : 4;
      thickLine(ctx, 5 * P, (4 + dy) * P, 1 * P, (w0 + dy) * P, 1.5 * P, T(cfg.wing));
      thickLine(ctx, 7 * P, (4 + dy) * P, 11 * P, (w0 + dy) * P, 1.5 * P, T(cfg.wing));
      return;
    }
    // 翅膀（先画，在身后）
    const wy = wingUp ? 1 + dy : 3 + dy;
    const wsp = wingUp ? 4 : 5;
    PX(1, wy, wsp, 2, cfg.wing);
    PX(7, wy, wsp, 2, cfg.wing);
    PX1(1 + wsp, wy, PAL.outline);
    PX1(7 + wsp - 1, wy, PAL.outline);
    // 身体
    PX(5, 3 + dy, 2, 5, cfg.body);
    PX(6, 3 + dy, 1, 5, cfg.bodyShade);
    if (cfg.stripe) {
      PX(5, 4 + dy, 2, 1, PAL.outline);
      PX(5, 6 + dy, 2, 1, PAL.outline);
    }
    // 头
    PX(5, 1 + dy, 2, 2, cfg.body);
    PX1(5, 2 + dy, cfg.eye);
    PX1(6, 2 + dy, cfg.eye);
    if (cfg.beak) PX(6, 2 + dy, 1, 1, cfg.accent);
    else PX(5, 3 + dy, 2, 1, PAL.outline); // 牙/嘴
  };

  withFacing(ctx, o.facing, FLY_W, () => {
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

function drawFlyerDead(ctx: Ctx, o: EnemyDrawOpts, cfg: FlyCfg): void {
  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const draw = () => {
    PX(3, 8, 6, 1, cfg.wing);
    PX(4, 9, 4, 1, cfg.body);
    PX1(5, 9, PAL.outline);
    PX1(7, 9, cfg.eye);
  };
  withFacing(ctx, o.facing, FLY_W, () => {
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

// ===== 野兽（四足，16×12 grid） =====
interface BeastCfg {
  body: string;
  bodyShade: string;
  bodyDark: string;
  head: string;
  headShade: string;
  eye: string;
  accent: string;
  feature: "tusks" | "horns" | "mandibles" | "ears" | "none";
  tail: string;
  hunch?: boolean;
}

const BST_GW = 16;
const BST_GH = 12;
const BST_W = BST_GW * P;
const BST_H = BST_GH * P;

function drawBeast(ctx: Ctx, o: EnemyDrawOpts, cfg: BeastCfg): void {
  if (o.state === "dead") {
    drawBeastDead(ctx, o, cfg);
    return;
  }
  const breath = Math.sin(o.t * 3) * 0.3;
  let bodyDy = -breath;
  let legA = 0;
  let legB = 0;
  let headDx = 0;
  let lean = 0;
  if (o.state === "run") {
    const s = Math.sin(o.runPhase * Math.PI * 2);
    bodyDy = -Math.abs(s) * 0.6;
    legA = s * 1.5;
    legB = -s * 1.5;
  } else if (o.state === "attack") {
    const p = o.attackProgress;
    headDx = Math.sin(p * Math.PI) * 1.5;
    lean = 0.5;
  } else if (o.state === "hurt") {
    lean = -1;
  }

  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));

  const draw = () => {
    const dy = Math.round(bodyDy);
    const la = Math.round(legA);
    const lb = Math.round(legB);
    // 尾巴
    PX(0, 4 + dy, 1, 2, cfg.tail);
    PX1(0, 3 + dy, cfg.tail);
    // 后腿
    PX(3 + la, 8 + dy, 2, 3, cfg.bodyShade);
    PX(5 + lb, 8 + dy, 2, 3, cfg.bodyShade);
    // 躯干
    PX(2, 3 + dy, 11, 5, cfg.body);
    PX(8, 3 + dy, 5, 5, cfg.bodyShade);
    PX(2, 3 + dy, 11, 1, cfg.bodyDark);
    if (cfg.hunch) PX(6, 2 + dy, 3, 1, cfg.bodyDark);
    // 前腿
    PX(9 + la, 8 + dy, 2, 3, cfg.body);
    PX(11 + lb, 8 + dy, 2, 3, cfg.body);
    // 头
    const hx = 12 + Math.round(headDx) + Math.round(lean);
    PX(hx, 2 + dy, 4, 4, cfg.head);
    PX(hx + 3, 2 + dy, 1, 4, cfg.headShade);
    PX1(hx + 1, 3 + dy, cfg.eye);
    PX1(hx + 3, 4 + dy, PAL.outline); // 鼻
    PX(hx, 5 + dy, 4, 1, cfg.bodyDark); // 颌
    // 特征
    switch (cfg.feature) {
      case "tusks":
        PX1(hx, 5 + dy, cfg.accent);
        PX1(hx + 3, 5 + dy, cfg.accent);
        break;
      case "horns":
        PX1(hx + 3, 1 + dy, cfg.accent);
        PX1(hx + 2, 0 + dy, cfg.accent);
        break;
      case "mandibles":
        PX(hx, 6 + dy, 1, 1, cfg.accent);
        PX(hx + 3, 6 + dy, 1, 1, cfg.accent);
        break;
      case "ears":
        PX1(hx, 1 + dy, cfg.bodyDark);
        PX1(hx + 3, 1 + dy, cfg.bodyDark);
        break;
    }
  };

  withFacing(ctx, o.facing, BST_W, () => {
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

function drawBeastDead(ctx: Ctx, o: EnemyDrawOpts, cfg: BeastCfg): void {
  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const draw = () => {
    PX(1, 9, 13, 2, cfg.body);
    PX(1, 9, 13, 1, cfg.bodyShade);
    PX(13, 9, 3, 2, cfg.head);
    PX1(14, 10, PAL.outline);
    PX(0, 10, 2, 1, cfg.tail);
  };
  withFacing(ctx, o.facing, BST_W, () => {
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

// ===== 27 个精灵配置 =====
// graveyard 骨色系
const SKELETON: BipCfg = {
  head: PAL.bone, headShade: PAL.boneShadow, headDark: PAL.boneDark,
  body: PAL.boneShadow, bodyShade: PAL.boneDark, bodyDark: PAL.outline,
  leg: PAL.boneShadow, boot: PAL.boneDark,
  eye: PAL.outline, accent: PAL.boneDark, weapon: "sword", blade: PAL.blade,
  glow: PAL.ghoulGlow, skull: true, ribs: true,
};
const SKELETON_GUARD: BipCfg = {
  head: PAL.bone, headShade: PAL.boneShadow, headDark: PAL.boneDark,
  body: PAL.armorMid, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
  leg: PAL.armorMid, boot: PAL.armorDark,
  eye: PAL.outline, accent: PAL.gold, weapon: "sword", blade: PAL.blade,
  glow: PAL.boneShadow, skull: true, shield: true,
};
const ZOMBIE: BipCfg = {
  head: PAL.boneShadow, headShade: PAL.boneDark, headDark: PAL.outline,
  body: PAL.boneShadow, bodyShade: PAL.boneDark, bodyDark: PAL.outline,
  leg: PAL.boneShadow, boot: PAL.boneDark,
  eye: PAL.ghoulGlow, accent: PAL.boneDark, weapon: "claw", blade: PAL.blade,
  glow: PAL.ghoulGlow, hunched: true,
};
const GHOUL: BipCfg = {
  head: PAL.boneDark, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.ghoulGlow, accent: PAL.ghoulGlow, weapon: "claw", blade: PAL.blade,
  glow: PAL.ghoulGlow, hunched: true,
};
// frost 亡灵骑士
const DEATH_KNIGHT: BipCfg = {
  head: PAL.armorDark, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.visorGlow, accent: PAL.visorGlow, weapon: "sword", blade: PAL.blade,
  glow: PAL.visorGlow, cape: PAL.armorMid, capeDark: PAL.outline,
};
// void 暗影刺客
const SHADOW_ASSASSIN: BipCfg = {
  head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.visorGlow, accent: PAL.dust, weapon: "dagger", blade: PAL.blade,
  glow: PAL.visorGlow, hood: PAL.outline,
};
// throne 腐尸战士
const ROT_WARRIOR: BipCfg = {
  head: PAL.boneShadow, headShade: PAL.boneDark, headDark: PAL.outline,
  body: PAL.boneShadow, bodyShade: PAL.boneDark, bodyDark: PAL.outline,
  leg: PAL.boneShadow, boot: PAL.boneDark,
  eye: PAL.ghoulGlow, accent: PAL.blood, weapon: "club", blade: PAL.blade,
  glow: PAL.ghoulGlow, hunched: true,
};
const SKELETON_ARCHER: BipCfg = {
  ...SKELETON, weapon: "bow", quiver: true, glow: PAL.boneDark,
};
// ranged 施法者
const NECROMANCER: BipCfg = {
  head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.ghoulGlow, accent: PAL.boneDark, weapon: "staff", blade: PAL.blade,
  glow: PAL.ghoulGlow, hood: PAL.outline,
};
const POISON_WITCH: BipCfg = {
  head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.ghoulGlow, accent: PAL.ghoulGlow, weapon: "staff", blade: PAL.blade,
  glow: PAL.ghoulGlow, hood: PAL.armorDark,
};
const FROST_SHAMAN: BipCfg = {
  head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorMid, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
  leg: PAL.armorMid, boot: PAL.armorDark,
  eye: PAL.visorGlow, accent: PAL.visorGlow, weapon: "staff", blade: PAL.blade,
  glow: PAL.visorGlow, hood: PAL.armorMid,
};
const SHADOW_WARLOCK: BipCfg = {
  head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.dust, accent: PAL.dust, weapon: "staff", blade: PAL.blade,
  glow: PAL.dust, hood: PAL.outline,
};
const BONE_MAGE: BipCfg = {
  head: PAL.bone, headShade: PAL.boneShadow, headDark: PAL.boneDark,
  body: PAL.boneShadow, bodyShade: PAL.boneDark, bodyDark: PAL.outline,
  leg: PAL.boneShadow, boot: PAL.boneDark,
  eye: PAL.outline, accent: PAL.dust, weapon: "staff", blade: PAL.blade,
  glow: PAL.dust, skull: true, hood: PAL.armorDark, ribs: true,
};

// 坦克
const SKELETON_HEAVY: TankCfg = {
  head: PAL.bone, headShade: PAL.boneShadow, headDark: PAL.boneDark,
  body: PAL.armorMid, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
  leg: PAL.armorMid, boot: PAL.armorDark,
  eye: PAL.outline, accent: PAL.gold, weapon: "club", blade: PAL.blade,
  glow: PAL.boneShadow, skull: true, shield: true,
};
const FROST_WARDEN: TankCfg = {
  head: PAL.armorLight, headShade: PAL.armorMid, headDark: PAL.armorDark,
  body: PAL.armorMid, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
  leg: PAL.armorMid, boot: PAL.armorDark,
  eye: PAL.visorGlow, accent: PAL.visorGlow, weapon: "sword", blade: PAL.blade,
  glow: PAL.visorGlow, shield: true,
};
const STONE_COLOSSUS: TankCfg = {
  head: PAL.pillar, headShade: PAL.castleMid, headDark: PAL.outline,
  body: PAL.pillar, bodyShade: PAL.castleMid, bodyDark: PAL.outline,
  leg: PAL.pillar, boot: PAL.outline,
  eye: PAL.torchCore, accent: PAL.pillarLight, weapon: "club", blade: PAL.blade,
  glow: PAL.torchCore, rocky: true,
};
const SHADOW_KNIGHT: TankCfg = {
  head: PAL.armorDark, headShade: PAL.outline, headDark: PAL.outline,
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  leg: PAL.armorDark, boot: PAL.outline,
  eye: PAL.visorGlow, accent: PAL.dust, weapon: "sword", blade: PAL.blade,
  glow: PAL.visorGlow,
};

// 飞行
const BAT: FlyCfg = {
  body: PAL.outline, bodyShade: PAL.armorDark, wing: PAL.armorDark,
  eye: PAL.blood, accent: PAL.armorDark,
};
const RAVEN: FlyCfg = {
  body: PAL.outline, bodyShade: PAL.armorDark, wing: PAL.armorDark,
  eye: PAL.visorGlow, accent: PAL.gold, beak: true,
};
const BEE: FlyCfg = {
  body: PAL.gold, bodyShade: PAL.leather, wing: PAL.white,
  eye: PAL.outline, accent: PAL.gold, stripe: true,
};
const ICE_WISP: FlyCfg = {
  body: PAL.visorGlow, bodyShade: PAL.moonGlow, wing: PAL.white,
  eye: PAL.white, accent: PAL.visorGlow, orb: true,
};
const SHADOW_BAT: FlyCfg = {
  body: PAL.armorDark, bodyShade: PAL.outline, wing: PAL.outline,
  eye: PAL.visorGlow, accent: PAL.dust,
};

// 野兽
const BOAR: BeastCfg = {
  body: PAL.leather, bodyShade: PAL.boneDark, bodyDark: PAL.outline,
  head: PAL.leather, headShade: PAL.boneDark, eye: PAL.outline,
  accent: PAL.bone, feature: "tusks", tail: PAL.leather, hunch: true,
};
const SWAMP_CRAWLER: BeastCfg = {
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  head: PAL.armorDark, headShade: PAL.outline, eye: PAL.ghoulGlow,
  accent: PAL.ghoulGlow, feature: "mandibles", tail: PAL.outline,
};
const FROST_WOLF: BeastCfg = {
  body: PAL.armorLight, bodyShade: PAL.armorMid, bodyDark: PAL.armorDark,
  head: PAL.armorLight, headShade: PAL.armorMid, eye: PAL.visorGlow,
  accent: PAL.visorGlow, feature: "ears", tail: PAL.armorLight,
};
const SHADOW_PANTHER: BeastCfg = {
  body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
  head: PAL.armorDark, headShade: PAL.outline, eye: PAL.visorGlow,
  accent: PAL.dust, feature: "ears", tail: PAL.outline,
};
const MAGMA_BEAST: BeastCfg = {
  body: PAL.blood, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
  head: PAL.torchFire, headShade: PAL.blood, eye: PAL.torchCore,
  accent: PAL.torchCore, feature: "horns", tail: PAL.torchFire, hunch: true,
};

const BIPED_MAP: Record<string, BipCfg> = {
  skeleton: SKELETON,
  skeleton_guard: SKELETON_GUARD,
  zombie: ZOMBIE,
  ghoul: GHOUL,
  death_knight: DEATH_KNIGHT,
  shadow_assassin: SHADOW_ASSASSIN,
  rot_warrior: ROT_WARRIOR,
  skeleton_archer: SKELETON_ARCHER,
  necromancer: NECROMANCER,
  poison_witch: POISON_WITCH,
  frost_shaman: FROST_SHAMAN,
  shadow_warlock: SHADOW_WARLOCK,
  bone_mage: BONE_MAGE,
};

const TANK_MAP: Record<string, TankCfg> = {
  skeleton_heavy: SKELETON_HEAVY,
  frost_warden: FROST_WARDEN,
  stone_colossus: STONE_COLOSSUS,
  shadow_knight: SHADOW_KNIGHT,
};

const FLY_MAP: Record<string, FlyCfg> = {
  bat: BAT,
  raven: RAVEN,
  bee: BEE,
  ice_wisp: ICE_WISP,
  shadow_bat: SHADOW_BAT,
};

const BEAST_MAP: Record<string, BeastCfg> = {
  boar: BOAR,
  swamp_crawler: SWAMP_CRAWLER,
  frost_wolf: FROST_WOLF,
  shadow_panther: SHADOW_PANTHER,
  magma_beast: MAGMA_BEAST,
};

/** 按精灵 id 分发绘制 */
export function drawEnemy(ctx: Ctx, spriteId: string, o: EnemyDrawOpts): void {
  if (BIPED_MAP[spriteId]) {
    drawBiped(ctx, o, BIPED_MAP[spriteId]);
    return;
  }
  if (TANK_MAP[spriteId]) {
    drawTank(ctx, o, TANK_MAP[spriteId]);
    return;
  }
  if (FLY_MAP[spriteId]) {
    drawFlyer(ctx, o, FLY_MAP[spriteId]);
    return;
  }
  if (BEAST_MAP[spriteId]) {
    drawBeast(ctx, o, BEAST_MAP[spriteId]);
    return;
  }
  // 未知 id 退化为骷髅
  drawBiped(ctx, o, SKELETON);
}

export {
  BIP_W as ENEMY_BIP_W, BIP_H as ENEMY_BIP_H,
  TANK_W as ENEMY_TANK_W, TANK_H as ENEMY_TANK_H,
  FLY_W as ENEMY_FLY_W, FLY_H as ENEMY_FLY_H,
  BST_W as ENEMY_BST_W, BST_H as ENEMY_BST_H,
};
