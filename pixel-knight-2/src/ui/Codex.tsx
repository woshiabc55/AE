// 词鉴阁：图鉴。分词缀 / 敌人 / Boss 三栏，已发现者显形，未发现者留影
import { useEffect, useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { AFFIX_LIST } from "@/data/affixes";
import { ENEMY_LIST } from "@/data/enemies";
import { BOSS_LIST } from "@/data/bosses";
import { RARITY_COLOR, RARITY_NAME } from "@/data/config";

type Tab = "affix" | "enemy" | "boss";

export function Codex() {
  const engine = useEngine();
  const save = useGameStore((s) => s.save);
  const [tab, setTab] = useState<Tab>("affix");

  useEffect(() => {
    engine.refreshSave();
  }, [engine]);

  const affixIds = new Set(save.codex.affixes);
  const enemyIds = new Set(save.codex.enemies);
  const bossIds = new Set(save.codex.bosses);

  return (
    <div className="absolute inset-0 flex flex-col bg-abyss-950/95 backdrop-blur-[2px] animate-in overflow-hidden">
      <div className="flex items-center justify-between px-8 py-4 border-b border-halo-600/30">
        <div className="flex items-center gap-4">
          <button onClick={() => engine.toTitle()} className="font-term text-xs text-moon/50 hover:text-moon transition-colors">
            ← 返 回
          </button>
          <h1 className="font-gothic text-2xl text-halo-500 tracking-wider" style={{ textShadow: "0 0 14px rgba(95,208,255,0.4)" }}>
            词 鉴 阁
          </h1>
        </div>
        <div className="flex gap-1">
          {(["affix", "enemy", "boss"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 font-gothic text-sm tracking-widest transition-all ${
                tab === t ? "text-halo-500 border-b-2 border-halo-500" : "text-moon/40 hover:text-moon/70 border-b-2 border-transparent"
              }`}
            >
              {t === "affix" ? "圣痕" : t === "enemy" ? "群魔" : "魁首"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        {tab === "affix" && (
          <div className="grid grid-cols-3 gap-3 max-w-6xl">
            {AFFIX_LIST.map((a) => {
              const found = affixIds.has(a.id);
              const color = RARITY_COLOR[a.rarity];
              return (
                <div
                  key={a.id}
                  className="p-3 border bg-abyss-900/60"
                  style={{ borderColor: found ? `${color}55` : "#1d2540" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-gothic text-sm" style={{ color: found ? color : "#3a4878" }}>
                      {found ? a.name : "？？？"}
                    </span>
                    <span className="font-term text-[8px]" style={{ color: found ? color : "#3a4878" }}>
                      {RARITY_NAME[a.rarity]}
                    </span>
                  </div>
                  <p className="font-term text-[9px] text-moon/50 mt-1 leading-relaxed min-h-[24px]">
                    {found ? a.desc : "尚未铭刻此痕。"}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {tab === "enemy" && (
          <div className="grid grid-cols-4 gap-3 max-w-6xl">
            {ENEMY_LIST.map((e) => {
              const found = enemyIds.has(e.id);
              return (
                <div key={e.id} className="p-3 border bg-abyss-900/60" style={{ borderColor: found ? "#5fd0ff33" : "#1d2540" }}>
                  <span className="font-gothic text-sm" style={{ color: found ? "#9fe8ff" : "#3a4878" }}>
                    {found ? e.name : "？？？"}
                  </span>
                  <p className="font-term text-[9px] text-moon/40 mt-1">
                    {found ? `HP ${e.baseHp} · 伤 ${e.damage}` : "尚未遭遇此敌。"}
                  </p>
                  {found && <p className="font-term text-[8px] text-moon/30 mt-0.5 capitalize">{e.ai}</p>}
                </div>
              );
            })}
          </div>
        )}

        {tab === "boss" && (
          <div className="grid grid-cols-2 gap-4 max-w-5xl">
            {BOSS_LIST.map((b) => {
              const found = bossIds.has(b.id);
              return (
                <div
                  key={b.id}
                  className="p-4 border bg-abyss-900/60"
                  style={{ borderColor: found ? `${b.themeColor}55` : "#1d2540" }}
                >
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-gothic text-lg" style={{ color: found ? b.themeColor : "#3a4878" }}>
                      {found ? b.name : "？？？"}
                    </h3>
                    {b.isHidden && <span className="font-term text-[8px] text-stigmata-300/60">隐</span>}
                  </div>
                  <p className="font-gothic italic text-[10px] text-moon/40 mt-0.5">
                    {found ? b.title : "尚未挫此魁首。"}
                  </p>
                  {found && (
                    <p className="font-term text-[9px] text-moon/50 mt-2">HP {b.maxHp} · 阶段 {b.phases.length}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-8 py-3 border-t border-abyss-700 flex gap-6 font-term text-[10px] text-moon/40">
        <span>圣痕 {affixIds.size}/{AFFIX_LIST.length}</span>
        <span>群魔 {enemyIds.size}/{ENEMY_LIST.length}</span>
        <span>魁首 {bossIds.size}/{BOSS_LIST.length}</span>
      </div>
    </div>
  );
}
