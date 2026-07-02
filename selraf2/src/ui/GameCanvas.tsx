// 游戏画布：挂载 GameScene + HUD + 暂停菜单 + 对话覆盖层
import { useEffect, useRef, useState } from "react";
import { GameScene } from "@/game/GameScene";
import { useGameStore } from "@/store/useGameStore";
import { HUD } from "./HUD";
import { DialogueOverlay } from "./DialogueOverlay";
import { SettingsPanel } from "./SettingsPanel";
import { PixelButton } from "./PixelButton";

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GameScene | null>(null);
  const [locked, setLocked] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const gameState = useGameStore((s) => s.gameState);
  const settings = useGameStore((s) => s.settings);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const currentMission = useGameStore((s) => s.currentMission);
  const goTo = useGameStore((s) => s.goTo);

  useEffect(() => {
    if (!containerRef.current || !currentMission) return;
    const scene = new GameScene(
      containerRef.current,
      selectedOp,
      currentMission.chapter.mapId,
      currentMission.chapterId,
      currentMission.missionId,
    );
    scene.onLockChange = (l) => setLocked(l);
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.applySettings();
  }, [settings]);

  const requestLock = () => sceneRef.current?.requestLock();

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950">
      <div ref={containerRef} className="absolute inset-0" />
      {/* CRT 后处理 */}
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 bg-noise" />

      {gameState === "playing" && <HUD />}
      <DialogueOverlay />

      {/* 点击锁定提示 */}
      {gameState === "playing" && !locked && (
        <div
          onClick={requestLock}
          className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-void-950/70 backdrop-blur-[1px]"
        >
          <p className="font-pixel text-sm text-tac-400 text-glow-tac animate-flicker mb-3">点击进入战场</p>
          <p className="font-term text-lg text-tac-400/60">鼠标将锁定，按 ESC 暂停</p>
        </div>
      )}

      {/* 暂停菜单 */}
      {gameState === "paused" && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-void-950/85">
          {!showSettings ? (
            <div className="flex w-64 flex-col items-center gap-3 animate-fade-in">
              <h2 className="font-pixel text-base text-tac-400 text-glow-tac mb-2">暂停</h2>
              <PixelButton variant="primary" className="w-full" onClick={requestLock}>继续</PixelButton>
              <PixelButton variant="ghost" className="w-full" onClick={() => setShowSettings(true)}>设置</PixelButton>
              <PixelButton variant="danger" className="w-full" onClick={() => goTo("menu")}>放弃任务</PixelButton>
            </div>
          ) : (
            <SettingsPanel onClose={() => setShowSettings(false)} inGame />
          )}
        </div>
      )}
    </div>
  );
}
