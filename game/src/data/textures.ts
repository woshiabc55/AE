// 程序化墙/地板/天花板纹理定义 —— 用 painter 函数绘制到 size×size 画布
import { RNG } from "@/utils/rng";

export type TexturePainter = (
  ctx: CanvasRenderingContext2D,
  size: number,
  rng: RNG,
) => void;

/** 像素方块辅助 */
function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// 1 · 混凝土砖墙（军绿灰）
const concrete: TexturePainter = (ctx, s, rng) => {
  px(ctx, 0, 0, s, s, "#2a3026");
  // 砖块网格
  const bh = s / 4;
  for (let row = 0; row < 4; row++) {
    const off = row % 2 === 0 ? 0 : s / 4;
    const y = row * bh;
    for (let col = -1; col < 4; col++) {
      const x = col * (s / 2) + off;
      const shade = 0.85 + rng.next() * 0.3;
      px(ctx, x + 1, y + 1, s / 2 - 2, bh - 2, mul("#3a4234", shade));
    }
    // 砖缝
    px(ctx, 0, y, s, 1, "#1a1f17");
  }
  // 斑点
  for (let i = 0; i < 14; i++) {
    px(ctx, rng.nextInt(0, s), rng.nextInt(0, s), 1, 1, rng.chance(0.5) ? "#1a1f17" : "#4a5240");
  }
};

// 2 · 钢制门（带观察窗与铆钉）
const metalDoor: TexturePainter = (ctx, s, rng) => {
  px(ctx, 0, 0, s, s, "#3a3f3a");
  px(ctx, 1, 1, s - 2, s - 2, "#4a504a");
  // 纵向加强筋
  px(ctx, s * 0.25, 1, 2, s - 2, "#2a2f2a");
  px(ctx, s * 0.75 - 2, 1, 2, s - 2, "#2a2f2a");
  // 观察窗
  px(ctx, s * 0.35, s * 0.15, s * 0.3, s * 0.2, "#0a0f0a");
  px(ctx, s * 0.35, s * 0.15, s * 0.3, 1, "#1a1f1a");
  // 铆钉
  const rivets = [
    [0.12, 0.12],
    [0.88, 0.12],
    [0.12, 0.88],
    [0.88, 0.88],
  ];
  for (const [rx, ry] of rivets) {
    px(ctx, s * rx - 1, s * ry - 1, 2, 2, "#6a706a");
    px(ctx, s * rx, s * ry, 1, 1, "#2a2f2a");
  }
  // 划痕
  for (let i = 0; i < 5; i++) {
    px(ctx, rng.nextInt(2, s - 2), rng.nextInt(2, s - 2), 2, 1, "#2a2f2a");
  }
};

// 3 · 沙袋墙（沙黄）
const sandbag: TexturePainter = (ctx, s, rng) => {
  px(ctx, 0, 0, s, s, "#3a3220");
  const rows = 4;
  const bh = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 === 0 ? 0 : s / 4;
    for (let c = -1; c < 4; c++) {
      const x = c * (s / 2) + off + 1;
      const y = r * bh + 1;
      const w = s / 2 - 2;
      const h = bh - 2;
      const sh = 0.8 + rng.next() * 0.4;
      px(ctx, x, y, w, h, mul("#6b5a32", sh));
      // 沙袋缝合线
      px(ctx, x + w / 2, y, 1, h, mul("#3a3220", sh));
      px(ctx, x, y + h / 2, w, 1, mul("#3a3220", sh));
    }
  }
};

// 4 · 科技面板（带警示条纹）
const techPanel: TexturePainter = (ctx, s, rng) => {
  px(ctx, 0, 0, s, s, "#26302a");
  px(ctx, 1, 1, s - 2, s - 2, "#2f3a32");
  // 黄黑警示条
  for (let i = 0; i < s; i += 4) {
    px(ctx, i, s * 0.45, 2, s * 0.1, "#ffb000");
    px(ctx, i + 2, s * 0.45, 2, s * 0.1, "#1a1f17");
  }
  // 顶部标签
  px(ctx, s * 0.2, s * 0.12, s * 0.6, s * 0.12, "#0d0f0c");
  px(ctx, s * 0.25, s * 0.16, 1, s * 0.04, "#3dd23a");
  px(ctx, s * 0.3, s * 0.16, 1, s * 0.04, "#3dd23a");
  // 螺丝
  px(ctx, 2, 2, 2, 2, "#5a605a");
  px(ctx, s - 4, 2, 2, 2, "#5a605a");
  px(ctx, 2, s - 4, 2, 2, "#5a605a");
  px(ctx, s - 4, s - 4, 2, 2, "#5a605a");
};

// 5 · 木箱（弹药物资）
const crate: TexturePainter = (ctx, s, rng) => {
  px(ctx, 0, 0, s, s, "#4a3a20");
  px(ctx, 1, 1, s - 2, s - 2, "#5a4a2a");
  // 边框
  px(ctx, 0, 0, s, 1, "#2a2010");
  px(ctx, 0, s - 1, s, 1, "#2a2010");
  px(ctx, 0, 0, 1, s, "#2a2010");
  px(ctx, s - 1, 0, 1, s, "#2a2010");
  // X 加固
  ctx.strokeStyle = "#3a2a18";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1, 1);
  ctx.lineTo(s - 1, s - 1);
  ctx.moveTo(s - 1, 1);
  ctx.lineTo(1, s - 1);
  ctx.stroke();
  // 铆钉
  px(ctx, 2, 2, 2, 2, "#7a6a3a");
  px(ctx, s - 4, 2, 2, 2, "#7a6a3a");
  px(ctx, 2, s - 4, 2, 2, "#7a6a3a");
  px(ctx, s - 4, s - 4, 2, 2, "#7a6a3a");
};

// 6 · 生锈铁丝网围栏（半透视为实体墙）
const fence: TexturePainter = (ctx, s, rng) => {
  px(ctx, 0, 0, s, s, "#1a1f17");
  // 网格
  ctx.strokeStyle = "#4a4030";
  ctx.lineWidth = 1;
  for (let i = 0; i <= s; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
  }
  // 锈点
  for (let i = 0; i < 8; i++) {
    px(ctx, rng.nextInt(0, s), rng.nextInt(0, s), 1, 1, "#7a4a2a");
  }
};

/** 墙纹理表：索引 = 网格 tile 值 - 1 */
export const WALL_TEXTURES: TexturePainter[] = [
  concrete,
  metalDoor,
  sandbag,
  techPanel,
  crate,
  fence,
];

/** 天花板/地板颜色（渐变两端） */
export const FLOOR_COLORS = { top: "#0e120c", bottom: "#2a3024" };
export const CEIL_COLORS = { top: "#05070a", bottom: "#161a14" };

/** 颜色乘法（简易明暗） */
function mul(hex: string, f: number): string {
  const h = hex.replace("#", "");
  const r = Math.min(255, parseInt(h.slice(0, 2), 16) * f) | 0;
  const g = Math.min(255, parseInt(h.slice(2, 4), 16) * f) | 0;
  const b = Math.min(255, parseInt(h.slice(4, 6), 16) * f) | 0;
  return `rgb(${r},${g},${b})`;
}
