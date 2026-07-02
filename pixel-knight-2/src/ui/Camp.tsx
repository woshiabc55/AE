// 营地枢纽：章节间的休息区
// 可与 NPC 对话（推进剧情 / 获得祝福）、查看本章主线、篝火休整、出发前往下一章
import { useState } from "react";
import { useEngine } from "@/ui/EngineContext";
import { useGameStore } from "@/store/useGameStore";
import { DialogueBox } from "@/ui/DialogueBox";
import { useKeyActions } from "@/ui/useKeyActions";
import { sfx } from "@/engine/Audio";
import { drawPortrait } from "@/sprites/portraits";
import { useEffect, useRef } from "react";
import type { NpcDef, DialogueReward } from "@/data/npcs";

export function Camp() {
  const engine = useEngine();
  const chapter = useGameStore((s) => s.chapter);
  const shards = useGameStore((s) => s.shards);
  const hp = useGameStore((s) => s.hp);
  const maxHp = useGameStore((s) => s.maxHp);
  const [talking, setTalking] = useState<NpcDef | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const npcs = engine.getCampNpcs();
  const story = engine.getStoryBeat();
  const dialogue = talking ? engine.getNpcDialogue(talking.id) : null;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const onDialogueEnd = (reward: DialogueReward) => {
    const msg = engine.applyDialogueReward(reward);
    if (msg) showToast(msg);
    setTalking(null);
  };

  const rest = () => {
    const msg = engine.applyDialogueReward({ kind: "heal" });
    if (msg) showToast(msg);
    sfx.play("pickup");
  };

  const depart = () => {
    sfx.play("ui");
    engine.departFromCamp();
  };

  useKeyActions({
    Escape: () => (talking ? setTalking(null) : depart()),
    KeyR: () => !talking && rest(),
    Enter: () => !talking && depart(),
  }, [talking]);

  // 对话中
  if (talking && dialogue) {
    return (
      <DialogueBox
        key={talking.id + chapter}
        nodes={dialogue.nodes}
        accentColor={talking.portraitColor}
        onEnd={onDialogueEnd}
      />
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-abyss-950/95 backdrop-blur-[2px] animate-in overflow-hidden">
      {/* 篝火光晕背景 */}
      <div
        className="absolute left-1/2 top-1/3 w-[40%] h-[40%] rounded-full pointer-events-none opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #e8a04a, transparent 70%)" }}
      />

      {/* 顶栏 */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-stigmata-700/30 relative z-10">
        <div className="flex flex-col">
          <span className="font-gothic text-xl text-stigmata-300 tracking-wider" style={{ textShadow: "0 0 14px rgba(232,196,122,0.4)" }}>
            圣 迹 营 地
          </span>
          <span className="font-term text-[10px] text-moon/40">第 {chapter} 章 · 章节间歇</span>
        </div>
        <div className="flex items-center gap-5 font-term text-[11px] text-moon/50">
          <span>生命 <b className="text-blood-400">{hp}</b>/{maxHp}</span>
          <span className="text-abyss-600">|</span>
          <span>圣痕晶 <b className="text-stigmata-300">{shards}</b></span>
        </div>
      </div>

      {/* 主体：左侧主线独白 / 右侧 NPC 列表 */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* 左：本章主线 */}
        <div className="w-[38%] p-8 border-r border-abyss-700/50 overflow-y-auto">
          <p className="font-pixel text-[9px] tracking-[0.3em] text-stigmata-300/70 mb-3">本 章 纪 闻</p>
          {story ? (
            <p className="font-gothic italic text-base text-moon/70 leading-loose">
              {story.outro}
            </p>
          ) : (
            <p className="font-term text-xs text-moon/40">无记录。</p>
          )}
          <div className="h-px w-16 bg-stigmata-300/30 my-6" />
          <p className="font-term text-[10px] text-moon/40 leading-relaxed">
            篝火噼啪，圣痕在血中低语。整装已毕，前路尚远。
          </p>
        </div>

        {/* 右：NPC 列表 + 操作 */}
        <div className="flex-1 p-8 overflow-y-auto">
          <p className="font-pixel text-[9px] tracking-[0.3em] text-stigmata-300/70 mb-4">营 中 之 人</p>
          <div className="grid grid-cols-2 gap-3">
            {npcs.map((npc) => (
              <NpcCard key={npc.id} npc={npc} onTalk={() => { sfx.play("ui"); setTalking(npc); }} />
            ))}
          </div>
        </div>
      </div>

      {/* 底栏：篝火休整 / 出发 */}
      <div className="flex items-center justify-between px-8 py-4 border-t border-abyss-700/50 relative z-10">
        <button
          onClick={rest}
          className="group flex items-center gap-2 px-5 py-2 border border-blood-500/40 hover:border-blood-400 transition-all"
        >
          <span className="text-lg">🔥</span>
          <span className="font-gothic text-sm tracking-widest text-blood-400 group-hover:text-blood-300">篝 火 休 整</span>
          <span className="font-term text-[9px] text-moon/40">R</span>
        </button>
        <button
          onClick={depart}
          className="group flex items-center gap-3 px-8 py-2.5 bg-stigmata-300/90 hover:bg-stigmata-300 transition-all"
          style={{ boxShadow: "0 0 18px rgba(232,196,122,0.35)" }}
        >
          <span className="font-gothic text-base tracking-[0.2em] text-abyss-950">出 发</span>
          <span className="font-term text-[10px] text-abyss-950/60">Enter</span>
        </button>
      </div>

      {/* 奖励提示 */}
      {toast && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 px-6 py-2 bg-abyss-900/95 border border-stigmata-300/50 animate-in">
          <span className="font-gothic text-sm text-stigmata-300 tracking-wider">{toast}</span>
        </div>
      )}
    </div>
  );
}

function NpcCard({ npc, onTalk }: { npc: NpcDef; onTalk: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    drawPortrait(ctx, npc.id, 0, 0, 3);
  }, [npc.id]);

  return (
    <button
      onClick={onTalk}
      className="group relative p-3 flex gap-3 bg-abyss-900/70 border hover:bg-abyss-800 transition-all text-left"
      style={{ borderColor: `${npc.portraitColor}44` }}
    >
      <div
        className="shrink-0 border bg-abyss-950"
        style={{ borderColor: npc.portraitColor }}
      >
        <canvas ref={canvasRef} width={42} height={48} className="block" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-gothic text-sm truncate" style={{ color: npc.portraitColor }}>{npc.name}</div>
        <div className="font-term text-[9px] text-moon/40 mb-1">{npc.title}</div>
        <div className="font-term text-[9px] text-moon/50 leading-snug line-clamp-2">{npc.desc}</div>
      </div>
      <span className="absolute right-2 top-2 font-term text-[8px] text-moon/30 group-hover:text-stigmata-300 transition-colors">交谈</span>
    </button>
  );
}
