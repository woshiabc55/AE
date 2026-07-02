// 像素艺术贴图：第二代扩展，更多贴图类型（破坏物、Boss、虚空生物、平民等）
import * as THREE from "three";
import type { EffectDef } from "@/content/skins";

export type SkinPalette = EffectDef["palette"];

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [cv, ctx];
}

export function makeGroundTexture(baseColor = "#0a0f0c"): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, S, S);
  const dark = "#06090a";
  const mid = "#10141a";
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(Math.random() * S);
    const y = Math.floor(Math.random() * S);
    ctx.fillStyle = Math.random() > 0.5 ? mid : dark;
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.fillStyle = "#1a2230";
  for (let i = 0; i < S; i += 8) {
    ctx.fillRect(i, 0, 1, S);
    ctx.fillRect(0, i, S, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(8, 8);
  return tex;
}

export function makeWallTexture(): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.fillStyle = "#1a1f2a";
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = "#141821";
  for (let y = 0; y < S; y += 8) {
    ctx.fillRect(0, y, S, 1);
    const off = (y / 8) % 2 === 0 ? 0 : 8;
    for (let x = off; x < S; x += 16) ctx.fillRect(x, y, 1, 8);
  }
  ctx.fillStyle = "#242a38";
  ctx.fillRect(0, 0, S, 1);
  ctx.fillStyle = "#0a0d14";
  ctx.fillRect(0, S - 1, S, 1);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#2a3142" : "#0c1018";
    ctx.fillRect(Math.floor(Math.random() * S), Math.floor(Math.random() * S), 1, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 士兵 billboard：朝相机的像素士兵，按阵营染色
export function makeSoldierSprite(faction: string, cls: string): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  // 阵营配色
  const palette = faction === "protocol" ? { uniform: "#2a4a8a", accent: "#3a8cff" }
    : faction === "heretic" ? { uniform: "#4a2a6a", accent: "#a64fff" }
    : faction === "void" ? { uniform: "#6a1a2a", accent: "#ff3b5c" }
    : { uniform: "#2a6a5a", accent: "#7fe8d4" }; // civic
  const armor = "#3a3f30";
  const skin = "#caa57a";
  const gun = "#15191a";
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  rect(13, 4, 6, 3, armor);
  rect(12, 6, 8, 2, armor);
  rect(14, 8, 4, 3, skin);
  rect(15, 9, 1, 1, "#0c0f0a");
  rect(11, 11, 10, 2, armor);
  rect(12, 13, 8, 7, palette.uniform);
  rect(12, 13, 8, 1, palette.accent);
  rect(15, 14, 2, 5, "#0c0f0a");
  rect(9, 13, 2, 6, palette.uniform);
  rect(21, 13, 2, 6, palette.uniform);
  rect(9, 19, 2, 1, skin);
  rect(21, 19, 2, 1, skin);
  rect(20, 15, 8, 2, gun);
  rect(26, 15, 2, 3, gun);
  rect(13, 20, 3, 7, "#1a1f18");
  rect(16, 20, 3, 7, "#1a1f18");
  const clsColor = cls === "recon" ? "#3a8cff" : cls === "support" ? "#ff8a3d" : cls === "medic" ? "#3dffc2" : cls === "engineer" ? "#ffd86b" : "#4fd6c2";
  rect(14, 16, 1, 1, clsColor);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 枪口火光（按特效配色）
export function makeMuzzleFlashWithEffect(effect: EffectDef): THREE.Texture {
  const S = 16;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, effect.muzzle.core);
  grad.addColorStop(0.4, effect.muzzle.mid);
  grad.addColorStop(1, effect.muzzle.glow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = effect.muzzle.core.replace(/[\d.]+\)$/, "1)");
  ctx.fillRect(7, 1, 2, 14);
  ctx.fillRect(1, 7, 14, 2);
  ctx.fillStyle = "#fff";
  ctx.fillRect(7, 7, 2, 2);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 命中粒子
export function makeSparkWithColor(color: string): THREE.Texture {
  const S = 8;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = "#fff";
  ctx.fillRect(1, 1, 6, 6);
  ctx.fillStyle = color;
  ctx.fillRect(2, 2, 4, 4);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 拾取物贴图：弹药/护甲/治疗/货币
export function makePickupTexture(type: "ammo" | "armor" | "heal" | "currency"): THREE.Texture {
  const S = 16;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  const colors = {
    ammo: { box: "#3a3a2a", item: "#ffd86b" },
    armor: { box: "#1a3a4a", item: "#4fd6c2" },
    heal: { box: "#3a1a2a", item: "#ff3b5c" },
    currency: { box: "#3a3a1a", item: "#ffd86b" },
  };
  const c = colors[type];
  ctx.fillStyle = c.box;
  ctx.fillRect(2, 2, 12, 12);
  ctx.fillStyle = c.item;
  if (type === "ammo") {
    ctx.fillRect(5, 4, 6, 8);
    ctx.fillStyle = "#8a6a2a";
    ctx.fillRect(5, 11, 6, 1);
  } else if (type === "armor") {
    ctx.fillRect(5, 3, 6, 2);
    ctx.fillRect(4, 5, 8, 6);
    ctx.fillRect(5, 11, 6, 2);
  } else if (type === "heal") {
    ctx.fillRect(6, 4, 4, 8);
    ctx.fillRect(4, 6, 8, 4);
  } else {
    ctx.fillRect(4, 6, 8, 4);
    ctx.fillStyle = "#8a6a2a";
    ctx.fillRect(4, 6, 8, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 武器 viewmodel：按武器类型绘制像素枪
export function makeWeaponSprite(
  type: "ar" | "dmr" | "lmg" | "smg" | "sniper" | "shotgun" | "pistol" | "special",
  skinPalette?: SkinPalette,
): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const METAL_D = skinPalette?.metalDark ?? "#0c0f12";
  const METAL = skinPalette?.metal ?? "#1c2228";
  const METAL_H = skinPalette?.metalHigh ?? "#36404a";
  const METAL_L = skinPalette?.metalLight ?? "#262e36";
  const SHADE = "#080a0c";
  const ACCENT = skinPalette?.accent ?? "#a64fff";

  if (type === "ar") {
    rect(1, 15, 3, 4, METAL_D);
    rect(3, 14, 13, 6, METAL);
    rect(3, 14, 13, 1, METAL_H);
    rect(3, 19, 13, 1, SHADE);
    rect(16, 13, 14, 11, METAL);
    rect(16, 13, 14, 1, METAL_H);
    rect(16, 23, 14, 1, SHADE);
    rect(17, 14, 1, 9, METAL_L);
    rect(18, 16, 4, 6, "#1a0a2a");
    rect(19, 17, 2, 4, ACCENT);
    rect(22, 23, 6, 7, METAL);
    rect(9, 13, 1, 1, ACCENT);
  } else if (type === "sniper" || type === "dmr") {
    rect(0, 15, 2, 3, METAL_D);
    rect(2, 14, 14, 5, METAL);
    rect(2, 14, 14, 1, METAL_H);
    rect(2, 18, 14, 1, SHADE);
    rect(16, 13, 15, 10, METAL);
    rect(16, 13, 15, 1, METAL_H);
    rect(16, 22, 15, 1, SHADE);
    rect(17, 14, 1, 8, METAL_L);
    rect(19, 9, 9, 5, "#0a1626");
    rect(20, 10, 7, 3, "#1a3358");
    rect(21, 11, 5, 1, ACCENT);
    rect(25, 22, 6, 8, METAL);
  } else if (type === "lmg") {
    rect(0, 14, 4, 5, METAL_D);
    rect(4, 13, 12, 7, METAL);
    rect(4, 13, 12, 1, METAL_H);
    rect(4, 19, 12, 1, SHADE);
    rect(16, 12, 15, 12, METAL);
    rect(16, 12, 15, 1, METAL_H);
    rect(16, 23, 15, 1, SHADE);
    rect(20, 18, 8, 8, "#2a1408");
    rect(21, 19, 6, 6, ACCENT);
    rect(25, 23, 5, 7, METAL);
  } else if (type === "smg") {
    rect(2, 15, 2, 4, METAL_D);
    rect(4, 14, 8, 6, METAL);
    rect(4, 14, 8, 1, METAL_H);
    rect(4, 19, 8, 1, SHADE);
    rect(12, 14, 11, 9, METAL);
    rect(12, 14, 11, 1, METAL_H);
    rect(12, 22, 11, 1, SHADE);
    rect(15, 17, 3, 5, "#1a0a2a");
    rect(16, 18, 1, 3, ACCENT);
    rect(22, 16, 6, 5, METAL);
    rect(18, 22, 5, 7, METAL);
  } else if (type === "shotgun") {
    rect(1, 14, 4, 6, METAL_D);
    rect(5, 13, 12, 8, METAL);
    rect(5, 13, 12, 1, METAL_H);
    rect(5, 20, 12, 1, SHADE);
    rect(5, 19, 10, 2, "#3a2a14");
    rect(17, 13, 14, 11, METAL);
    rect(17, 13, 14, 1, METAL_H);
    rect(17, 23, 14, 1, SHADE);
    rect(23, 23, 6, 7, METAL);
  } else if (type === "pistol") {
    rect(4, 16, 4, 4, METAL_D);
    rect(8, 15, 9, 5, METAL);
    rect(8, 15, 9, 1, METAL_H);
    rect(8, 19, 9, 1, SHADE);
    rect(17, 15, 10, 6, METAL);
    rect(17, 15, 10, 1, METAL_H);
    rect(17, 20, 10, 1, SHADE);
    rect(20, 21, 6, 8, METAL);
  } else {
    // special：榴弹/喷火
    rect(2, 14, 6, 8, METAL_D);
    rect(8, 13, 14, 10, METAL);
    rect(8, 13, 14, 1, METAL_H);
    rect(8, 22, 14, 1, SHADE);
    rect(22, 16, 8, 4, METAL);
    rect(24, 20, 4, 6, "#3a1a0a");
    rect(25, 21, 2, 4, ACCENT);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 树木 billboard：像素松树/枯树（用于 frost/ridge）
export function makeTreeSprite(variant: "pine" | "dead" = "pine"): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  // 树干
  rect(14, 24, 4, 6, "#3a2410");
  rect(15, 28, 2, 3, "#2a1a08");
  if (variant === "pine") {
    // 松树冠：层叠三角
    const green = "#1a3a1a";
    const greenH = "#2a5a2a";
    rect(10, 18, 12, 4, green);
    rect(12, 17, 8, 1, greenH);
    rect(8, 13, 16, 5, green);
    rect(10, 12, 12, 1, greenH);
    rect(6, 7, 20, 6, green);
    rect(8, 6, 16, 1, greenH);
    rect(4, 1, 24, 6, green);
    rect(6, 0, 20, 1, greenH);
    // 雪覆
    rect(10, 0, 12, 1, "#e8f0f5");
    rect(14, 6, 4, 1, "#e8f0f5");
  } else {
    // 枯树：光秃枝桠
    const brown = "#4a2a14";
    const brownL = "#6a3a1a";
    rect(15, 14, 2, 12, brown);
    // 枝桠
    rect(8, 10, 8, 2, brown);
    rect(16, 8, 8, 2, brown);
    rect(10, 5, 6, 2, brownL);
    rect(18, 3, 6, 2, brownL);
    rect(6, 14, 4, 2, brown);
    rect(22, 16, 4, 2, brown);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 水域纹理：用于 void 地图的虚空能量液
export function makeWaterTexture(color = "#2a1a4a"): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);
  // 涟漪纹路
  const lighter = shade(color, 30);
  const darker = shade(color, -20);
  for (let y = 0; y < S; y += 4) {
    ctx.fillStyle = (y / 4) % 2 === 0 ? lighter : darker;
    for (let x = 0; x < S; x += 8) {
      const off = (y / 4) % 2 === 0 ? 0 : 4;
      ctx.fillRect(x + off, y, 6, 2);
    }
  }
  // 高光点
  ctx.fillStyle = shade(color, 60);
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(Math.floor(Math.random() * S), Math.floor(Math.random() * S), 1, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2, 2);
  return tex;
}

// 辐射区纹理：脉动绿色危险标记
export function makeRadiationTexture(): THREE.Texture {
  const S = 32;
  const [cv, ctx] = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  // 半透明底
  ctx.fillStyle = "rgba(61,255,194,0.08)";
  ctx.fillRect(0, 0, S, S);
  // 辐射符号三叶
  ctx.fillStyle = "rgba(61,255,194,0.35)";
  const cx = 16, cy = 16;
  for (let i = 0; i < 3; i++) {
    const a = (i * 120 - 90) * Math.PI / 180;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 10, -Math.PI / 3, Math.PI / 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // 中心点
  ctx.fillStyle = "rgba(61,255,194,0.6)";
  ctx.fillRect(14, 14, 4, 4);
  // 边框警示纹
  ctx.fillStyle = "rgba(61,255,194,0.2)";
  for (let i = 0; i < S; i += 4) {
    ctx.fillRect(i, 0, 2, 1);
    ctx.fillRect(i, S - 1, 2, 1);
    ctx.fillRect(0, i, 1, 2);
    ctx.fillRect(S - 1, i, 1, 2);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 辅助：颜色明暗调整
function shade(hex: string, amount: number): string {
  const m = hex.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return hex;
  const num = parseInt(m[1], 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0xff) + amount;
  let b = (num & 0xff) + amount;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
}
