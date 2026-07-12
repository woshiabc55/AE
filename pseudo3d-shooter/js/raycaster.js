// raycaster.js — 伪3D光线投射引擎
// 使用 DDA 算法逐列投射光线, 渲染墙壁/地板/天花板
import { tileAt, WALL_COLORS, TILE } from './map.js';

export class Raycaster {
  constructor(ctx) {
    this.ctx = ctx;
    this.width = 0;
    this.height = 0;
    this.zBuffer = []; // 每列的墙壁距离, 用于精灵排序
    this.shakeX = 0;
    this.shakeY = 0;
  }

  resize(w, h) {
    this.width = w;
    this.height = h;
    this.zBuffer = new Float32Array(w);
  }

  // 主渲染: 地板天花板 + 墙壁
  render(player, grid) {
    const ctx = this.ctx;
    const W = this.width, H = this.height;
    const halfH = H / 2;

    // 1. 天花板与地板 (渐变)
    this._renderCeilingFloor(player);

    // 2. 墙壁光线投射
    const dirX = Math.cos(player.angle);
    const dirY = Math.sin(player.angle);
    // 相机平面 (垂直于视线, 用于计算列偏移)
    const planeX = -Math.sin(player.angle) * player.fovScale;
    const planeY = Math.cos(player.angle) * player.fovScale;

    ctx.save();
    ctx.translate(this.shakeX, this.shakeY);

    for (let x = 0; x < W; x++) {
      // 当前列在相机平面上的坐标 [-1, 1]
      const cameraX = (2 * x) / W - 1;
      const rayDirX = dirX + planeX * cameraX;
      const rayDirY = dirY + planeY * cameraX;

      // DDA 初始化
      let mapX = Math.floor(player.x);
      let mapY = Math.floor(player.y);
      const deltaDistX = Math.abs(rayDirX) < 1e-6 ? 1e6 : Math.abs(1 / rayDirX);
      const deltaDistY = Math.abs(rayDirY) < 1e-6 ? 1e6 : Math.abs(1 / rayDirY);
      let stepX, stepY, sideDistX, sideDistY;

      if (rayDirX < 0) { stepX = -1; sideDistX = (player.x - mapX) * deltaDistX; }
      else { stepX = 1; sideDistX = (mapX + 1 - player.x) * deltaDistX; }
      if (rayDirY < 0) { stepY = -1; sideDistY = (player.y - mapY) * deltaDistY; }
      else { stepY = 1; sideDistY = (mapY + 1 - player.y) * deltaDistY; }

      let hit = 0, side = 0, tile = 0, guard = 0;
      while (hit === 0 && guard < 64) {
        guard++;
        if (sideDistX < sideDistY) {
          sideDistX += deltaDistX; mapX += stepX; side = 0;
        } else {
          sideDistY += deltaDistY; mapY += stepY; side = 1;
        }
        tile = tileAt(grid, mapX + 0.5, mapY + 0.5);
        if (tile !== TILE.EMPTY) hit = 1;
      }

      // 计算垂直距离 (鱼眼修正)
      let perpDist;
      if (side === 0) perpDist = (sideDistX - deltaDistX);
      else perpDist = (sideDistY - deltaDistY);
      if (perpDist < 0.0001) perpDist = 0.0001;

      this.zBuffer[x] = perpDist;

      // 墙壁高度
      const lineHeight = Math.floor(H / perpDist);
      let drawStart = -lineHeight / 2 + halfH + player.pitch;
      let drawEnd = lineHeight / 2 + halfH + player.pitch;

      // 颜色
      const baseColor = WALL_COLORS[tile] || WALL_COLORS[1];
      let r = baseColor.r, g = baseColor.g, b = baseColor.b;

      // 出口门发光
      if (tile === TILE.EXIT) {
        const pulse = 0.7 + 0.3 * Math.sin(performance.now() * 0.005);
        r = 56 * pulse; g = 255 * pulse; b = 156 * pulse;
      }

      // 距离衰减
      const fog = Math.max(0, 1 - perpDist / 14);
      // 侧面阴影 (Y面更暗)
      const sideShade = side === 1 ? 0.68 : 1.0;

      r = Math.floor(r * fog * sideShade);
      g = Math.floor(g * fog * sideShade);
      b = Math.floor(b * fog * sideShade);

      // 绘制墙列
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);

      // 墙壁纹理: 水平砖缝 + 垂直边线 增强质感
      if (perpDist < 10) {
        // 墙面世界坐标用于纹理
        let wallX;
        if (side === 0) wallX = player.y + perpDist * rayDirY;
        else wallX = player.x + perpDist * rayDirX;
        wallX -= Math.floor(wallX);

        // 垂直边线 (墙的交界)
        if (wallX < 0.04 || wallX > 0.96) {
          ctx.fillStyle = `rgba(0,0,0,${0.4 * fog})`;
          ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
        }
        // 水平砖缝 (顶部和底部暗线)
        const texY = (wallX * 8) % 1;
        if (texY < 0.06) {
          ctx.fillStyle = `rgba(0,0,0,${0.25 * fog})`;
          const midY = (drawStart + drawEnd) / 2;
          ctx.fillRect(x, midY - 1, 1, 2);
        }
      }

      // 顶部高光 / 底部阴影
      if (drawStart > 0) {
        ctx.fillStyle = `rgba(255,255,255,${0.08 * fog})`;
        ctx.fillRect(x, drawStart, 1, 1);
      }
    }

    ctx.restore();
  }

  _renderCeilingFloor(player) {
    const ctx = this.ctx;
    const W = this.width, H = this.height;
    const halfH = H / 2 + player.pitch;

    // 天花板渐变
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, halfH);
    ceilGrad.addColorStop(0, '#020306');
    ceilGrad.addColorStop(0.6, '#070d14');
    ceilGrad.addColorStop(1, '#0c1620');
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, W, halfH);

    // 地板渐变
    const floorGrad = ctx.createLinearGradient(0, halfH, 0, H);
    floorGrad.addColorStop(0, '#0c1620');
    floorGrad.addColorStop(0.5, '#141d24');
    floorGrad.addColorStop(1, '#1e2830');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, halfH, W, H - halfH);

    // 地板网格纹理 (透视)
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const y = halfH + (H - halfH) * (t * t);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  // 触发屏幕震动
  shake(amount) {
    this.shakeX = (Math.random() - 0.5) * amount;
    this.shakeY = (Math.random() - 0.5) * amount;
  }

  decayShake() {
    this.shakeX *= 0.82;
    this.shakeY *= 0.82;
    if (Math.abs(this.shakeX) < 0.1) this.shakeX = 0;
    if (Math.abs(this.shakeY) < 0.1) this.shakeY = 0;
  }
}
