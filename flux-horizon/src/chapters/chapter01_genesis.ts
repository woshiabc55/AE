import type { ChapterRenderer, Particle } from '../types';
import { alphaColor, lerpColor } from '../lib/palette';

let lastSpawn = 0;

export const genesisRenderer: ChapterRenderer = {
  id: 'genesis',
  setup() {
    lastSpawn = 0;
  },
  render({ ctx, width, height, pool }, localTime, progress) {
    if (localTime < 0.1) lastSpawn = 0;

    const cx = width / 2;
    const cy = height / 2;
    const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    const baseRadius = Math.min(width, height) * (0.05 + eased * 0.55);

    // central expanding glow
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius * 1.6);
    const coreColor = lerpColor('#ff4d00', '#ff8c00', Math.sin(localTime * 0.3) * 0.5 + 0.5);
    glow.addColorStop(0, alphaColor(coreColor, 0.85));
    glow.addColorStop(0.35, alphaColor('#ff5e00', 0.25));
    glow.addColorStop(1, alphaColor('#ff4d00', 0));
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, baseRadius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // spawn slow drifting particles
    const targetCount = Math.floor(localTime * 45);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * baseRadius * 0.2;
      p.x = cx + Math.cos(angle) * dist;
      p.y = cy + Math.sin(angle) * dist;
      const speed = 8 + Math.random() * 30;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 4 + Math.random() * 5;
      p.maxLife = p.life;
      p.size = 1 + Math.random() * 2.5;
      p.color = Math.random() > 0.5 ? '#ff4d00' : '#ffcc00';
      p.alpha = 1;
      p.spin = (Math.random() - 0.5) * 0.1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.vy *= 0.99;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife) * (1 - progress * 0.7);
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
