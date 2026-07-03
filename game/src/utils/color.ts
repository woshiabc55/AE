// 像素调色板与明暗工具

/** 解析 #rrggbb 为 [r,g,b] */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** [r,g,b] 转 css 字符串 */
export function rgbStr(r: number, g: number, b: number): string {
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

/** 按亮度因子缩放颜色（0=黑，1=原色，>1 提亮） */
export function shade(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbStr(
    Math.min(255, r * factor),
    Math.min(255, g * factor),
    Math.min(255, b * factor),
  );
}

/** 距离衰减亮度（dist 越大越暗），maxView 为最远可见距离 */
export function distanceShade(dist: number, maxView: number): number {
  const t = 1 - dist / maxView;
  if (t <= 0) return 0.12;
  // 近处更亮，远处快速压暗
  return 0.12 + 0.88 * t * t;
}

/** 把 hex 与目标色混合，t=0 原 hex，t=1 目标色 */
export function mix(hex: string, target: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hex);
  const [r2, g2, b2] = hexToRgb(target);
  return rgbStr(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t,
  );
}

/** 军事战术主调色板 */
export const PALETTE = {
  black: "#0d0f0c",
  tacticalGreen: "#1a2417",
  darkGreen: "#111a0f",
  sand: "#3a3220",
  lightSand: "#6b5a32",
  amber: "#ffb000",
  red: "#ff3b3b",
  blood: "#8a1a1a",
  hudGreen: "#3dd23a",
  hudBlue: "#3aa6ff",
  hudYellow: "#ffd23a",
  white: "#e8e8d8",
  steel: "#4a5547",
  rust: "#7a4a2a",
} as const;
