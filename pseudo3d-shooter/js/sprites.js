// sprites.js — 精灵投影渲染 (billboard) + Z缓冲遮挡
// 优化: 先将精灵绘制到离屏画布, 再按列测试zBuffer后拷贝可见列

export class SpriteRenderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.offscreen = document.createElement('canvas');
    this.offCtx = this.offscreen.getContext('2d');
  }

  // 渲染所有精灵 (敌人 + 物品)
  render(sprites, player, zBuffer, W, H, pitch) {
    const ctx = this.ctx;
    const halfH = H / 2 + pitch;

    // 计算每个精灵相对玩家的距离并排序 (远→近)
    const visible = [];
    for (const sp of sprites) {
      if (sp.taken) continue;
      if (!sp.alive && sp.deathTimer !== undefined && sp.deathTimer > 2) continue;
      const dx = sp.x - player.x;
      const dy = sp.y - player.y;
      const dist = dx * dx + dy * dy;
      visible.push({ sp, dx, dy, dist });
    }
    visible.sort((a, b) => b.dist - a.dist);

    const planeX = -Math.sin(player.angle) * player.fovScale;
    const planeY = Math.cos(player.angle) * player.fovScale;
    const dirX = Math.cos(player.angle);
    const dirY = Math.sin(player.angle);

    for (const v of visible) {
      const { sp, dx, dy } = v;
      const dist = Math.sqrt(v.dist);
      if (dist < 0.2) continue;

      // 逆相机变换
      const invDet = 1.0 / (planeX * dirY - dirX * planeY);
      const transformX = invDet * (dirY * dx - dirX * dy);
      const transformY = invDet * (-planeY * dx + planeX * dy);

      if (transformY <= 0.1) continue; // 在身后/太近

      // 屏幕X (精灵中心)
      const screenX = Math.floor((W / 2) * (1 + transformX / transformY));

      // 精灵屏幕尺寸
      const spriteH = Math.abs(H / transformY);
      const spriteW = spriteH;

      // 精灵底部Y (站立在地板)
      const drawStartY = halfH + spriteH / 2;

      // 列范围
      const colStart = Math.max(0, Math.floor(screenX - spriteW / 2));
      const colEnd = Math.min(W, Math.ceil(screenX + spriteW / 2));
      const visW = colEnd - colStart;
      if (visW <= 0) continue;

      // 1. 将精灵绘制到离屏画布 (一次)
      const ow = Math.ceil(spriteW);
      const oh = Math.ceil(spriteH);
      if (ow < 1 || oh < 1) continue;
      this.offscreen.width = ow;
      this.offscreen.height = oh;
      this.offCtx.clearRect(0, 0, ow, oh);
      // 离屏绘制: 以 (ow/2, oh) 为精灵底部中心
      sp.draw(this.offCtx, ow / 2, oh, spriteW, dist, player);

      // 2. 按列测试 zBuffer, 拷贝可见列到主画布
      const srcStartX = colStart - (screenX - spriteW / 2);
      for (let col = colStart; col < colEnd; col++) {
        if (transformY >= zBuffer[col]) continue; // 被墙挡住
        const srcX = Math.floor(srcStartX + (col - colStart));
        if (srcX < 0 || srcX >= ow) continue;
        ctx.drawImage(
          this.offscreen,
          srcX, 0, 1, oh,
          col, drawStartY - spriteH, 1, spriteH
        );
      }
    }
  }
}
