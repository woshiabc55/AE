// 方块定义 + 程序化生成的纹理图集
// 基于环带世界设定：自然方块 + 工业方块 (Ti-C-7842 合金、聚变堆芯等)
import * as THREE from "three";

export const BlockType = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  SAND: 4,
  WATER: 5,
  WOOD: 6,
  LEAVES: 7,
  SNOW: 8,
  ICE: 9,
  SANDSTONE: 10,
  COAL_ORE: 11,
  IRON_ORE: 12,
  GOLD_ORE: 13,
  TITANIUM_ORE: 14,
  BEDROCK: 15,
  LAVA: 16,
  GLOWSTONE: 17,
  TIC7842_ALLOY: 18, // Ti-C-7842 合金（环带结构材料）
  FUSION_CORE: 19,   // 聚变堆芯（发光）
  METAL_PANEL: 20,   // 金属板
  GLASS: 21,
  OBSIDIAN: 22,
  CRYSTAL: 23,       // 能量晶体
  MOSS_STONE: 24,
  RING_GRASS: 25,    // 环带特有发光草
} as const;

export type BlockId = number;

export interface BlockDef {
  id: number;
  name: string;
  // 纹理在图集中的索引：[top, bottom, side]，若只有一个则全部相同
  tiles: [number, number, number];
  transparent: boolean;      // 是否透明（玻璃/水/树叶）
  solid: boolean;            // 是否可碰撞
  liquid: boolean;
  emissive: number;          // 自发光强度 0..1
  // 基础色（用于 fog / 调试）
  color: number;
}

// 每个图集瓦片对应的绘制函数返回颜色 + 噪声模式
interface TileDef {
  base: string;     // 基色
  shade: string;    // 阴影色
  speck: string;    // 斑点色
  pattern?: "noise" | "grass" | "wood" | "ore" | "panel" | "crystal" | "glow" | "liquid" | "ice";
  oreColor?: string;
}

// 顺序即图集 tile 索引
const TILES: TileDef[] = [
  // 0 grass top
  { base: "#6abe5a", shade: "#4e8f42", speck: "#7fd06a", pattern: "grass" },
  // 1 dirt
  { base: "#9b6b43", shade: "#7a5234", speck: "#b07d52", pattern: "noise" },
  // 2 stone
  { base: "#8a8a92", shade: "#6e6e76", speck: "#9c9ca4", pattern: "noise" },
  // 3 sand
  { base: "#e6d8a8", shade: "#c9b97f", speck: "#f2e7bf", pattern: "noise" },
  // 4 water
  { base: "#2f6fd6", shade: "#2758b0", speck: "#3f86f0", pattern: "liquid" },
  // 5 wood log side
  { base: "#7a5a32", shade: "#5e4326", speck: "#8c6a3c", pattern: "wood" },
  // 6 leaves
  { base: "#3f8a3a", shade: "#2f6a2c", speck: "#52a84c", pattern: "noise" },
  // 7 snow
  { base: "#f4f7fb", shade: "#d6dce8", speck: "#ffffff", pattern: "noise" },
  // 8 ice
  { base: "#9fc6ee", shade: "#7fa8d4", speck: "#c4dcf5", pattern: "ice" },
  // 9 sandstone
  { base: "#d8c890", shade: "#b8a66c", speck: "#e8dcab", pattern: "noise" },
  // 10 coal ore
  { base: "#8a8a92", shade: "#6e6e76", speck: "#2a2a30", pattern: "ore", oreColor: "#1c1c22" },
  // 11 iron ore
  { base: "#8a8a92", shade: "#6e6e76", speck: "#c89a78", pattern: "ore", oreColor: "#b07858" },
  // 12 gold ore
  { base: "#8a8a92", shade: "#6e6e76", speck: "#ffd864", pattern: "ore", oreColor: "#f5c64a" },
  // 13 titanium ore
  { base: "#7a7c84", shade: "#5e6068", speck: "#c0d8e8", pattern: "ore", oreColor: "#a8c8dc" },
  // 14 bedrock
  { base: "#3a3a40", shade: "#26262b", speck: "#4a4a52", pattern: "noise" },
  // 15 lava
  { base: "#e8541a", shade: "#b8360a", speck: "#ffd23c", pattern: "glow" },
  // 16 glowstone
  { base: "#e8c860", shade: "#b8983c", speck: "#fff0a8", pattern: "glow" },
  // 17 Ti-C-7842 alloy
  { base: "#9aa6b8", shade: "#6e7a8c", speck: "#c8d4e0", pattern: "panel" },
  // 18 fusion core
  { base: "#2ad8d0", shade: "#1aa898", speck: "#9cfff5", pattern: "glow" },
  // 19 metal panel
  { base: "#a8b0bc", shade: "#78808c", speck: "#c4ccd8", pattern: "panel" },
  // 20 glass
  { base: "#bfe0f0", shade: "#9cc4d8", speck: "#e4f4fc", pattern: "ice" },
  // 21 obsidian
  { base: "#2a2034", shade: "#1a1424", speck: "#4a3a5a", pattern: "noise" },
  // 22 crystal
  { base: "#b46cf0", shade: "#8640c8", speck: "#e4b0ff", pattern: "crystal" },
  // 23 moss stone
  { base: "#6a7a52", shade: "#4e5e3c", speck: "#82a868", pattern: "noise" },
  // 24 ring grass (发光)
  { base: "#5ad8a8", shade: "#3aa884", speck: "#8cf0c4", pattern: "grass" },
  // 25 wood log top
  { base: "#9a7242", shade: "#7a5a32", speck: "#b08852", pattern: "wood" },
];

