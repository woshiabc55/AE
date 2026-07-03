// 程序化精灵定义 —— 敌人 / 拾取物 / 第一人称武器视图
// 全部用 painter 函数绘制到给定尺寸画布，由 TextureAtlas 调用构建
import type { EnemyType, PickupType, WeaponId } from "@/types";

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

export type EnemyFrame = "walk0" | "walk1" | "dead" | "hurt";

/** 敌人配色（按类型） */
const ENEMY_COLORS: Record<
  EnemyType,
  { uniform: string; uniformDark: string; skin: string; helmet: string; gun: string }
> = {
  grunt: {
    uniform: "#4a5a3a",
    uniformDark: "#2f3a24",
    skin: "#b08850",
    helmet: "#3a4a2a",
    gun: "#1a1a1a",
  },
  rifleman: {
    uniform: "#3a3f3a",
    uniformDark: "#222622",
    skin: "#a07840",
    helmet: "#2a2f2a",
    gun: "#0d0d0d",
  },
  shotgunner: {
    uniform: "#5a4a2a",
    uniformDark: "#3a2f1a",
    skin: "#c09860",
    helmet: "#3a2f1a",
    gun: "#2a1a0a",
  },
};

/** 绘制士兵精灵到 w×h 画布 */
export function drawSoldier(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: EnemyType,
  frame: EnemyFrame,
  hurt: boolean,
) {
  const c = ENEMY_COLORS[type];
  ctx.clearRect(0, 0, w, h);
  // 透明背景
  if (frame === "dead") {
    drawSoldierDead(ctx, w, h, c);
    return;
  }

  const unit = w / 24; // 基准像素
  const U = (n: number) => Math.round(n * unit);
  const legSwap = frame === "walk1";

  // 阴影
  px(ctx, U(5), U(33), U(14), U(2), "rgba(0,0,0,0.35)");

  // 腿
  const legY = U(24);
  const legH = U(9);
  const legColor = hurt ? "#ff8888" : c.uniformDark;
  if (legSwap) {
    px(ctx, U(7), legY, U(4), legH, legColor);
    px(ctx, U(13), legY + U(2), U(4), legH - U(2), legColor);
  } else {
    px(ctx, U(7), legY + U(2), U(4), legH - U(2), legColor);
    px(ctx, U(13), legY, U(4), legH, legColor);
  }
  // 靴子
  px(ctx, U(7), U(32), U(4), U(2), "#1a1a1a");
  px(ctx, U(13), U(32), U(4), U(2), "#1a1a1a");

  // 躯干
  const bodyColor = hurt ? "#ff7070" : c.uniform;
  px(ctx, U(6), U(14), U(12), U(11), bodyColor);
  px(ctx, U(6), U(14), U(12), U(1), c.uniformDark); // 肩
  // 战术背心
  px(ctx, U(8), U(16), U(8), U(7), hurt ? "#aa3030" : c.uniformDark);
  px(ctx, U(10), U(17), U(1), U(1), "#3dd23a"); // 指示灯
  // 腰带
  px(ctx, U(6), U(24), U(12), U(1), "#1a1a1a");

  // 手臂 + 枪
  const armColor = hurt ? "#ff8888" : c.uniform;
  px(ctx, U(4), U(15), U(3), U(7), armColor); // 左臂
  px(ctx, U(17), U(15), U(3), U(7), armColor); // 右臂
  // 枪（横置胸前）
  const gunColor = hurt ? "#aa5050" : c.gun;
  px(ctx, U(5), U(18), U(14), U(2), gunColor);
  px(ctx, U(4), U(18), U(2), U(3), gunColor); // 枪口

  // 头
  const skin = hurt ? "#ffaaaa" : c.skin;
  px(ctx, U(9), U(7), U(6), U(6), skin);
  // 头盔
  px(ctx, U(8), U(5), U(8), U(3), hurt ? "#cc4040" : c.helmet);
  px(ctx, U(8), U(7), U(1), U(3), hurt ? "#cc4040" : c.helmet);
  px(ctx, U(15), U(7), U(1), U(3), hurt ? "#cc4040" : c.helmet);
  // 脸部细节
  px(ctx, U(10), U(9), U(1), U(1), "#000"); // 眼
  px(ctx, U(13), U(9), U(1), U(1), "#000");
  px(ctx, U(11), U(11), U(2), U(1), "#5a3a1a"); // 嘴
}

function drawSoldierDead(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  c: { uniform: string; uniformDark: string; skin: string; helmet: string; gun: string },
) {
  const unit = w / 24;
  const U = (n: number) => Math.round(n * unit);
  // 倒地：横向躯干
  px(ctx, U(2), U(30), U(20), U(3), "rgba(0,0,0,0.35)");
  px(ctx, U(3), U(26), U(16), U(5), c.uniformDark);
  px(ctx, U(3), U(26), U(16), U(1), c.uniform);
  // 头
  px(ctx, U(1), U(26), U(3), U(4), c.skin);
  px(ctx, U(1), U(25), U(3), U(1), c.helmet);
  // 腿
  px(ctx, U(19), U(27), U(4), U(3), c.uniformDark);
  // 血迹
  px(ctx, U(2), U(31), U(3), U(1), "#6a0d0d");
  px(ctx, U(5), U(32), U(2), U(1), "#6a0d0d");
}

