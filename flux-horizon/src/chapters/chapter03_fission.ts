import type { ChapterRenderer, Particle } from '../types';
import { alphaColor } from '../lib/palette';
import { globalNoise } from '../lib/noise';

let lastSpawn = 0;

export const fissionRenderer: ChapterRenderer = {
  id: 'fission',
  setup() {
    lastSpawn = 0;
  },
  render({ ctx, width, height, pool }, localTime, _progress) {
    if (localTime < 0.1) lastSpawn = 0;

    const cx = width / 2;
    const cy = height / 2;
    const ribbons = 7;
    const time = localTime * 0.4;

    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';
    for (let r = 0; r < ribbons; r++) {
      const offset = (r / ribbons) * Math.PI * 2;
      ctx.beginPath();
      ctx.lineWidth = 2 + Math.sin(time + r) * 1.5;
      ctx.strokeStyle = alphaColor('#bd00ff', 0.25 + Math.sin(time * 2 + r) * 0.1);
      for (let i = 0; i <= 120; i++) {
        const t = i / 120;
        const angle = offset + t * Math.PI * 4 + time * 0.3;
        const radius = Math.min(width, height) * 0.1 + t * Math.min(width, height) * 0.45;
        const n = globalNoise.noise2D(r * 0.5 + time * 0.2, t * 3 + time * 0.15);
        const x = cx + Math.cos(angle + n * 2) * radius;
        const y = cy + Math.sin(angle + n * 2) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // spawn fission sparks at ribbon tips
    const targetCount = Math.floor(localTime * 60);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      const r = Math.floor(Math.random() * ribbons);
      const offset = (r / ribbons) * Math.PI * 2;
      const t = Math.random();
      const angle = offset + t * Math.PI * 4 + time * 0.3;
      const radius = Math.min(width, height) * 0.1 + t * Math.min(width, height) * 0.45;
      const n = globalNoise.noise2D(r * 0.5 + time * 0.2, t * 3 + time * 0.15);
      p.x = cx + Math.cos(angle + n * 2) * radius;
      p.y = cy + Math.sin(angle + n * 2) * radius;
      const dir = Math.atan2(p.y - cy, p.x - cx);
      const speed = 20 + Math.random() * 40;
      p.vx = Math.cos(dir) * speed;
      p.vy = Math.sin(dir) * speed;
      p.life = 1.5 + Math.random() * 2;
      p.maxLife = p.life;
      p.size = 1 + Math.random() * 2;
      p.color = Math.random() > 0.5 ? '#bd00ff' : '#e66cff';
      p.alpha = 1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife);
      return p.life > 0;
    });

    ctx.globalCompositeOperation = 'lighter';
    pool.draw((p: Particle) => {
      ctx.fillStyle = alphaColor(p.color, p.alpha * 0.75);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  },
};