export const TILE_SIZE = 16;          // 每个瓦片像素
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = Math.ceil(TILES.length / ATLAS_COLS);
export const ATLAS_W = ATLAS_COLS * TILE_SIZE;
export const ATLAS_H = ATLAS_ROWS * TILE_SIZE;

export function getTileUV(tileIndex: number): [number, number, number, number] {
  // 返回 [u0, v0, u1, v1]
  const col = tileIndex % ATLAS_COLS;
  const row = Math.floor(tileIndex / ATLAS_COLS);
  const u0 = col / ATLAS_COLS;
  const v1 = 1 - row / ATLAS_ROWS;
  const u1 = (col + 1) / ATLAS_COLS;
  const v0 = 1 - (row + 1) / ATLAS_ROWS;
  // 内缩半个像素，避免图集渗色
  const pad = 0.5 / ATLAS_W;
  return [u0 + pad, v0 + pad, u1 - pad, v1 - pad];
}

// 方块定义表
const BLOCK_DEFS: Record<number, BlockDef> = {
  [BlockType.AIR]: { id: 0, name: "空气", tiles: [0, 0, 0], transparent: true, solid: false, liquid: false, emissive: 0, color: 0x000000 },
  [BlockType.GRASS]: { id: 1, name: "草地", tiles: [0, 1, 0], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x6abe5a },
  [BlockType.DIRT]: { id: 2, name: "泥土", tiles: [1, 1, 1], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x9b6b43 },
  [BlockType.STONE]: { id: 3, name: "石头", tiles: [2, 2, 2], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x8a8a92 },
  [BlockType.SAND]: { id: 4, name: "沙子", tiles: [3, 3, 3], transparent: false, solid: true, liquid: false, emissive: 0, color: 0xe6d8a8 },
  [BlockType.WATER]: { id: 5, name: "水", tiles: [4, 4, 4], transparent: true, solid: false, liquid: true, emissive: 0, color: 0x2f6fd6 },
  [BlockType.WOOD]: { id: 6, name: "原木", tiles: [25, 25, 5], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x7a5a32 },
  [BlockType.LEAVES]: { id: 7, name: "树叶", tiles: [6, 6, 6], transparent: true, solid: true, liquid: false, emissive: 0, color: 0x3f8a3a },
  [BlockType.SNOW]: { id: 8, name: "雪块", tiles: [7, 7, 7], transparent: false, solid: true, liquid: false, emissive: 0, color: 0xf4f7fb },
  [BlockType.ICE]: { id: 9, name: "冰", tiles: [8, 8, 8], transparent: true, solid: true, liquid: false, emissive: 0, color: 0x9fc6ee },
  [BlockType.SANDSTONE]: { id: 10, name: "砂岩", tiles: [9, 9, 9], transparent: false, solid: true, liquid: false, emissive: 0, color: 0xd8c890 },
  [BlockType.COAL_ORE]: { id: 11, name: "煤矿", tiles: [10, 10, 10], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x8a8a92 },
  [BlockType.IRON_ORE]: { id: 12, name: "铁矿", tiles: [11, 11, 11], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x8a8a92 },
  [BlockType.GOLD_ORE]: { id: 13, name: "金矿", tiles: [12, 12, 12], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x8a8a92 },
  [BlockType.TITANIUM_ORE]: { id: 14, name: "钛矿", tiles: [13, 13, 13], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x7a7c84 },
  [BlockType.BEDROCK]: { id: 15, name: "基岩", tiles: [14, 14, 14], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x3a3a40 },
  [BlockType.LAVA]: { id: 16, name: "岩浆", tiles: [15, 15, 15], transparent: true, solid: false, liquid: true, emissive: 0.9, color: 0xe8541a },
  [BlockType.GLOWSTONE]: { id: 17, name: "荧光石", tiles: [16, 16, 16], transparent: false, solid: true, liquid: false, emissive: 0.8, color: 0xe8c860 },
  [BlockType.TIC7842_ALLOY]: { id: 18, name: "Ti-C-7842合金", tiles: [17, 17, 17], transparent: false, solid: true, liquid: false, emissive: 0.15, color: 0x9aa6b8 },
  [BlockType.FUSION_CORE]: { id: 19, name: "聚变堆芯", tiles: [18, 18, 18], transparent: false, solid: true, liquid: false, emissive: 1.0, color: 0x2ad8d0 },
  [BlockType.METAL_PANEL]: { id: 20, name: "金属板", tiles: [19, 19, 19], transparent: false, solid: true, liquid: false, emissive: 0, color: 0xa8b0bc },
  [BlockType.GLASS]: { id: 21, name: "玻璃", tiles: [20, 20, 20], transparent: true, solid: true, liquid: false, emissive: 0, color: 0xbfe0f0 },
  [BlockType.OBSIDIAN]: { id: 22, name: "黑曜石", tiles: [21, 21, 21], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x2a2034 },
  [BlockType.CRYSTAL]: { id: 23, name: "能量晶体", tiles: [22, 22, 22], transparent: true, solid: true, liquid: false, emissive: 0.6, color: 0xb46cf0 },
  [BlockType.MOSS_STONE]: { id: 24, name: "苔石", tiles: [23, 23, 23], transparent: false, solid: true, liquid: false, emissive: 0, color: 0x6a7a52 },
  [BlockType.RING_GRASS]: { id: 25, name: "环带光草", tiles: [24, 1, 24], transparent: false, solid: true, liquid: false, emissive: 0.5, color: 0x5ad8a8 },
};

