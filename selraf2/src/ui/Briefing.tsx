// 任务简报：任务开始前展示简报 + 推荐配置
import { useGameStore } from "@/store/useGameStore";
import { CAMPAIGN } from "@/content/campaign";
import { MAPS } from "@/content/maps";
import { OPERATORS } from "@/content/operators";
import { PixelButton } from "./PixelButton";

export function Briefing() {
  const goTo = useGameStore((s) => s.goTo);
  const currentMission = useGameStore((s) => s.currentMission);
  const selectedOp = useGameStore((s) => s.selectedOp);
  if (!currentMission) return null;
  const { chapter, missionId } = currentMission;
  const mission = chapter.missions.find((m) => m.id === missionId);
  if (!mission) return null;
  const mapDef = MAPS[chapter.mapId];
  const opDef = OPERATORS[selectedOp];

  return (
    <div className="relative h-full w-full overflow-y-auto bg-void-950 p-6">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-30" />
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <p className="font-pixel text-[10px] text-heretic-400 mb-2">任务简报</p>
          <h2 className="font-pixel text-xl text-tac-400 text-glow-tac">{mission.title}</h2>
          <p className="font-term text-lg text-tac-400/60 mt-1">第 {chapter.index} 章 · {chapter.title}</p>
        </div>

        <div className="border-2 border-heretic-500/50 bg-void-900/70 p-5 mb-4">
          <h3 className="font-pixel text-[10px] text-heretic-400 mb-3">任务目标</h3>
          <div className="space-y-2">
            {mission.objectives.map((o) => (
              <div key={o.id} className="flex items-center gap-3 font-term text-lg text-tac-400/80">
                <span className="text-heretic-400">▸</span>
                <span>{o.text}</span>
                {o.optional && <span className="font-term text-sm text-gold-400/60">(可选)</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="border border-tac-700/50 bg-void-900/70 p-4">
            <p className="font-pixel text-[9px] text-tac-400/60 mb-2">推荐配置</p>
            <p className="font-term text-lg text-tac-400">干员: <span style={{ color: opDef.color }}>{opDef.name}</span></p>
            <p className="font-term text-lg text-tac-400">等级: <span className="text-heretic-400">LV.{mission.recommendedLevel}</span></p>
            <p className="font-term text-lg text-tac-400">战力: <span className="text-warn-400">{mission.recommendedPower}</span></p>
          </div>
          <div className="border border-tac-700/50 bg-void-900/70 p-4">
            <p className="font-pixel text-[9px] text-tac-400/60 mb-2">战场</p>
            <p className="font-term text-lg text-tac-400">{mapDef.name}</p>
            <p className="font-term text-base text-tac-400/60 mt-1">{mapDef.desc}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {mapDef.features.map((f) => (
                <span key={f} className="font-term text-sm text-heretic-400/70 border border-heretic-700/40 px-2">{f}</span>
              ))}
            </div>
          </div>
        </div>

        {mission.failCondition && (
          <div className="border border-bravo-500/50 bg-bravo-500/10 p-3 mb-6">
            <p className="font-pixel text-[9px] text-bravo-400">失败条件</p>
            <p className="font-term text-lg text-bravo-400/80 mt-1">
              {mission.failCondition === "playerDeath" ? "玩家死亡" : mission.failCondition === "alertMax" ? "警戒度满" : mission.failCondition}
            </p>
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <PixelButton variant="ghost" onClick={() => goTo("campaign")}>◀ 返回</PixelButton>
          <PixelButton variant="primary" onClick={() => goTo("playing")}>开始任务 ▶</PixelButton>
        </div>
      </div>
    </div>
  );
}
