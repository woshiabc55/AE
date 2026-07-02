// 像素骑士 II：Boss 像素精灵
// 按 bossId 分发：drawBoss(ctx, bossDefId, opts)。
// 覆盖 8 个 Boss：kael 骸骨将军持巨剑、bilefang 沼泽巨魔腐绿大肚、veyra 霜誓骑士冰甲、
// pyroth 熔岩领主、shade 影刃、morgrim 永夜法师紫袍、voidheart 虚空之心、doombringer 末日使者。
// 多阶段差异（phase≥2 红眼+狂暴光晕）、死亡坍塌动画（deadTime 驱动旋转下沉+淡出）。
// 统一精灵块 24×44 grid。配色取自 PAL + boss themeColor 光晕。原点左上，脚下底部。

import { PIXEL as P, PAL } from "../data/config";
import { pxRect, px, thickLine, withFacing, withTransform } from "./pixelArt";

type Ctx = CanvasRenderingContext2D;

export type BossState = "idle" | "run" | "attack" | "cast" | "hurt" | "dead";

export interface BossDrawOpts {
  state: BossState;
  t: number;
  phase: number; // 1-based 阶段
  attackProgress: number;
  flash: number;
  facing: 1 | -1;
  dead: boolean;
  deadTime: number;
  themeColor: string;
}

const GW = 24;
const GH = 44;
const BLOCK_W = GW * P;
const BLOCK_H = GH * P;

interface BossCfg {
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
  glow: string;
  weapon: "greatsword" | "club" | "staff" | "claws" | "orb" | "wings";
  blade: string;
  cape?: string;
  capeDark?: string;
}

const CFGS: Record<string, BossCfg> = {
  kael: {
    head: PAL.bone, headShade: PAL.boneShadow, headDark: PAL.boneDark,
    body: PAL.armorMid, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
    leg: PAL.armorMid, boot: PAL.armorDark,
    eye: PAL.boneDark, accent: PAL.gold, glow: PAL.ghoulGlow,
    weapon: "greatsword", blade: PAL.blade, cape: PAL.armorMid, capeDark: PAL.outline,
  },
  bilefang: {
    head: PAL.boneShadow, headShade: PAL.boneDark, headDark: PAL.outline,
    body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
    leg: PAL.boneShadow, boot: PAL.boneDark,
    eye: PAL.ghoulGlow, accent: PAL.ghoulGlow, glow: PAL.ghoulGlow,
    weapon: "club", blade: PAL.blade,
  },
  veyra: {
    head: PAL.armorLight, headShade: PAL.armorMid, headDark: PAL.armorDark,
    body: PAL.armorMid, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
    leg: PAL.armorMid, boot: PAL.armorDark,
    eye: PAL.visorGlow, accent: PAL.visorGlow, glow: PAL.visorGlow,
    weapon: "greatsword", blade: PAL.blade, cape: PAL.armorDark, capeDark: PAL.outline,
  },
  pyroth: {
    head: PAL.torchFire, headShade: PAL.blood, headDark: PAL.outline,
    body: PAL.blood, bodyShade: PAL.armorDark, bodyDark: PAL.outline,
    leg: PAL.armorDark, boot: PAL.outline,
    eye: PAL.torchCore, accent: PAL.torchCore, glow: PAL.torchFire,
    weapon: "club", blade: PAL.blade,
  },
  shade: {
    head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
    body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
    leg: PAL.armorDark, boot: PAL.outline,
    eye: PAL.visorGlow, accent: PAL.dust, glow: PAL.dust,
    weapon: "claws", blade: PAL.blade, cape: PAL.outline, capeDark: PAL.outline,
  },
  morgrim: {
    head: PAL.outline, headShade: PAL.outline, headDark: PAL.outline,
    body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
    leg: PAL.armorDark, boot: PAL.outline,
    eye: PAL.dust, accent: PAL.dust, glow: PAL.dust,
    weapon: "staff", blade: PAL.blade,
  },
  voidheart: {
    head: PAL.armorDark, headShade: PAL.outline, headDark: PAL.outline,
    body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
    leg: PAL.outline, boot: PAL.outline,
    eye: PAL.dust, accent: PAL.dust, glow: PAL.dust,
    weapon: "orb", blade: PAL.blade,
  },
  doombringer: {
    head: PAL.blood, headShade: PAL.armorDark, headDark: PAL.outline,
    body: PAL.armorDark, bodyShade: PAL.outline, bodyDark: PAL.outline,
    leg: PAL.armorDark, boot: PAL.outline,
    eye: PAL.torchCore, accent: PAL.torchFire, glow: PAL.torchFire,
    weapon: "wings", blade: PAL.blade,
  },
};

