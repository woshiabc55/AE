// 暂停覆盖层：冻结画面 + 继续 / 重开 / 返回标题
import { useEngine } from "@/ui/EngineContext";
import { useGameStore } from "@/store/useGameStore";

export function PauseOverlay() {
  const engine = useEngine();
  const chapter = useGameStore((s) => s.chapter);
  const room = useGameStore((s) => s.room);
  const shards = useGameStore((s) => s.shards);

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-abyss-950/80 backdrop-blur-[3px] animate-in">
      <div className="flex flex-col items-center gap-6">
        <p className="font-pixel text-[10px] tracking-[0.5em] text-stigmata-300/70 animate-flicker">
          P A U S E D
        </p>
        <h1
          className="font-gothic text-5xl text-stigmata-300 tracking-wider"
          style={{ textShadow: "0 0 24px rgba(232,196,122,0.4), 0 4px 0 #05070f" }}
        >
          轮 回 凝 滞
        </h1>
        <div className="flex gap-6 font-term text-[11px] text-moon/50 mb-2">
          <span>第 {chapter} 章 · 第 {room} 间</span>
          <span className="text-abyss-600">|</span>
          <span>圣痕晶 {shards}</span>
        </div>
        <div className="flex flex-col gap-3 mt-2">
          <PauseButton label="继 续 战 斗" hint="ESC / P" accent="#e8c47a" onClick={() => engine.togglePause()} />
          <PauseButton label="重 启 本 局" hint="" accent="#b989ff" onClick={() => engine.restart()} />
          <PauseButton label="返 回 圣 殿" hint="" accent="#5fd0ff" onClick={() => engine.toTitle()} />
        </div>
        <p className="font-term text-[9px] text-moon/30 mt-4 tracking-widest">
          按 ESC 或 P 继续战斗
        </p>
      </div>
    </div>
  );
}

function PauseButton({
  label, hint, accent, onClick,
}: { label: string; hint: string; accent: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative w-64 py-2.5 px-5 border bg-abyss-900/70 hover:bg-abyss-800 transition-all duration-200 text-left"
      style={{ borderColor: `${accent}55` }}
    >
      <div
        className="absolute left-0 top-0 h-full w-1 group-hover:w-1.5 transition-all duration-200"
        style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
      />
      <div className="flex items-center justify-between">
        <span className="font-gothic text-base tracking-[0.2em]" style={{ color: accent }}>{label}</span>
        {hint && <span className="font-term text-[9px] text-moon/40">{hint}</span>}
      </div>
    </button>
  );
}
