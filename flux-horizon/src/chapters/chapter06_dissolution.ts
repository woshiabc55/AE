import type { ChapterRenderer, Particle } from '../types';
import { alphaColor, lerpColor } from '../lib/palette';

let lastSpawn = 0;

export const dissolutionRenderer: ChapterRenderer = {
  id: 'dissolution',
  setup() {
    lastSpawn = 0;
  },
  render({ ctx, width, height, pool }, localTime, progress) {
    if (localTime < 0.1) lastSpawn = 0;

    const cx = width / 2;
    const cy = height / 2;
    const time = localTime * 0.5;

    // remnants of structure dissolving
    ctx.globalCompositeOperation = 'screen';
    const remnants = 5;
    for (let i = 0; i < remnants; i++) {
      const angle = (i / remnants) * Math.PI * 2 + time * 0.1;
      const dist = Math.min(width, height) * (0.1 + progress * 0.3);
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.min(width, height) * 0.25);
      const col = lerpColor('#ff5e98', '#bd00ff', i / remnants);
      gradient.addColorStop(0, alphaColor(col, 0.3));
      gradient.addColorStop(1, alphaColor(col, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, Math.min(width, height) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // heavy particle emission
    const targetCount = Math.floor(localTime * 180);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.min(width, height) * 0.3;
      p.x = cx + Math.cos(angle) * dist;
      p.y = cy + Math.sin(angle) * dist;
      const speed = 30 + Math.random() * 80;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 1.5 + Math.random() * 2.5;
      p.maxLife = p.life;
      p.size = 1 + Math.random() * 3;
      p.color = Math.random() > 0.6 ? '#ff5e98' : '#ff9ec9';
      p.alpha = 1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife);
      return p.life > 0;
    });

    ctx.globalCompositeOperation = 'lighter';
    pool.draw((p: Particle) => {
      ctx.fillStyle = alphaColor(p.color, p.alpha * 0.7);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  },
};