export function getBlock(id: number): BlockDef {
  return BLOCK_DEFS[id] ?? BLOCK_DEFS[BlockType.STONE];
}

export function isTransparent(id: number): boolean {
  return getBlock(id).transparent;
}

export function isSolid(id: number): boolean {
  return getBlock(id).solid;
}

// ---- 程序化纹理图集生成 ----
let cachedAtlas: THREE.Texture | null = null;

function drawTile(ctx: CanvasRenderingContext2D, tile: TileDef, ox: number, oy: number) {
  const s = TILE_SIZE;
  // 基底
  ctx.fillStyle = tile.base;
  ctx.fillRect(ox, oy, s, s);

  const rand = (seed: number) => {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  if (tile.pattern === "noise") {
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        const r = rand(i * 31 + j * 17 + ox + oy);
        if (r > 0.7) {
          ctx.fillStyle = tile.speck;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        } else if (r < 0.2) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  } else if (tile.pattern === "grass") {
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        const r = rand(i * 31 + j * 17 + ox);
        if (r > 0.6) {
          ctx.fillStyle = tile.speck;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        } else if (r < 0.25) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  } else if (tile.pattern === "wood") {
    // 木纹：纵向条纹
    for (let i = 0; i < s; i++) {
      const stripe = rand(i * 7) > 0.5;
      ctx.fillStyle = stripe ? tile.shade : tile.base;
      ctx.fillRect(ox + i, oy, 1, s);
      // 节点
      if (rand(i * 13) > 0.92) {
        ctx.fillStyle = tile.shade;
        ctx.fillRect(ox + i, oy + Math.floor(rand(i) * (s - 3)), 1, 3);
      }
    }
  } else if (tile.pattern === "ore") {
    // 矿石：石头底 + 矿物斑点
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        const r = rand(i * 31 + j * 17 + ox);
        if (r > 0.75) {
          ctx.fillStyle = "#9c9ca4";
          ctx.fillRect(ox + i, oy + j, 1, 1);
        } else if (r < 0.25) {
          ctx.fillStyle = "#6e6e76";
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
    // 矿物斑块
    ctx.fillStyle = tile.oreColor ?? tile.speck;
    const blobs = 5;
    for (let b = 0; b < blobs; b++) {
      const bx = ox + Math.floor(rand(b * 5 + 1) * (s - 4));
      const by = oy + Math.floor(rand(b * 9 + 3) * (s - 4));
      ctx.fillRect(bx, by, 2, 2);
      if (rand(b * 11) > 0.5) ctx.fillRect(bx + 2, by + 1, 1, 1);
    }
  } else if (tile.pattern === "panel") {
    // 金属板：分格 + 铆钉
    ctx.fillStyle = tile.shade;
    ctx.fillRect(ox, oy + s - 2, s, 2);
    ctx.fillRect(ox + s - 2, oy, 2, s);
    ctx.fillStyle = tile.speck;
    for (let i = 0; i < s; i += 4) {
      ctx.fillRect(ox + i, oy, 1, 1);
      ctx.fillRect(ox + i, oy + s - 1, 1, 1);
    }
    // 噪点
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        if (rand(i * 7 + j * 3) > 0.85) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  } else if (tile.pattern === "glow") {
    // 发光：亮斑
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        const r = rand(i * 31 + j * 17 + ox);
        if (r > 0.5) {
          ctx.fillStyle = tile.speck;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        } else if (r < 0.3) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  } else if (tile.pattern === "liquid") {
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        const r = rand(i * 31 + j * 17);
        if (r > 0.6) {
          ctx.fillStyle = tile.speck;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        } else if (r < 0.3) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  } else if (tile.pattern === "ice") {
    // 冰/玻璃：裂纹
    ctx.strokeStyle = tile.speck;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox + 2, oy + 2);
    ctx.lineTo(ox + 8, oy + 9);
    ctx.lineTo(ox + 4, oy + 14);
    ctx.moveTo(ox + 13, oy + 3);
    ctx.lineTo(ox + 10, oy + 8);
    ctx.lineTo(ox + 14, oy + 13);
    ctx.stroke();
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        if (rand(i * 31 + j * 17) > 0.85) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  } else if (tile.pattern === "crystal") {
    // 晶体：菱形
    ctx.fillStyle = tile.shade;
    ctx.beginPath();
    ctx.moveTo(ox + 8, oy + 2);
    ctx.lineTo(ox + 14, oy + 8);
    ctx.lineTo(ox + 8, oy + 14);
    ctx.lineTo(ox + 2, oy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tile.speck;
    ctx.fillRect(ox + 7, oy + 6, 2, 2);
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        if (rand(i * 31 + j * 17) > 0.8) {
          ctx.fillStyle = tile.shade;
          ctx.fillRect(ox + i, oy + j, 1, 1);
        }
      }
    }
  }
}

export function getAtlasTexture(): THREE.Texture {
  if (cachedAtlas) return cachedAtlas;
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < TILES.length; i++) {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    drawTile(ctx, TILES[i], col * TILE_SIZE, row * TILE_SIZE);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedAtlas = tex;
  return tex;
}

// 生成小图标（用于 HUD 物品栏），返回 dataURL
const iconCache = new Map<number, string>();
export function getBlockIconDataURL(blockId: number): string {
  if (iconCache.has(blockId)) return iconCache.get(blockId)!;
  const def = getBlock(blockId);
  const sideTile = def.tiles[2];
  const tile = TILES[sideTile] ?? TILES[2];
  const canvas = document.createElement("canvas");
  canvas.width = TILE_SIZE;
  canvas.height = TILE_SIZE;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  drawTile(ctx, tile, 0, 0);
  const url = canvas.toDataURL();
  iconCache.set(blockId, url);
  return url;
}
