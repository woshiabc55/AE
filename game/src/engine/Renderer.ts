// 渲染主流程 —— 编排天花板/地板、墙体光线投射、精灵、后处理
import { renderWalls, type Camera } from "./Raycaster";
import { renderSprites, type RenderSprite } from "./SpriteRenderer";
import {
  blitScaled,
  drawScanlines,
  drawHurtEdge,
  drawVignette,
  type PostFXState,
} from "./PostFX";
import { FLOOR_COLORS, CEIL_COLORS } from "@/data/textures";

export const RW = 320;
export const RH = 200;
export const FOV = (66 * Math.PI) / 180;
export const PLANE_LEN = Math.tan(FOV / 2);
export const MAX_VIEW = 18;

export interface RenderInput {
  cam: Camera;
  grid: number[][];
  pitchPx: number;
  sprites: RenderSprite[];
  fx: PostFXState;
  time: number;
}

export class Renderer {
  offscreen: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  main: CanvasRenderingContext2D;
  zbuffer: Float32Array;
  scale = 3;

  constructor(main: CanvasRenderingContext2D) {
    this.main = main;
    this.offscreen = document.createElement("canvas");
    this.offscreen.width = RW;
    this.offscreen.height = RH;
    this.offCtx = this.offscreen.getContext("2d")!;
    this.offCtx.imageSmoothingEnabled = false;
    this.zbuffer = new Float32Array(RW);
    this.resize();
  }

  resize() {
    // 根据主画布尺寸选择最大整数 scale，保持 16:10 比例
    const cw = this.main.canvas.width;
    const ch = this.main.canvas.height;
    const sx = Math.floor(cw / RW);
    const sy = Math.floor(ch / RH);
    this.scale = Math.max(1, Math.min(sx, sy));
  }

  render(input: RenderInput) {
    const ctx = this.offCtx;
    const horizon = RH / 2 + input.pitchPx;

    // 天花板
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, horizon);
    ceilGrad.addColorStop(0, CEIL_COLORS.top);
    ceilGrad.addColorStop(1, CEIL_COLORS.bottom);
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, RW, Math.max(0, horizon));

    // 地板
    const floorGrad = ctx.createLinearGradient(0, horizon, 0, RH);
    floorGrad.addColorStop(0, FLOOR_COLORS.top);
    floorGrad.addColorStop(1, FLOOR_COLORS.bottom);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Math.max(0, horizon), RW, RH - Math.max(0, horizon));

    // 墙
    renderWalls(
      ctx,
      input.cam,
      input.grid,
      this.zbuffer,
      RW,
      RH,
      input.pitchPx,
      MAX_VIEW,
    );

    // 精灵
    renderSprites(
      ctx,
      input.cam.x,
      input.cam.y,
      input.cam.dir,
      input.cam.planeLen,
      input.sprites,
      this.zbuffer,
      RW,
      RH,
      input.pitchPx,
      MAX_VIEW,
    );

    // 放大到主画布 + 震动
    blitScaled(this.main, this.offscreen, RW, RH, this.scale, input.fx.shake);
    // 后处理
    drawVignette(this.main);
    drawScanlines(this.main);
    drawHurtEdge(this.main, input.fx, input.time);
  }
}
