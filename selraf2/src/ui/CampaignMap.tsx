// 战役地图：3 章节选择 + 任务列表 + 进度显示
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import { CAMPAIGN } from "@/content/campaign";
import { MAPS } from "@/content/maps";
import { PixelButton } from "./PixelButton";

export function CampaignMap() {
  const goTo = useGameStore((s) => s.goTo);
  const startMission = useGameStore((s) => s.startMission);
  const profile = inventory.get();

  return (
    <div className="relative h-full w-full overflow-y-auto bg-void-950 p-6">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-pixel text-lg text-tac-400 text-glow-tac">战役 · 残响 II</h2>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>◀ 返回</PixelButton>
        </div>

        <div className="space-y-6">
          {CAMPAIGN.map((ch) => {
            const progress = profile.campaignProgress[ch.id];
            const isLocked = progress?.status === "locked";
            const isCompleted = progress?.status === "completed";
            const mapDef = MAPS[ch.mapId];
            return (
              <div
                key={ch.id}
                className={`border-2 p-4 ${isLocked ? "border-void-600 opacity-40" : isCompleted ? "border-gold-500/60" : "border-tac-500/60"} bg-void-900/70`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className={`font-pixel text-xs ${isCompleted ? "text-gold-400" : "text-tac-400"}`}>
                        第 {ch.index} 章
                      </span>
                      {isCompleted && progress?.bestRank && (
                        <span className="font-pixel text-[10px] text-gold-400 border border-gold-500/60 px-2 py-0.5">
                          {progress.bestRank}
                        </span>
                      )}
                      {isLocked && <span className="font-pixel text-[10px] text-void-600">🔒 锁定</span>}
                    </div>
                    <h3 className="font-pixel text-base text-tac-400 mb-1">{ch.title}</h3>
                    <p className="font-term text-lg text-heretic-400/80">{ch.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-term text-base text-tac-400/60">{mapDef.name}</p>
                    <p className="font-term text-sm text-tac-400/40">尝试 {progress?.attempts ?? 0} 次</p>
                  </div>
                </div>
                <p className="font-term text-base text-tac-400/70 mb-4 leading-snug">{ch.briefing}</p>

                {/* 任务列表 */}
                {!isLocked && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {ch.missions.map((m) => {
                      const completed = progress?.objectivesCompleted.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          disabled={isLocked}
                          onClick={() => {
                            if (!isLocked) startMission(ch.id, m.id);
                          }}
                          className={`text-left border p-3 transition-all ${isLocked ? "border-void-600 cursor-not-allowed" : completed ? "border-gold-500/50 bg-gold-500/10 hover:bg-gold-500/20" : "border-tac-700/50 bg-void-800/60 hover:bg-void-700/80 hover:border-tac-500"}`}
                        >
                          <p className="font-pixel text-[10px] text-tac-400 mb-1">{m.title}</p>
                          <p className="font-term text-sm text-tac-400/60">{m.type}</p>
                          <p className="font-term text-xs text-warn-400/60 mt-1">推荐 LV.{m.recommendedLevel}</p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 奖励预览 */}
                <div className="mt-3 flex items-center gap-4 font-term text-sm">
                  <span className="text-heretic-400">奖励:</span>
                  <span className="text-tac-400/60">XP +{ch.reward.xp}</span>
                  <span className="text-gold-400">{ch.reward.currency} CR</span>
                  <span className="text-tac-400/60">{ch.reward.talentPoints} 天赋点</span>
                  {ch.reward.unlocks && <span className="text-quest-400">解锁 {ch.reward.unlocks.length} 项</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
