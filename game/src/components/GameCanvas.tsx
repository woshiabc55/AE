import { useEffect, useRef } from "react";
import { Game } from "@/game/Game";
import { useGame } from "@/state/gameStore";
import { gameBridge } from "@/state/gameBridge";

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const levelIndex = useGame((s) => s.levelIndex);
  const scene = useGame((s) => s.scene);
  const locked = useGame((s) => s.locked);

  // 创建游戏实例 + 按关卡加载
  useEffect(() => {
    const canvas = canvasRef.current!;
    if (!gameRef.current) {
      gameRef.current = new Game(canvas);
      gameBridge.current = gameRef.current;
      gameRef.current.start();
      gameRef.current.loadLevel(levelIndex);
    }
    const onResize = () => gameRef.current?.resize();
    window.addEventListener("resize", onResize);
    requestAnimationFrame(() => gameRef.current?.resize());
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 关卡切换（仅在实例已存在且 levelIndex 变化时触发）
  useEffect(() => {
    if (gameRef.current) gameRef.current.loadLevel(levelIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelIndex]);

  // 卸载时销毁
  useEffect(
    () => () => {
      gameRef.current?.stop();
      gameRef.current = null;
      gameBridge.current = null;
    },
    [],
  );

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvasRef}
        onClick={() => {
          if (scene === "PLAYING" && !locked) gameRef.current?.requestLock();
        }}
        className="block h-full w-full cursor-crosshair"
      />
      {/* 战斗激活提示 */}
      {scene === "PLAYING" && !locked && <EngageOverlay />}
    </div>
  );
}

function EngageOverlay() {
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[1px]">
      <p className="font-pixel text-hud-amber text-sm tracking-widest animate-flicker">
        点击进入战斗
      </p>
      <p className="font-mono-pixel text-2xl text-hud-white/70 mt-3">
        CLICK TO ENGAGE
      </p>
      <p className="font-mono-pixel text-lg text-hud-white/40 mt-6">
        WASD 移动 · 鼠标转向 · 左键射击 · R 换弹 · ESC 暂停
      </p>
    </div>
  );
}
