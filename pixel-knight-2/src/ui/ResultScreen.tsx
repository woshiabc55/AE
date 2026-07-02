// 结算页：死亡 / 通关 / 章节通过 三态共用
import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { useKeyActions } from "@/ui/useKeyActions";

export function ResultScreen() {
  const engine = useEngine();
  const phase = useGameStore((s) => s.phase);
  const runShards = useGameStore((s) => s.shards);
  const score = useGameStore((s) => s.score);
  const chapter = useGameStore((s) => s.chapter);
  const save = useGameStore((s) => s.save);

  useEffect(() => {
    engine.refreshSave();
  }, [engine]);

  useKeyActions({
    Enter: () => {
      if (phase === "bossDefeated") engine.continueToNextChapter();
      else engine.restart();
    },
    Escape: () => {
      if (phase !== "bossDefeated") engine.toTitle();
    },
  }, [phase]);

  const isDeath = phase === "death";
  const isVictory = phase === "victory";
  const isBossDefeated = phase === "bossDefeated";

  const earned = isDeath ? Math.floor(runShards * 0.5) : runShards;
  const accent = isDeath ? "#c01828" : isVictory ? "#e8c47a" : "#b989ff";
  const title = isDeath ? "轮 回 终 焉" : isVictory ? "圣 痕 圆 满" : "章 节 贯 通";
  const subtitle = isDeath
    ? "圣痕未圆，魂归尘土。所余之力化为晶屑，铭于圣物殿。"
    : isVictory
    ? "六界既定，神格既成。圣痕纪元，由你书写。"
    : " Boss 既陨，前路尚远。整装再战，向下一章进发。";

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-abyss-950/90 backdrop-blur-[3px] animate-in overflow-hidden">
      {/* 背景光晕 */}
      <div
        className="absolute w-[60%] h-[60%] rounded-full pointer-events-none opacity-30 blur-3xl"
        style={{ background: `radial-gradient(circle, ${accent}44, transparent 70%)` }}
      />

      <div className="relative flex flex-col items-center gap-6 z-10">
        <p className="font-pixel text-[10px] tracking-[0.5em] animate-flicker" style={{ color: accent }}>
          {isDeath ? "Y O U &nbsp; D I E D" : isVictory ? "V I C T O R Y" : "C H A P T E R &nbsp; C L E A R"}
        </p>
        <h1
          className="font-gothic text-6xl font-bold tracking-wider"
          style={{ color: accent, textShadow: `0 0 30px ${accent}66, 0 4px 0 #05070f` }}
        >
          {title}
        </h1>
        <p className="font-gothic italic text-sm text-moon/50 text-center max-w-md leading-relaxed px-6">
          {subtitle}
        </p>

        {/* 战报 */}
        <div className="flex gap-8 mt-2 px-8 py-4 border border-abyss-700 bg-abyss-900/60">
          <Stat label="抵达章节" value={String(chapter)} color="#b989ff" />
          <Stat label="击杀得分" value={String(score)} color="#e8c47a" />
          {!isBossDefeated && <Stat label="本战圣痕晶" value={`+${earned}`} color="#e8c47a" />}
        </div>

        {!isBossDefeated && (
          <div className="font-term text-[11px] text-moon/50">
            圣痕晶总藏 <b className="text-stigmata-300 text-base ml-1">{save.stigmataShards}</b>
          </div>
        )}

        <div className="flex gap-4 mt-4">
          {isBossDefeated ? (
            <button
              onClick={() => engine.continueToNextChapter()}
              className="px-8 py-3 font-gothic text-lg tracking-[0.2em] text-abyss-950 bg-umbra-400 hover:bg-umbra-400/90 transition-all"
              style={{ boxShadow: "0 0 20px rgba(185,137,255,0.4)" }}
            >
              前 往 下 一 章
            </button>
          ) : (
            <>
              <button
                onClick={() => engine.restart()}
                className="px-8 py-3 font-gothic text-lg tracking-[0.2em] text-abyss-950 bg-stigmata-300 hover:bg-stigmata-300/90 transition-all"
                style={{ boxShadow: "0 0 20px rgba(232,196,122,0.4)" }}
              >
                再 次 轮 回
              </button>
              <button
                onClick={() => engine.toTitle()}
                className="px-8 py-3 font-gothic text-lg tracking-[0.2em] text-moon/60 border border-abyss-600 hover:border-moon/40 hover:text-moon transition-all"
              >
                返 回 圣 殿
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-term text-[9px] text-moon/40 tracking-widest">{label}</span>
      <span className="font-gothic text-2xl font-bold" style={{ color }}>{value}</span>
    </div>
  );
}
