import type { ChapterRenderer, Particle } from '../types';
import { alphaColor, lerpColor } from '../lib/palette';

let lastSpawn = 0;

export const pulseRenderer: ChapterRenderer = {
  id: 'pulse',
  setup() {
    lastSpawn = 0;
  },
  render({ ctx, width, height, pool }, localTime, _progress) {
    if (localTime < 0.1) lastSpawn = 0;

    const cx = width / 2;
    const cy = height / 2;
    const beat = Math.sin(localTime * 1.2) * 0.5 + 0.5;
    const breathe = Math.sin(localTime * 0.35) * 0.5 + 0.5;

    // concentric rings
    ctx.globalCompositeOperation = 'screen';
    const maxR = Math.min(width, height) * 0.6;
    for (let i = 0; i < 5; i++) {
      const ringR = maxR * (0.15 + i * 0.18 + beat * 0.08);
      const thickness = 8 + breathe * 12;
      const gradient = ctx.createRadialGradient(cx, cy, ringR - thickness, cx, cy, ringR + thickness);
      const col = lerpColor('#00d2ff', '#0055ff', i / 4);
      gradient.addColorStop(0, alphaColor(col, 0));
      gradient.addColorStop(0.5, alphaColor(col, 0.35 + beat * 0.2));
      gradient.addColorStop(1, alphaColor(col, 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR + thickness, 0, Math.PI * 2);
      ctx.arc(cx, cy, ringR - thickness, 0, Math.PI * 2, true);
      ctx.fill();
    }

    // spawn particles on rings
    const targetCount = Math.floor(localTime * 80);
    while (lastSpawn < targetCount) {
      lastSpawn++;
      const p = pool.obtain();
      const ringIndex = Math.floor(Math.random() * 5);
      const ringR = maxR * (0.15 + ringIndex * 0.18);
      const angle = Math.random() * Math.PI * 2;
      p.x = cx + Math.cos(angle) * ringR;
      p.y = cy + Math.sin(angle) * ringR;
      const orbitSpeed = (2 + ringIndex) * (Math.random() > 0.5 ? 1 : -1);
      p.vx = -Math.sin(angle) * orbitSpeed;
      p.vy = Math.cos(angle) * orbitSpeed;
      p.life = 2 + Math.random() * 3;
      p.maxLife = p.life;
      p.size = 1.2 + Math.random() * 2;
      p.color = ringIndex % 2 === 0 ? '#00d2ff' : '#a6f6ff';
      p.alpha = 1;
    }

    pool.update(1 / 60, (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1 / 60;
      p.alpha = Math.max(0, p.life / p.maxLife);
      return p.life > 0;
    });

    ctx.globalCompositeOperation = 'lighter';
    pool.draw((p: Particle) => {
      ctx.fillStyle = alphaColor(p.color, p.alpha * 0.8);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  },
};
