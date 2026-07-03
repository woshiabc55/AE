// 战绩结算 —— 胜利 / 失败，评级 + 统计 + 破纪录徽章
import { useGame } from "@/state/gameStore";
import { gameBridge } from "@/state/gameBridge";
import { LEVELS } from "@/data/maps";
import { PixelButton } from "./ui/PixelButton";
import { PixelPanel } from "./ui/PixelPanel";

const RANK_COLOR: Record<string, string> = {
  S: "#ffb000",
  A: "#3dd23a",
  B: "#3aa6ff",
  C: "#ff3b3b",
};

export function ResultScreen() {
  const scene = useGame((s) => s.scene);
  const result = useGame((s) => s.result);
  const record = useGame((s) => s.record);
  const levelIndex = useGame((s) => s.levelIndex);
  const levelSubtitle = useGame((s) => s.levelSubtitle);
  const nextLevel = useGame((s) => s.nextLevel);
  const exitToMenu = useGame((s) => s.exitToMenu);

  if (!result) return null;
  const victory = scene === "VICTORY";
  const hasNext = victory && levelIndex < LEVELS.length - 1;
  const acc = result.shots > 0 ? (result.hits / result.shots) * 100 : 0;
  const rankColor = RANK_COLOR[result.rank] ?? "#e8e8d8";
  const mins = Math.floor(result.time / 60);
  const secs = (result.time % 60).toFixed(1);

  const restart = () => gameBridge.current?.restart();
  const next = () => {
    nextLevel();
    // GameCanvas 的 levelIndex useEffect 会接管 loadLevel
  };
  const exit = () => {
    gameBridge.current?.stop();
    exitToMenu();
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 crt-scanlines crt-vignette">
      <div className="w-[460px] max-w-[92vw]">
        <PixelPanel title={victory ? "MISSION COMPLETE · 任务完成" : "MISSION FAILED · 任务失败"}>
          {/* 标题 */}
          <div className="flex flex-col items-center py-2">
            <h2
              className={`font-pixel text-3xl text-stroke ${
                victory ? "text-hud-amber animate-flicker" : "text-hud-red"
              }`}
            >
              {victory ? "VICTORY" : "DEFEAT"}
            </h2>
            <span className="font-mono-pixel text-base text-hud-white/50 mt-1">
              {levelSubtitle}
            </span>
          </div>

          {/* 评级大字 */}
          <div className="my-4 flex items-center justify-center gap-6">
            <div className="flex flex-col items-center">
              <span className="font-pixel text-[9px] text-hud-white/50 mb-1">RANK</span>
              <span
                className="font-pixel text-6xl text-stroke"
                style={{ color: rankColor, textShadow: `0 0 16px ${rankColor}` }}
              >
                {result.rank}
              </span>
            </div>

            {/* 破纪录徽章 */}
            {(record.time || record.kills) && (
              <div className="flex flex-col gap-1">
                {record.time && (
                  <span className="font-pixel text-[9px] text-hud-green border border-hud-green px-2 py-1 bg-tactical-darkgreen">
                    NEW BEST TIME
                  </span>
                )}
                {record.kills && (
                  <span className="font-pixel text-[9px] text-hud-amber border border-hud-amber px-2 py-1 bg-tactical-darkgreen">
                    NEW BEST KILLS
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 统计 */}
          <div className="grid grid-cols-2 gap-2 font-mono-pixel">
            <Stat label="击杀 KILLS" value={`${result.kills} / ${result.totalEnemies}`} color="#ff3b3b" />
            <Stat label="用时 TIME" value={`${mins}:${secs.padStart(4, "0")}`} color="#3aa6ff" />
            <Stat label="命中率 ACC" value={`${acc.toFixed(0)}%`} color="#3dd23a" />
            <Stat
              label="弹道 SHOTS"
              value={`${result.hits}/${result.shots}`}
              color="#ffb000"
            />
          </div>

          {/* 按钮 */}
          <div className="mt-6 flex flex-col gap-3">
            {hasNext && (
              <PixelButton variant="primary" onClick={next} className="w-full">
                ▶ 下一关 / NEXT MISSION
              </PixelButton>
            )}
            <div className="flex gap-3">
              <PixelButton variant="secondary" onClick={restart} className="flex-1">
                ↻ 重开
              </PixelButton>
              <PixelButton variant="danger" onClick={exit} className="flex-1">
                ⏏ 主菜单
              </PixelButton>
            </div>
          </div>
        </PixelPanel>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="border border-hud-amber/25 bg-black/40 px-3 py-2">
      <div className="font-pixel text-[8px] text-hud-white/50">{label}</div>
      <div className="font-mono-pixel text-2xl mt-1" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
