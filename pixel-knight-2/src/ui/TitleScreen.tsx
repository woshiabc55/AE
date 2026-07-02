// 标题页：游戏名 + 三大入口（开始轮回 / 圣物殿 / 词鉴阁）+ 存档概览
import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { useKeyActions } from "@/ui/useKeyActions";

function MenuButton({
  label, sub, onClick, accent,
}: { label: string; sub: string; onClick: () => void; accent: string }) {
  return (
    <button
      onClick={onClick}
      className="group relative w-72 py-3 px-5 border bg-abyss-900/70 hover:bg-abyss-800 transition-all duration-300 text-left overflow-hidden"
      style={{ borderColor: `${accent}55` }}
    >
      <div
        className="absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5"
        style={{ background: accent, boxShadow: `0 0 12px ${accent}` }}
      />
      <div className="font-gothic text-xl tracking-[0.25em]" style={{ color: accent }}>
        {label}
      </div>
      <div className="font-term text-[10px] text-moon/50 mt-0.5">{sub}</div>
    </button>
  );
}

export function TitleScreen() {
  const engine = useEngine();
  const save = useGameStore((s) => s.save);

  useEffect(() => {
    engine.refreshSave();
  }, [engine]);

  useKeyActions({
    Digit1: () => engine.startGame(),
    Digit2: () => useGameStore.getState().setPhase("sanctuary"),
    Digit3: () => useGameStore.getState().setPhase("codex"),
  }, [engine]);

  const shards = save.stigmataShards;
  const best = save.bestRun;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-abyss-950/70 backdrop-blur-[2px] animate-in overflow-hidden">
      {/* 飘落圣痕光点 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="absolute w-px h-3 bg-stigmata-300/40 animate-stigmata-fall"
            style={{
              left: `${(i * 53) % 100}%`,
              animationDelay: `${(i % 6) * 0.8}s`,
              animationDuration: `${5 + (i % 4)}s`,
            }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center gap-8 z-10">
        <div className="flex flex-col items-center gap-2">
          <p className="font-pixel text-[10px] tracking-[0.5em] text-halo-500/70 animate-flicker">
            P I X E L &nbsp; K N I G H T
          </p>
          <h1
            className="font-gothic text-7xl font-bold text-stigmata-300 tracking-wider"
            style={{ textShadow: "0 0 30px rgba(232,196,122,0.4), 0 4px 0 #05070f, 0 0 2px #c01828" }}
          >
            圣痕纪元
          </h1>
          <p className="font-gothic italic text-sm text-moon/40 tracking-[0.3em]">
            — Volume II: Stigmata Era —
          </p>
        </div>

        <div className="flex flex-col gap-3 items-center">
          <MenuButton
            label="开 始 轮 回"
            sub="投身圣痕之战，于一章章死亡与重生间铸就神格"
            accent="#e8c47a"
            onClick={() => engine.startGame()}
          />
          <MenuButton
            label="圣 物 殿"
            sub="以圣痕晶烙刻永久天赋，跨轮回长存"
            accent="#b989ff"
            onClick={() => useGameStore.getState().setPhase("sanctuary")}
          />
          <MenuButton
            label="词 鉴 阁"
            sub="所历之敌、所铭之痕，皆载于此"
            accent="#5fd0ff"
            onClick={() => useGameStore.getState().setPhase("codex")}
          />
        </div>

        <div className="flex items-center gap-6 font-term text-[11px] text-moon/50 mt-2">
          <span>圣痕晶 <b className="text-stigmata-300 text-base">{shards}</b></span>
          <span className="text-abyss-600">|</span>
          <span>已铭天赋 <b className="text-umbra-400">{save.unlockedPermas.length}</b></span>
          <span className="text-abyss-600">|</span>
          <span>最远抵达 第<b className="text-blood-400">{best.chapter || "—"}</b>章</span>
        </div>
      </div>

      <p className="absolute bottom-3 font-term text-[9px] text-moon/30 tracking-widest">
        A/D 移动 · J 攻击 · Space 跳跃(二段) · Shift 冲刺 · Q/E/R/F/V/C/X/Z 释放技能
      </p>
    </div>
  );
}
