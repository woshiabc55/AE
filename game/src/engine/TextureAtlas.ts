// 纹理图集 —— 把程序化纹理/精灵预渲染到离屏画布并缓存
import { WALL_TEXTURES, type TexturePainter } from "@/data/textures";
import { drawSoldier, drawPickup, type EnemyFrame } from "@/data/sprites";
import { RNG } from "@/utils/rng";
import type { EnemyType, PickupType } from "@/types";

export const WALL_TEX_SIZE = 32;
const ENEMY_W = 48;
const ENEMY_H = 72;
const PICKUP_SIZE = 32;

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

class TextureAtlas {
  wallTextures: HTMLCanvasElement[] = [];
  private enemyCache = new Map<string, HTMLCanvasElement>();
  private pickupCache = new Map<PickupType, HTMLCanvasElement>();
  private built = false;

  build() {
    if (this.built) return;
    // 墙纹理
    this.wallTextures = WALL_TEXTURES.map((painter: TexturePainter, i) => {
      const c = makeCanvas(WALL_TEX_SIZE, WALL_TEX_SIZE);
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingEnabled = false;
      painter(ctx, WALL_TEX_SIZE, new RNG(1000 + i * 7));
      return c;
    });
    // 拾取物
    const pickupTypes: PickupType[] = ["ammo", "med", "armor"];
    for (const t of pickupTypes) {
      const c = makeCanvas(PICKUP_SIZE, PICKUP_SIZE);
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingEnabled = false;
      drawPickup(ctx, PICKUP_SIZE, PICKUP_SIZE, t);
      this.pickupCache.set(t, c);
    }
    this.built = true;
  }

  getWall(tile: number): HTMLCanvasElement {
    const idx = tile - 1;
    return this.wallTextures[idx] ?? this.wallTextures[0];
  }

  getPickup(type: PickupType): HTMLCanvasElement {
    return this.pickupCache.get(type)!;
  }

  /** 敌人精灵（按类型/帧/受击缓存） */
  getEnemy(type: EnemyType, frame: EnemyFrame, hurt: boolean): HTMLCanvasElement {
    const key = `${type}:${frame}:${hurt}`;
    let c = this.enemyCache.get(key);
    if (c) return c;
    c = makeCanvas(ENEMY_W, ENEMY_H);
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    drawSoldier(ctx, ENEMY_W, ENEMY_H, type, frame, hurt);
    this.enemyCache.set(key, c);
    return c;
  }

  get enemyW() {
    return ENEMY_W;
  }
  get enemyH() {
    return ENEMY_H;
  }
}

export const atlas = new TextureAtlas();
