// 结算屏幕：评级 + 奖励 + 统计
import { useGameStore } from "@/store/useGameStore";
import { PixelButton } from "./PixelButton";

export function ResultScreen() {
  const goTo = useGameStore((s) => s.goTo);
  const lastResult = useGameStore((s) => s.lastResult);
  if (!lastResult) return null;
  const rankColor = lastResult.rank === "S" ? "#ffd86b" : lastResult.rank === "A" ? "#4fd6c2" : lastResult.rank === "B" ? "#3a8cff" : "#ff8a3d";

  return (
    <div className="relative h-full w-full bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-30" />
      <div className="relative z-10 max-w-md w-full mx-4">
        <div className="text-center mb-6 animate-fade-in">
          <p className="font-pixel text-sm mb-2" style={{ color: lastResult.success ? "#4fd6c2" : "#ff3b5c" }}>
            {lastResult.success ? "任务完成" : "任务失败"}
          </p>
          {lastResult.success && (
            <div className="inline-block border-4 px-8 py-4 animate-quest-pop" style={{ borderColor: rankColor }}>
              <span className="font-pixel text-6xl" style={{ color: rankColor, textShadow: `0 0 20px ${rankColor}` }}>
                {lastResult.rank}
              </span>
            </div>
          )}
        </div>

        <div className="border-2 border-tac-700/50 bg-void-900/70 p-5 space-y-3">
          <div className="flex justify-between font-term text-lg">
            <span className="text-tac-400/60">击杀</span>
            <span className="text-tac-400">{lastResult.kills}</span>
          </div>
          <div className="flex justify-between font-term text-lg">
            <span className="text-tac-400/60">爆头</span>
            <span className="text-gold-400">{lastResult.headshots}</span>
          </div>
          {lastResult.success && (
            <>
              <div className="border-t border-tac-700/40 my-2" />
              <div className="flex justify-between font-term text-lg">
                <span className="text-tac-400/60">XP 奖励</span>
                <span className="text-heretic-400">+{lastResult.xp}</span>
              </div>
              <div className="flex justify-between font-term text-lg">
                <span className="text-tac-400/60">货币奖励</span>
                <span className="text-gold-400">+{lastResult.currency} CR</span>
              </div>
            </>
          )}
        </div>

        <div className="flex gap-3 justify-center mt-6">
          <PixelButton variant="ghost" onClick={() => goTo("campaign")}>战役地图</PixelButton>
          <PixelButton variant="primary" onClick={() => goTo("menu")}>返回主菜单</PixelButton>
        </div>
      </div>
    </div>
  );
}
