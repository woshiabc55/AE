import { useEffect, useRef } from "react";

// 监控雪花噪点（轻量 canvas，低帧率刷新）
export default function StaticNoise({ opacity = 0.18 }: { opacity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let last = 0;
    const W = 160;
    const H = 120;
    canvas.width = W;
    canvas.height = H;

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 90) return; // ~11fps，省 CPU
      last = t;
      const img = ctx.createImageData(W, H);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full pointer-events-none"
      style={{ opacity, mixBlendMode: "screen", imageRendering: "pixelated" }}
    />
  );
}
