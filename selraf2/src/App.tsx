// 残响 II · SELRAF PROTOCOL — 应用入口
// 第二代：PvE 战役 + 战斗深化 + 内容生态
import { useGameStore } from "@/store/useGameStore";
import { MainMenu } from "@/ui/MainMenu";
import { CampaignMap } from "@/ui/CampaignMap";
import { Barracks } from "@/ui/Barracks";
import { Loadout } from "@/ui/Loadout";
import { Gunsmith } from "@/ui/Gunsmith";
import { TalentTree } from "@/ui/TalentTree";
import { Codex } from "@/ui/Codex";
import { Briefing } from "@/ui/Briefing";
import { GameCanvas } from "@/ui/GameCanvas";
import { ResultScreen } from "@/ui/ResultScreen";
import { SettingsPanel } from "@/ui/SettingsPanel";

export default function App() {
  const gameState = useGameStore((s) => s.gameState);
  const goTo = useGameStore((s) => s.goTo);

  return (
    <div className="h-screen w-screen overflow-hidden bg-void-950 text-tac-400">
      {gameState === "menu" && <MainMenu />}
      {gameState === "campaign" && <CampaignMap />}
      {gameState === "barracks" && <Barracks />}
      {gameState === "loadout" && <Loadout />}
      {gameState === "gunsmith" && <Gunsmith />}
      {gameState === "talents" && <TalentTree />}
      {gameState === "codex" && <Codex />}
      {gameState === "settings" && (
        <div className="h-full w-full flex items-center justify-center">
          <SettingsPanel onClose={() => goTo("menu")} />
        </div>
      )}
      {gameState === "briefing" && <Briefing />}
      {(gameState === "playing" || gameState === "paused") && <GameCanvas />}
      {gameState === "result" && <ResultScreen />}
    </div>
  );
}
