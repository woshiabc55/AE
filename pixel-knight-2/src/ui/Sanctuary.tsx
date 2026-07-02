// 圣物殿：永久天赋树。以圣痕晶烙刻跨轮回长存的天赋节点
import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { PERMA_NODES } from "@/data/perma";

export function Sanctuary() {
  const engine = useEngine();
  const save = useGameStore((s) => s.save);

  useEffect(() => {
    engine.refreshSave();
  }, [engine]);

  const shards = save.stigmataShards;
  const unlocked = new Set(save.unlockedPermas);

  return (
    <div className="absolute inset-0 flex flex-col bg-abyss-950/95 backdrop-blur-[2px] animate-in overflow-hidden">
      {/* 顶栏 */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-umbra-700/40">
        <div className="flex items-center gap-4">
          <button
            onClick={() => engine.toTitle()}
            className="font-term text-xs text-moon/50 hover:text-moon transition-colors"
          >
            ← 返 回
          </button>
          <h1 className="font-gothic text-2xl text-umbra-400 tracking-wider" style={{ textShadow: "0 0 14px rgba(185,137,255,0.4)" }}>
            圣 物 殿
          </h1>
        </div>
        <div className="font-term text-sm">
          圣痕晶 <b className="text-stigmata-300 text-lg ml-1">{shards}</b>
        </div>
      </div>

      {/* 天赋节点列表 */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <p className="font-gothic italic text-xs text-moon/40 mb-6 max-w-2xl leading-relaxed">
          圣物殿之力跨轮回长存。所烙之天赋将注入每一次轮回的初始之躯。前置天赋未铭者，后续不可触碰。
        </p>
        <div className="grid grid-cols-2 gap-4 max-w-5xl">
          {PERMA_NODES.map((node) => {
            const isUnlocked = unlocked.has(node.id);
            const requiresMet = !node.requires || node.requires.every((r) => unlocked.has(r));
            const canAfford = shards >= node.cost;
            const canUnlock = !isUnlocked && requiresMet && canAfford;
            const accent = isUnlocked ? "#3ddc84" : requiresMet ? "#b989ff" : "#3a4878";
            return (
              <button
                key={node.id}
                onClick={canUnlock ? () => engine.unlockPerma(node.id) : undefined}
                disabled={!canUnlock}
                className={`relative p-4 border text-left transition-all duration-300 ${
                  canUnlock ? "hover:-translate-y-0.5 cursor-pointer bg-abyss-800/80" : isUnlocked ? "bg-abyss-800/60" : "bg-abyss-900/60 cursor-not-allowed opacity-70"
                }`}
                style={{ borderColor: `${accent}66`, boxShadow: isUnlocked ? `0 0 10px ${accent}33` : "none" }}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-gothic text-base" style={{ color: isUnlocked ? "#3ddc84" : requiresMet ? "#b989ff" : "#5a6280" }}>
                    {node.name}
                  </h3>
                  <span className="font-term text-[10px] whitespace-nowrap" style={{ color: isUnlocked ? "#3ddc84" : canAfford ? "#e8c47a" : "#c01828" }}>
                    {isUnlocked ? "已铭" : `${node.cost}晶`}
                  </span>
                </div>
                <p className="font-term text-[10px] text-moon/55 leading-relaxed mt-1.5">{node.desc}</p>
                {node.requires && node.requires.length > 0 && (
                  <p className="font-term text-[9px] text-moon/30 mt-2">
                    前置：{node.requires.map((r) => {
                      const req = PERMA_NODES.find((n) => n.id === r);
                      return req?.name ?? r;
                    }).join("、")}
                    {requiresMet ? "" : "（未铭）"}
                  </p>
                )}
                {canUnlock && (
                  <span className="absolute right-3 bottom-3 font-term text-[9px] text-stigmata-300 animate-flicker">点击烙刻 →</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
