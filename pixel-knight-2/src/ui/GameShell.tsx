// 游戏外壳：承载 Canvas + 引擎生命周期 + 按 phase 路由到各 UI 覆盖层
// Canvas 始终挂载（引擎每帧命令式绘制），覆盖层按相位条件渲染

import { useEffect, useRef, useState } from "react";
import { GameEngine } from "@/game/GameEngine";
import { useGameStore } from "@/store/useGameStore";
import { EngineContext } from "@/ui/EngineContext";
import { sfx } from "@/engine/Audio";
import { VIEW_W, VIEW_H } from "@/data/config";
import { HUD } from "@/ui/HUD";
import { TitleScreen } from "@/ui/TitleScreen";
import { Altar } from "@/ui/Altar";
import { Shop } from "@/ui/Shop";
import { ResultScreen } from "@/ui/ResultScreen";
import { Sanctuary } from "@/ui/Sanctuary";
import { Codex } from "@/ui/Codex";
import { TransitionIntro } from "@/ui/TransitionIntro";
import { PauseOverlay } from "@/ui/PauseOverlay";
import { Camp } from "@/ui/Camp";

export function GameShell() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<GameEngine | null>(null);
  const phase = useGameStore((s) => s.phase);

  useEffect(() => {
    if (!canvasRef.current) return;
    const eng = new GameEngine(canvasRef.current);
    eng.start();
    setEngine(eng);
    // 浏览器自动播放策略：首次用户交互后初始化音频上下文
    const initAudio = () => sfx.init();
    window.addEventListener("pointerdown", initAudio, { once: true });
    window.addEventListener("keydown", initAudio, { once: true });
    return () => {
      eng.destroy();
      window.removeEventListener("pointerdown", initAudio);
      window.removeEventListener("keydown", initAudio);
    };
  }, []);

  return (
    <EngineContext.Provider value={engine}>
      <div className="w-screen h-screen bg-black flex items-center justify-center overflow-hidden select-none">
        <div
          className="relative shadow-[0_0_80px_rgba(0,0,0,0.9)]"
          style={{ width: "min(100vw, calc(100vh * 16 / 9))", aspectRatio: "16 / 9" }}
        >
          <canvas
            ref={canvasRef}
            width={VIEW_W}
            height={VIEW_H}
            className="absolute inset-0 w-full h-full bg-abyss-950"
          />

          {/* UI 覆盖层（引擎就绪后才挂载，避免 useEngine 取到 null） */}
          <div className="absolute inset-0">
            {engine && (
              <>
                {phase === "title" && <TitleScreen />}
                {phase === "sanctuary" && <Sanctuary />}
                {phase === "codex" && <Codex />}
                {(phase === "runIntro" || phase === "bossIntro" || phase === "roomIntro") && (
                  <TransitionIntro isBoss={phase === "bossIntro"} />
                )}
                {(phase === "playing" || phase === "paused") && <HUD />}
                {phase === "paused" && <PauseOverlay />}
                {phase === "altar" && <Altar />}
                {phase === "shop" && <Shop />}
                {phase === "camp" && <Camp />}
                {(phase === "death" || phase === "victory" || phase === "bossDefeated") && (
                  <ResultScreen />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </EngineContext.Provider>
  );
}