/** 拾取物绘制 */
export function drawPickup(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: PickupType,
) {
  ctx.clearRect(0, 0, w, h);
  const U = w / 16;
  const u = (n: number) => Math.round(n * U);
  // 阴影
  px(ctx, u(3), u(14), u(10), u(1), "rgba(0,0,0,0.35)");

  if (type === "ammo") {
    // 弹药箱
    px(ctx, u(3), u(4), u(10), u(9), "#3a2f1a");
    px(ctx, u(3), u(4), u(10), u(1), "#5a4a2a");
    px(ctx, u(4), u(5), u(8), u(7), "#5a4a2a");
    px(ctx, u(5), u(6), u(6), u(2), "#ffb000"); // 标签
    // 弹丸
    px(ctx, u(5), u(9), u(1), u(2), "#ffb000");
    px(ctx, u(7), u(9), u(1), u(2), "#ffb000");
    px(ctx, u(9), u(9), u(1), u(2), "#ffb000");
  } else if (type === "med") {
    // 医疗包（白底红十字）
    px(ctx, u(3), u(4), u(10), u(9), "#e8e8d8");
    px(ctx, u(3), u(4), u(10), u(1), "#aaaa9a");
    px(ctx, u(4), u(5), u(8), u(7), "#ffffff");
    // 红十字
    px(ctx, u(7), u(6), u(2), u(5), "#ff3b3b");
    px(ctx, u(5), u(8), u(6), u(1), "#ff3b3b");
  } else {
    // 护甲片（蓝色背心）
    px(ctx, u(3), u(4), u(10), u(9), "#1a3a5a");
    px(ctx, u(4), u(5), u(8), u(7), "#3aa6ff");
    px(ctx, u(4), u(5), u(8), u(1), "#7ad0ff");
    px(ctx, u(7), u(6), u(2), u(6), "#1a3a5a"); // 拉链
    px(ctx, u(5), u(7), u(2), u(2), "#7ad0ff");
    px(ctx, u(9), u(7), u(2), u(2), "#7ad0ff");
  }
}

export type WeaponAnim = "idle" | "fire" | "reload";

/** 第一人称武器视图绘制（画在 w×h 画布底部居中） */
export function drawWeaponView(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weapon: WeaponId,
  anim: WeaponAnim,
  recoil: number,
) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const baseY = h - 4 + recoil;

  if (weapon === "pistol") {
    // 手枪
    px(ctx, cx - 14, baseY - 22, 28, 10, "#2a2a2a"); // 滑套
    px(ctx, cx - 14, baseY - 22, 28, 2, "#4a4a4a");
    px(ctx, cx - 6, baseY - 12, 12, 10, "#1a1a1a"); // 握把
    px(ctx, cx + 2, baseY - 16, 4, 6, "#3a3a3a"); // 扳机护圈
    px(ctx, cx - 12, baseY - 18, 2, 2, "#5a5a5a"); // 照门
    if (anim === "fire") drawMuzzleFlash(ctx, cx + 16, baseY - 16);
  } else if (weapon === "rifle") {
    // 步枪
    px(ctx, cx - 30, baseY - 14, 60, 6, "#2a2a2a"); // 枪身
    px(ctx, cx - 30, baseY - 14, 60, 1, "#4a4a4a");
    px(ctx, cx + 24, baseY - 16, 12, 4, "#1a1a1a"); // 枪管
    px(ctx, cx - 18, baseY - 8, 8, 12, "#1a1a1a"); // 弹匣
    px(ctx, cx - 6, baseY - 8, 10, 12, "#2a2010"); // 握把
    px(ctx, cx - 34, baseY - 12, 6, 3, "#1a1a1a"); // 枪托
    px(ctx, cx - 8, baseY - 18, 4, 4, "#3a3a3a"); // 瞄具
    if (anim === "fire") drawMuzzleFlash(ctx, cx + 38, baseY - 14);
  } else {
    // 霰弹枪
    px(ctx, cx - 26, baseY - 16, 50, 8, "#3a2a1a"); // 木质枪身
    px(ctx, cx - 26, baseY - 16, 50, 1, "#5a3a1a");
    px(ctx, cx + 22, baseY - 18, 14, 5, "#2a2a2a"); // 双枪管
    px(ctx, cx + 22, baseY - 12, 14, 3, "#1a1a1a");
    px(ctx, cx - 4, baseY - 8, 10, 12, "#3a2a1a"); // 握把
    px(ctx, cx - 24, baseY - 10, 8, 3, "#2a2010"); // 枪托
    if (anim === "fire") {
      drawMuzzleFlash(ctx, cx + 38, baseY - 16);
      drawMuzzleFlash(ctx, cx + 38, baseY - 12);
    }
  }
}

function drawMuzzleFlash(ctx: CanvasRenderingContext2D, x: number, y: number) {
  px(ctx, x, y - 3, 2, 6, "#fff5a0");
  px(ctx, x + 2, y - 5, 4, 10, "#ffd23a");
  px(ctx, x + 4, y - 2, 4, 4, "#ffb000");
  px(ctx, x + 6, y - 1, 2, 2, "#ff7b00");
}
