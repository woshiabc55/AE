import type { ChapterRenderer, Particle } from '../types';
import { alphaColor, lerpColor } from '../lib/palette';
import { globalNoise } from '../lib/noise';

let lastSpawn = 0;

export const tidesRenderer: ChapterRenderer = {
  id: 'tides',
  setup() {
    lastSpawn = 0;
  },
  render({ ctx, width, height, pool }, localTime, _progress) {
    if (localTime < 0.1) lastSpawn = 0;

    const time = localTime * 0.6;
    const rows = 60;
    const cellH = height / rows;

    // large sine wave field background
    ctx.globalCompositeOperation = 'screen';
    for (let y = 0; y < rows; y++) {
      const ny = y / rows;
      const wave = Math.sin(ny * Math.PI * 4 + time) * 0.5 + 0.5;
      const warm = lerpColor('#00ffb3', '#0066ff', wave);
      const cold = lerpColor('#00d2ff', '#bd00ff', 1 - wave);
      const color = lerpColor(warm, cold, Math.sin(time * 0.3 + ny * Math.PI) * 0.5 + 0.5);
      ctx.fillStyle = alphaColor(color, 0.04 + wave * 0.04);
      ctx.fillRect(0, y * cellH, width, cellH + 1);
    }

    // flowing horizontal lines
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const yBase = height * (0.1 + (i / 12) * 0.8);
      ctx.beginPath();
      const c = lerpColor('#00ffb3', '#ffffff', i / 12);
      ctx.strokeStyle = alphaColor(c, 0.15 + Math.sin(time + i) * 0.05);
      for (let x = 0; x <= width; x += 8) {
        const nx = x / width;
        const n = globalNoise.noise2D(nx * 3 + time * 0.1, i * 0.5);
        const y = yBase + Math.sin(nx * Math.PI * 6 + time + i) * height * 0.06 + n * height * 0.03;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // spawn drifting luminescent particles
    const targetCount = Math.floor(localTime * 70);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      p.x = Math.random() * width;
      p.y = Math.random() * height;
      p.vx = 20 + Math.random() * 40;
      p.vy = (Math.random() - 0.5) * 10;
      p.life = 3 + Math.random() * 4;
      p.maxLife = p.life;
      p.size = 1 + Math.random() * 2.5;
      p.color = Math.random() > 0.6 ? '#00ffb3' : '#a6d5ff';
      p.alpha = 1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy + Math.sin(p.x * 0.01 + time) * 0.5;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.x > width + 20) p.life = 0;
      return p.life > 0;
    });

    pool.draw((p: Particle) => {
      ctx.fillStyle = alphaColor(p.color, p.alpha * 0.7);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  },
};