export function drawBoss(ctx: Ctx, bossDefId: string, o: BossDrawOpts): void {
  const cfg = CFGS[bossDefId] ?? CFGS.kael;
  drawBossFigure(ctx, o, cfg, bossDefId);
}

function drawBossFigure(ctx: Ctx, o: BossDrawOpts, cfg: BossCfg, bossId: string): void {
  const phaseEye = o.phase >= 2 ? PAL.blood : cfg.eye;
  const speed = 1 + (o.phase - 1) * 0.3;
  const breath = Math.sin(o.t * 2 * speed) * 0.6;

  // —— 姿态 ——
  let bodyDy = -breath;
  let legBX = 0;
  let legFX = 0;
  let legBD = 0;
  let legFD = 0;
  let wAng = -1.0;
  let lean = 0;
  let headDx = 0;
  let armRaise = 0;
  const melee = cfg.weapon === "greatsword" || cfg.weapon === "club" || cfg.weapon === "claws";

  if (o.dead) {
    drawBossDead(ctx, o, cfg, bossId, phaseEye);
    return;
  }
  if (o.state === "run") {
    const s = Math.sin(o.t * 6 * speed);
    bodyDy = -Math.abs(s) * 1.4;
    legBX = -s * 2;
    legFX = s * 2;
    legBD = Math.max(0, s) * 3;
    legFD = Math.max(0, -s) * 3;
    wAng = melee ? -0.9 + s * 0.1 : -1.1;
  } else if (o.state === "attack") {
    const p = o.attackProgress;
    if (melee) {
      if (p < 0.4) wAng = -0.8 + (p / 0.4) * -0.9;
      else wAng = -1.7 + ((p - 0.4) / 0.6) * 2.6;
      lean = 0.8;
      headDx = 0.4;
    } else {
      armRaise = -2;
      lean = 0.3;
    }
  } else if (o.state === "cast") {
    armRaise = -2.5;
    bodyDy = -breath - 1;
  } else if (o.state === "hurt") {
    lean = -1.5;
    wAng = 0.4;
  }

  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, T(c));

  const drawWeapon = (hx: number, hy: number) => {
    const sx = hx * P;
    const sy = hy * P;
    switch (cfg.weapon) {
      case "greatsword": {
        const len = 16;
        const ex = sx + Math.cos(wAng) * len * P;
        const ey = sy + Math.sin(wAng) * len * P;
        TL(sx, sy, sx + Math.cos(wAng + Math.PI) * 3 * P, sy + Math.sin(wAng + Math.PI) * 3 * P, 3 * P, PAL.leather);
        const gx2 = -Math.sin(wAng);
        const gy2 = Math.cos(wAng);
        TL(sx + gx2 * 2.5 * P, sy + gy2 * 2.5 * P, sx - gx2 * 2.5 * P, sy - gy2 * 2.5 * P, 2 * P, cfg.accent);
        TL(sx, sy, ex, ey, 4 * P, cfg.blade);
        TL(sx, sy, ex, ey, 2 * P, PAL.white);
        break;
      }
      case "club": {
        const len = 10;
        const ex = sx + Math.cos(wAng) * len * P;
        const ey = sy + Math.sin(wAng) * len * P;
        TL(sx, sy, ex, ey, 3 * P, PAL.leather);
        ctx.fillStyle = T(cfg.accent);
        ctx.fillRect(ex - 3 * P, ey - 3 * P, 6 * P, 6 * P);
        ctx.fillStyle = T(cfg.glow);
        ctx.fillRect(ex - 1 * P, ey - 1 * P, 2 * P, 2 * P);
        break;
      }
      case "staff": {
        const tipY = (hy - 12) * P;
        TL(sx, sy, sx, tipY, 3 * P, PAL.leather);
        const bright = o.state === "attack" || o.state === "cast" ? 1 : 0.5;
        ctx.fillStyle = T(cfg.glow);
        ctx.fillRect(sx - 3 * P, tipY - 3 * P, 6 * P, 6 * P);
        ctx.globalAlpha = 0.4 * bright;
        ctx.fillStyle = T(cfg.glow);
        ctx.beginPath();
        ctx.arc(sx, tipY, 7 * P, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
      case "claws": {
        // 双臂刀刃
        for (const off of [-2, 2]) {
          const ex = sx + Math.cos(wAng) * 8 * P;
          const ey = sy + Math.sin(wAng) * 8 * P + off * P;
          TL(sx, sy + off * P, ex, ey, 2 * P, cfg.blade);
        }
        break;
      }
      case "orb": {
        // voidheart 自身为光球，无手持武器
        break;
      }
      case "wings": {
        // doombringer 翅膀已在 detail 绘制
        // 持暗焰巨剑
        const len = 14;
        const ex = sx + Math.cos(wAng) * len * P;
        const ey = sy + Math.sin(wAng) * len * P;
        TL(sx, sy, ex, ey, 4 * P, cfg.blade);
        TL(sx, sy, ex, ey, 2 * P, cfg.glow);
        break;
      }
    }
  };

  const drawDetails = (dy: number) => {
    switch (bossId) {
      case "kael": // 骨冠王冠
        PX1(9, 2 + dy, PAL.gold);
        PX1(11, 1 + dy, PAL.gold);
        PX1(13, 2 + dy, PAL.gold);
        PX(10, 15 + dy, 4, 3, PAL.gold); // 胸甲徽
        break;
      case "bilefang": // 腐绿大肚
        PX(8, 18 + dy, 8, 7, PAL.ghoulGlow);
        PX(10, 20 + dy, 4, 3, PAL.boneDark);
        PX(9, 28 + dy, 6, 1, PAL.boneDark); // 腰布
        break;
      case "veyra": // 冰晶肩刺
        PX1(7, 11 + dy, PAL.visorGlow);
        PX1(16, 11 + dy, PAL.visorGlow);
        PX(10, 16 + dy, 4, 3, PAL.visorGlow); // 冰核
        break;
      case "pyroth": // 熔岩裂缝发光
        PX(9, 16 + dy, 6, 1, PAL.torchCore);
        PX(8, 21 + dy, 8, 1, PAL.torchFire);
        PX(10, 25 + dy, 4, 1, PAL.torchCore);
        PX1(7, 12 + dy, PAL.torchCore);
        PX1(17, 12 + dy, PAL.torchCore);
        break;
      case "shade": // 影刃兜帽 + 残影
        PX(8, 4 + dy, 8, 1, PAL.outline);
        if (o.phase >= 2) {
          ctx.globalAlpha = 0.3;
          PX(6, 12 + dy, 12, 16, PAL.dust);
          ctx.globalAlpha = 1;
        }
        break;
      case "morgrim": // 紫袍宽肩 + 兜帽
        PX(7, 11 + dy, 10, 18, PAL.dust);
        PX(7, 11 + dy, 1, 18, PAL.outline);
        PX(8, 4 + dy, 8, 2, PAL.outline);
        break;
      case "voidheart": // 虚空之心：核心 + 触须
        // 核心在 draw 中处理
        break;
      case "doombringer": {
        // 巨角 + 翅膀
        PX(8, 1 + dy, 2, 3, PAL.boneDark);
        PX(14, 1 + dy, 2, 3, PAL.boneDark);
        // 翅膀
        const wf = Math.sin(o.t * 4) * 2;
        TL(6 * P, (14 + dy) * P, 1 * P, (10 + dy + wf) * P, 3 * P, PAL.armorDark);
        TL(1 * P, (10 + dy + wf) * P, 3 * P, (18 + dy) * P, 3 * P, PAL.outline);
        TL(18 * P, (14 + dy) * P, 23 * P, (10 + dy + wf) * P, 3 * P, PAL.armorDark);
        TL(23 * P, (10 + dy + wf) * P, 21 * P, (18 + dy) * P, 3 * P, PAL.outline);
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

    // 狂暴光晕（phase≥2）
    if (o.phase >= 2) {
      ctx.globalAlpha = 0.18 + Math.sin(o.t * 6) * 0.06;
      ctx.fillStyle = T(o.themeColor);
      ctx.beginPath();
      ctx.arc(12 * P, 22 * P, 20 * P, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (bossId === "voidheart") {
      drawVoidheart(ctx, o, T, PX, PX1, TL);
      return;
    }

    // 披风/翅（后）
    if (cfg.cape) {
      PX(6, 12 + dy, 2, 16, cfg.capeDark!);
      PX(7, 12 + dy, 1, 16, cfg.cape);
    }
    // 后腿
    PX(7 + lbx, 29 + dy, 4, 12 - lbd, cfg.leg);
    PX(7 + lbx, 40 - lbd + dy, 4, 3, cfg.boot);
    // 前腿
    PX(13 + lfx, 29 + dy, 4, 12 - lfd, cfg.leg);
    PX(13 + lfx, 40 - lfd + dy, 4, 3, cfg.boot);
    // 躯干
    PX(7, 12 + dy, 11, 17, cfg.body);
    PX(14, 12 + dy, 4, 17, cfg.bodyShade);
    PX(7, 12 + dy, 1, 17, cfg.bodyDark);
    // 腰带
    PX(7, 28 + dy, 11, 1, cfg.accent);
    // 肩甲
    PX(5, 12 + dy, 2, 4, cfg.body);
    PX(17, 12 + dy, 2, 4, cfg.body);
    // 后臂
    PX(5, 13 + dy, 2, 9, cfg.bodyShade);
    // 前臂
    const armY = 13 + dy + Math.round(armRaise);
    PX(17, armY, 2, 8, cfg.body);
    PX(17, armY + 7, 2, 1, cfg.accent);
    // 细节（肚/徽/翼等）
    drawDetails(dy);
    // 头
    const hx = 9 + Math.round(headDx) + Math.round(lean);
    const hy = 4 + dy;
    PX(hx, hy, 7, 7, cfg.head);
    PX(hx + 5, hy, 2, 7, cfg.headShade);
    PX(hx + 1, hy + 3, 2, 1, PAL.outline);
    PX(hx + 4, hy + 3, 2, 1, PAL.outline);
    PX1(hx + 2, hy + 3, phaseEye);
    PX1(hx + 4, hy + 3, phaseEye);
    PX(hx, hy + 6, 7, 1, cfg.headDark);
    // 武器
    drawWeapon(18, armY + 7);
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

// voidheart：漂浮虚空之心 + 触须
function drawVoidheart(
  ctx: Ctx,
  o: BossDrawOpts,
  T: (c: string) => string,
  PX: (gx: number, gy: number, gw: number, gh: number, c: string) => void,
  PX1: (gx: number, gy: number, c: string) => void,
  TL: (x1: number, y1: number, x2: number, y2: number, w: number, c: string) => void,
): void {
  const bob = Math.sin(o.t * 2) * 1.5;
  const dy = Math.round(bob);
  const cx = 12 * P;
  const cy = (18 + dy) * P;
  const eyeC = o.phase >= 2 ? PAL.blood : PAL.dust;
  // 外辉光
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = T(o.themeColor);
  ctx.beginPath();
  ctx.arc(cx, cy, 16 * P, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = T(o.themeColor);
  ctx.beginPath();
  ctx.arc(cx, cy, 11 * P, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // 触须
  const tn = 6;
  for (let i = 0; i < tn; i++) {
    const a = (i / tn) * Math.PI * 2 + o.t;
    const len = 7 + Math.sin(o.t * 3 + i) * 2;
    TL(cx, cy, cx + Math.cos(a) * len * P, cy + Math.sin(a) * len * P, 1.5 * P, T(PAL.outline));
  }
  // 核心
  PX(9, 14 + dy, 6, 8, PAL.outline);
  PX(10, 15 + dy, 4, 6, PAL.armorDark);
  PX(11, 16 + dy, 2, 4, eyeC);
  PX1(12, 17 + dy, PAL.white);
  // 心形顶凹陷
  PX1(11, 14 + dy, PAL.outline);
  PX1(13, 14 + dy, PAL.outline);
  PX(12, 13 + dy, 1, 1, PAL.outline);
}

function drawBossDead(
  ctx: Ctx,
  o: BossDrawOpts,
  cfg: BossCfg,
  bossId: string,
  phaseEye: string,
): void {
  const k = Math.min(1, o.deadTime / 0.9);
  let tint: string | null = null;
  const T = (c: string) => tint ?? c;
  const PX = (gx: number, gy: number, gw: number, gh: number, c: string) =>
    pxRect(ctx, gx, gy, gw, gh, T(c));
  const PX1 = (gx: number, gy: number, c: string) => px(ctx, gx, gy, T(c));
  const TL = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) =>
    thickLine(ctx, x1, y1, x2, y2, w, T(c));

  const draw = () => {
    // 坍塌：横躺 + 下沉
    const sink = Math.round(k * 4);
    PX(2, 40 - sink, 18, 4, cfg.body);
    PX(2, 40 - sink, 18, 1, cfg.bodyShade);
    PX(20, 40 - sink, 4, 4, cfg.head);
    PX1(21, 42 - sink, phaseEye);
    PX1(23, 42 - sink, PAL.outline);
    PX(0, 43 - sink, 6, 1, cfg.bodyDark);
    if (cfg.weapon === "greatsword" || cfg.weapon === "wings") {
      TL(0, (38 - sink) * P, 10 * P, (38 - sink) * P, 3 * P, cfg.blade);
    }
    if (bossId === "voidheart") {
      // 虚空之心碎裂消散
      ctx.globalAlpha = 1 - k;
      PX(8, 36 - sink, 8, 6, PAL.outline);
      PX1(10, 38 - sink, PAL.dust);
      PX1(13, 38 - sink, PAL.dust);
      ctx.globalAlpha = 1;
    }
  };

  withFacing(ctx, o.facing, BLOCK_W, () => {
    ctx.globalAlpha = 1 - k * 0.5;
    draw();
    if (o.flash > 0) {
      ctx.globalAlpha = Math.min(1, o.flash * 3);
      tint = PAL.white;
      draw();
      tint = null;
    }
    ctx.globalAlpha = 1;
  });
}

export { BLOCK_W as BOSS_BLOCK_W, BLOCK_H as BOSS_BLOCK_H };
