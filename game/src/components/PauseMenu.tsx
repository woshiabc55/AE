// 暂停菜单 —— 继续 / 重开 / 设置 / 回主菜单
import { useState } from "react";
import { useGame } from "@/state/gameStore";
import { gameBridge } from "@/state/gameBridge";
import { PixelButton } from "./ui/PixelButton";
import { PixelPanel } from "./ui/PixelPanel";
import { SettingsPanel } from "./SettingsPanel";

export function PauseMenu() {
  const [showSettings, setShowSettings] = useState(false);
  const exitToMenu = useGame((s) => s.exitToMenu);
  const levelSubtitle = useGame((s) => s.levelSubtitle);

  const resume = () => gameBridge.current?.resume();
  const restart = () => gameBridge.current?.restart();
  const exit = () => {
    gameBridge.current?.stop();
    exitToMenu();
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 crt-scanlines">
      <div className="w-[380px] max-w-[92vw]">
        <PixelPanel title="PAUSED · 已暂停">
          <div className="flex flex-col items-center gap-1 py-3">
            <span className="font-pixel text-2xl text-hud-amber text-stroke">‖‖</span>
            <span className="font-mono-pixel text-lg text-hud-white/60 mt-1">
              {levelSubtitle}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <PixelButton variant="primary" onClick={resume} className="w-full">
              ▶ 继续 / RESUME
            </PixelButton>
            <PixelButton variant="secondary" onClick={restart} className="w-full">
              ↻ 重新开始 / RESTART
            </PixelButton>
            <PixelButton variant="ghost" onClick={() => setShowSettings(true)} className="w-full">
              ⚙ 设置 / SETTINGS
            </PixelButton>
            <PixelButton variant="danger" onClick={exit} className="w-full">
              ⏏ 回主菜单 / ABORT
            </PixelButton>
          </div>

          <p className="mt-5 text-center font-mono-pixel text-sm text-hud-white/40">
            按 ESC 或点击继续以重返战斗
          </p>
        </PixelPanel>
      </div>

      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  );
}
