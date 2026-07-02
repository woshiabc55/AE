import { useGameStore } from "@/store/useGameStore";
import { MainMenu } from "@/components/MainMenu";
import { ModeSelect } from "@/components/ModeSelect";
import { OperatorSelect } from "@/components/OperatorSelect";
import { Inventory } from "@/components/Inventory";
import { Gunsmith } from "@/components/Gunsmith";
import { Operations } from "@/components/Operations";
import { Shop } from "@/components/Shop";
import { Architecture } from "@/components/Architecture";
import { AssetLibrary } from "@/components/AssetLibrary";
import { GameCanvas } from "@/components/GameCanvas";
import { ResultScreen } from "@/components/ResultScreen";

export default function App() {
  const gameState = useGameStore((s) => s.gameState);

  return (
    <div className="h-full w-full">
      {gameState === "menu" && <MainMenu />}
      {gameState === "mode" && <ModeSelect />}
      {gameState === "operator" && <OperatorSelect />}
      {gameState === "inventory" && <Inventory />}
      {gameState === "gunsmith" && <Gunsmith />}
      {gameState === "operations" && <Operations />}
      {gameState === "shop" && <Shop />}
      {gameState === "architecture" && <Architecture />}
      {gameState === "assets" && <AssetLibrary />}
      {(gameState === "playing" || gameState === "paused") && <GameCanvas />}
      {gameState === "matchEnd" && <ResultScreen />}
    </div>
  );
}
