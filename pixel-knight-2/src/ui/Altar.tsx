// 圣痕祭坛：房间清空后三选一词缀（Roguelite 核心抉择）
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { useKeyActions } from "@/ui/useKeyActions";
import { RARITY_COLOR, RARITY_NAME } from "@/data/config";
import type { AffixDef } from "@/data/types";

function AffixCard({ def, onPick }: { def: AffixDef; onPick: () => void }) {
  const color = RARITY_COLOR[def.rarity];
  return (
    <button
      onClick={onPick}
      className="group relative w-56 min-h-[220px] p-5 bg-abyss-900/90 border flex flex-col items-center gap-3 text-center transition-all duration-300 hover:-translate-y-1.5"
      style={{ borderColor: `${color}66`, boxShadow: `0 0 14px ${color}22` }}
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 0%, ${color}22, transparent 70%)` }}
      />
      <span
        className="font-pixel text-[9px] tracking-[0.3em]"
        style={{ color }}
      >
        {RARITY_NAME[def.rarity]}
      </span>
      <div className="w-10 h-10 border flex items-center justify-center" style={{ borderColor: color, boxShadow: `0 0 12px ${color}88` }}>
        <span className="text-xl" style={{ color }}>{def.name.slice(0, 1)}</span>
      </div>
      <h3 className="font-gothic text-lg" style={{ color }}>{def.name}</h3>
      <p className="font-term text-[10px] text-moon/60 leading-relaxed">{def.desc}</p>
      <div className="mt-auto pt-2 font-term text-[9px] text-moon/40">阶 {def.tier}</div>
    </button>
  );
}

export function Altar() {
  const engine = useEngine();
  const choices = useGameStore((s) => s.altarChoices);
  const owned = useGameStore((s) => s.playerAffixes.length);

  useKeyActions({
    Digit1: () => choices[0] && engine.chooseAltar(0),
    Digit2: () => choices[1] && engine.chooseAltar(1),
    Digit3: () => choices[2] && engine.chooseAltar(2),
    Digit4: () => engine.skipAltar(),
    KeyQ: () => engine.skipAltar(),
    Escape: () => engine.skipAltar(),
  }, [choices]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-abyss-950/85 backdrop-blur-[3px] animate-in">
      <div className="flex flex-col items-center gap-1 mb-6">
        <p className="font-pixel text-[10px] tracking-[0.4em] text-stigmata-300 animate-flicker">圣 痕 祭 坛</p>
        <h2 className="font-gothic text-2xl text-stigmata-300" style={{ textShadow: "0 0 16px rgba(232,196,122,0.4)" }}>
          铭刻一道圣痕，铸就此战之魂
        </h2>
        <p className="font-term text-[10px] text-moon/40">已铭 {owned}/6</p>
      </div>

      <div className="flex gap-5">
        {choices.length === 0 && (
          <p className="font-term text-moon/40">祭坛寂静无声…</p>
        )}
        {choices.map((def, i) => (
          <AffixCard key={def.id + i} def={def} onPick={() => engine.chooseAltar(i)} />
        ))}
      </div>

      <button
        onClick={() => engine.skipAltar()}
        className="mt-8 font-gothic text-sm tracking-[0.2em] text-moon/40 hover:text-moon/70 border-b border-transparent hover:border-moon/30 transition-all pb-0.5"
      >
        弃 置 不 取
      </button>
      <p className="font-term text-[9px] text-moon/30 mt-3 tracking-widest">
        按数字键 1 / 2 / 3 铭刻 · 4 或 ESC 弃置
      </p>
    </div>
  );
}
