import type { ChapterRenderer, Particle } from '../types';
import { alphaColor } from '../lib/palette';

let lastSpawn = 0;

export const returnRenderer: ChapterRenderer = {
  id: 'return',
  setup() {
    lastSpawn = 0;
  },
  render({ ctx, width, height, pool }, localTime, progress) {
    if (localTime < 0.1) lastSpawn = 0;

    const cx = width / 2;
    const cy = height / 2;

    // horizontal line of light converging
    const lineY = cy;
    const lineWidth = width * (1 - progress * 0.95);
    const lineAlpha = Math.sin(progress * Math.PI);

    ctx.globalCompositeOperation = 'screen';
    const gradient = ctx.createLinearGradient(cx - lineWidth / 2, lineY, cx + lineWidth / 2, lineY);
    gradient.addColorStop(0, alphaColor('#ffffff', 0));
    gradient.addColorStop(0.5, alphaColor('#ffffff', 0.4 * lineAlpha));
    gradient.addColorStop(1, alphaColor('#ffffff', 0));
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2 + (1 - progress) * 8;
    ctx.beginPath();
    ctx.moveTo(cx - lineWidth / 2, lineY);
    ctx.lineTo(cx + lineWidth / 2, lineY);
    ctx.stroke();

    // faint particles flowing into the line
    const targetCount = Math.floor(localTime * 40);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      p.x = Math.random() * width;
      p.y = Math.random() * height;
      const dx = cx - p.x;
      const dy = lineY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy) + 0.1;
      const speed = 20 + Math.random() * 40;
      p.vx = (dx / dist) * speed;
      p.vy = (dy / dist) * speed;
      p.life = 2 + Math.random() * 3;
      p.maxLife = p.life;
      p.size = 1 + Math.random() * 1.5;
      p.color = '#ffffff';
      p.alpha = 1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 1.02;
      p.vy *= 1.02;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife) * (1 - progress);
      return p.life > 0;
    });

    ctx.globalCompositeOperation = 'lighter';
    pool.draw((p: Particle) => {
      ctx.fillStyle = alphaColor(p.color, p.alpha * 0.7);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // final darkening overlay
    if (progress > 0.7) {
      const dark = (progress - 0.7) / 0.3;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = alphaColor('#030305', dark * 0.9);
      ctx.fillRect(0, 0, width, height);
    }
  },
};
