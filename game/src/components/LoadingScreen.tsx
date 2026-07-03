// 关卡加载过渡界面
import { useEffect, useState } from "react";
import { useGame } from "@/state/gameStore";

export function LoadingScreen() {
  const subtitle = useGame((s) => s.levelSubtitle);
  const levelIndex = useGame((s) => s.levelIndex);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(100, ((t - start) / 380) * 100);
      setPct(p);
      if (p < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-tactical-black crt-scanlines">
      <div className="flex flex-col items-center gap-6">
        <div className="font-pixel text-[10px] text-hud-amber/70 tracking-widest">
          MISSION {String(levelIndex + 1).padStart(2, "0")}
        </div>
        <h2 className="font-pixel text-xl text-hud-amber text-stroke animate-flicker">
          {subtitle}
        </h2>

        {/* 加载进度条 */}
        <div className="mt-4 w-80 max-w-[80vw]">
          <div className="flex items-center justify-between font-mono-pixel text-sm text-hud-white/60 mb-1">
            <span>LOADING</span>
            <span className="text-hud-amber">{Math.floor(pct)}%</span>
          </div>
          <div className="h-3 w-full border-2 border-hud-amber/60 bg-black/60 p-[2px]">
            <div
              className="h-full bg-hud-amber transition-[width] duration-75"
              style={{ width: `${pct}%`, boxShadow: "0 0 6px #ffb000" }}
            />
          </div>
        </div>

        <p className="font-mono-pixel text-lg text-hud-white/40 mt-2">
          正在部署战术单位…
        </p>
      </div>
    </div>
  );
}
