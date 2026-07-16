import type { ObjectPool, Particle } from '../types';

export function createPool(initialSize = 2000): ObjectPool {
  const particles: Particle[] = [];
  for (let i = 0; i < initialSize; i++) {
    particles.push(createParticle());
  }

  let activeCount = 0;

  function createParticle(): Particle {
    return {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 1,
      color: '#ffffff',
      alpha: 1,
      angle: 0,
      spin: 0,
    };
  }

  function swap(i: number, j: number) {
    const tmp = particles[i];
    particles[i] = particles[j];
    particles[j] = tmp;
  }

  return {
    particles,
    obtain: () => {
      let p: Particle;
      if (activeCount < particles.length) {
        p = particles[activeCount];
      } else {
        p = createParticle();
        particles.push(p);
      }
      activeCount++;
      p.x = 0;
      p.y = 0;
      p.vx = 0;
      p.vy = 0;
      p.life = 1;
      p.maxLife = 1;
      p.size = 1;
      p.color = '#ffffff';
      p.alpha = 1;
      p.angle = 0;
      p.spin = 0;
      return p;
    },
    release: (p: Particle) => {
      const idx = particles.indexOf(p);
      if (idx >= 0 && idx < activeCount) {
        swap(idx, activeCount - 1);
        activeCount--;
      }
      p.life = -1;
      p.alpha = 0;
    },
    reset: () => {
      activeCount = 0;
      for (const p of particles) {
        p.life = -1;
        p.alpha = 0;
      }
    },
    update: (dt: number, fn: (p: Particle, dt: number) => boolean) => {
      let i = 0;
      while (i < activeCount) {
        const p = particles[i];
        if (fn(p, dt)) {
          i++;
        } else {
          swap(i, activeCount - 1);
          activeCount--;
        }
      }
    },
    draw: (fn: (p: Particle) => void) => {
      for (let i = 0; i < activeCount; i++) {
        fn(particles[i]);
      }
    },
  };
}
