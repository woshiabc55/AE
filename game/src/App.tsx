// 像素特遣队 · PIXEL STRIKE —— 场景编排根组件
import { useGame } from "@/state/gameStore";
import { MainMenu } from "@/components/MainMenu";
import { LoadingScreen } from "@/components/LoadingScreen";
import { GameCanvas } from "@/components/GameCanvas";
import { HUD } from "@/components/HUD";
import { PauseMenu } from "@/components/PauseMenu";
import { ResultScreen } from "@/components/ResultScreen";

export default function App() {
  const scene = useGame((s) => s.scene);

  // 主菜单：独立全屏，不挂载游戏画布
  if (scene === "MENU") {
    return <MainMenu />;
  }

  // 其余场景：游戏画布常驻（LOADING/PLAYING/PAUSED/VICTORY/DEFEAT），按需叠加覆盖层
  return (
    <div className="relative h-full w-full overflow-hidden bg-tactical-black">
      <GameCanvas />

      {scene === "LOADING" && <LoadingScreen />}
      {scene === "PLAYING" && <HUD />}
      {scene === "PAUSED" && <PauseMenu />}
      {(scene === "VICTORY" || scene === "DEFEAT") && <ResultScreen />}
    </div>
  );
}
