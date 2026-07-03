// 第一人称武器视图绘制 —— 离屏渲染后叠加到主画布
import type { WeaponId } from "@/types";
import { drawWeaponView, type WeaponAnim } from "@/data/sprites";

export class WeaponSprite {
  private offscreen: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;

  constructor() {
    this.offscreen = document.createElement("canvas");
    this.offscreen.width = 240;
    this.offscreen.height = 160;
    this.offCtx = this.offscreen.getContext("2d")!;
    this.offCtx.imageSmoothingEnabled = false;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    weapon: WeaponId,
    anim: WeaponAnim,
    recoil: number,
  ) {
    const o = this.offscreen;
    const octx = this.offCtx;
    octx.clearRect(0, 0, o.width, o.height);
    drawWeaponView(octx, o.width, o.height, weapon, anim, recoil);

    // 放大到主画布底部居中
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const scale = Math.max(2, Math.floor(H / 200));
    const dw = o.width * scale;
    const dh = o.height * scale;
    const dx = (W - dw) / 2;
    const dy = H - dh + recoil * scale * 0.5;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(o, dx, dy, dw, dh);
  }
}
