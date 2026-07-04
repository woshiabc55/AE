import { useMemo } from 'react';

interface PetalLayerProps {
  count?: number;
}

// 全局樱花飘落粒子层
export default function PetalLayer({ count = 18 }: PetalLayerProps) {
  const petals = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const left = Math.random() * 100;
      const duration = 8 + Math.random() * 10;
      const delay = -Math.random() * duration;
      const drift = (Math.random() - 0.5) * 200;
      const size = 8 + Math.random() * 10;
      const opacity = 0.5 + Math.random() * 0.5;
      return { i, left, duration, delay, drift, size, opacity };
    });
  }, [count]);

  return (
    <div className="petal-layer" aria-hidden="true">
      {petals.map(p => (
        <span
          key={p.i}
          className="petal"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            ['--drift' as any]: `${p.drift}px`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
