import type { ChapterRenderer, Particle } from '../types';
import { alphaColor, lerpColor } from '../lib/palette';
import { globalNoise } from '../lib/noise';

let lastSpawn = 0;
let gridSeed = 0;

export const crystallizationRenderer: ChapterRenderer = {
  id: 'crystallization',
  setup() {
    lastSpawn = 0;
    gridSeed = Math.random() * 1000;
  },
  render({ ctx, width, height, pool }, localTime, progress) {
    if (localTime < 0.1) {
      lastSpawn = 0;
      gridSeed = Math.random() * 1000;
    }

    const cx = width / 2;
    const cy = height / 2;
    const time = localTime * 0.5;

    // rotating crystalline polygons
    ctx.globalCompositeOperation = 'screen';
    const shapes = 9;
    for (let i = 0; i < shapes; i++) {
      const sides = 3 + (i % 5);
      const baseR = Math.min(width, height) * (0.08 + i * 0.05);
      const rotation = time * (0.2 + i * 0.05) * (i % 2 === 0 ? 1 : -1);
      const n = globalNoise.noise2D(i * 0.5, time * 0.1);
      const r = baseR + n * 40;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.beginPath();
      for (let j = 0; j <= sides; j++) {
        const angle = (j / sides) * Math.PI * 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      const col = lerpColor('#ffe600', '#ff8c00', i / shapes);
      ctx.strokeStyle = alphaColor(col, 0.25 + Math.sin(time + i) * 0.1);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // emerging grid points
    const gridCols = 16;
    const gridRows = 12;
    const stepX = width / gridCols;
    const stepY = height / gridRows;
    ctx.globalCompositeOperation = 'lighter';
    for (let gy = 0; gy <= gridRows; gy++) {
      for (let gx = 0; gx <= gridCols; gx++) {
        const nx = gx / gridCols;
        const ny = gy / gridRows;
        const n = globalNoise.noise2D(nx * 4 + gridSeed, ny * 4 + time * 0.15);
        if (n > 0.2 + progress * 0.1) {
          const x = gx * stepX + Math.sin(time + gx) * 4;
          const y = gy * stepY + Math.cos(time + gy) * 4;
          const size = 1 + (n - 0.2) * 3;
          ctx.fillStyle = alphaColor('#ffe600', 0.3 + n * 0.4);
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // floating crystal sparks
    const targetCount = Math.floor(localTime * 50);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.min(width, height) * 0.5;
      p.x = cx + Math.cos(angle) * dist;
      p.y = cy + Math.sin(angle) * dist;
      p.vx = Math.cos(angle + Math.PI / 2) * (10 + Math.random() * 20);
      p.vy = Math.sin(angle + Math.PI / 2) * (10 + Math.random() * 20);
      p.life = 2 + Math.random() * 3;
      p.maxLife = p.life;
      p.size = 1 + Math.random() * 2;
      p.color = Math.random() > 0.5 ? '#ffe600' : '#ffffff';
      p.alpha = 1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife);
      return p.life > 0;
    });

    pool.draw((p: Particle) => {
      ctx.fillStyle = alphaColor(p.color, p.alpha * 0.8);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  },
};
