// 剧情图鉴：阵营 + 武器 + 敌人 + 战役剧情回顾
import { useGameStore } from "@/store/useGameStore";
import { FACTION_LIST } from "@/content/factions";
import { WEAPON_LIST } from "@/content/weapons";
import { ENEMY_LIST } from "@/content/enemies";
import { NARRATIVE } from "@/content/narrative";
import { CAMPAIGN } from "@/content/campaign";
import { inventory } from "@/lib/inventory";
import { PixelButton } from "./PixelButton";
import { useState } from "react";

type Tab = "factions" | "weapons" | "enemies" | "narrative";

export function Codex() {
  const goTo = useGameStore((s) => s.goTo);
  const [tab, setTab] = useState<Tab>("factions");
  const profile = inventory.get();

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 p-6 flex flex-col">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-pixel text-lg text-tac-400 text-glow-tac">剧情图鉴</h2>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>◀ 返回</PixelButton>
        </div>

        {/* 标签 */}
        <div className="flex gap-2 mb-4">
          {(["factions", "weapons", "enemies", "narrative"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`font-pixel text-[9px] px-3 py-1.5 border-2 transition-all ${tab === t ? "border-heretic-500 text-heretic-400 bg-heretic-500/10" : "border-tac-700/40 text-tac-400/60 hover:border-tac-500/50"}`}
            >
              {{ factions: "阵营", weapons: "武器", enemies: "敌人", narrative: "剧情" }[t]}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto border-2 border-tac-700/50 bg-void-900/70 p-4">
          {tab === "factions" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FACTION_LIST.map((f) => (
                <div key={f.id} className="border-l-2 pl-3 py-1" style={{ borderColor: f.color }}>
                  <h3 className="font-pixel text-xs" style={{ color: f.color }}>{f.name}</h3>
                  <p className="font-term text-base text-tac-400/60">{f.shortName} · {f.ideology}</p>
                  <p className="font-term text-base text-tac-400/70 mt-1">{f.desc}</p>
                </div>
              ))}
            </div>
          )}
          {tab === "weapons" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {WEAPON_LIST.map((w) => {
                const unlocked = profile.unlockedWeapons.includes(w.id) || profile.cheatMode;
                return (
                  <div key={w.id} className={`border p-2 ${unlocked ? "border-tac-700/40" : "border-void-600 opacity-50"}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[10px] text-tac-400">{unlocked ? w.name : "???"}</span>
                      <span className="font-term text-xs text-tac-400/50">T{w.tier}</span>
                    </div>
                    <p className="font-term text-sm text-tac-400/60 mt-0.5">{unlocked ? w.desc : "未解锁"}</p>
                  </div>
                );
              })}
            </div>
          )}
          {tab === "enemies" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {ENEMY_LIST.map((e) => (
                <div key={e.id} className="border-l-2 pl-3 py-1" style={{ borderColor: e.color }}>
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-[10px]" style={{ color: e.color }}>{e.name}</span>
                    <span className="font-term text-xs text-tac-400/50">{e.type}</span>
                  </div>
                  <p className="font-term text-sm text-tac-400/70 mt-0.5">{e.desc}</p>
                  <div className="flex gap-3 mt-1 font-term text-xs text-tac-400/50">
                    <span>HP {e.maxHp}</span>
                    <span>伤害 {e.damage}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab === "narrative" && (
            <div className="space-y-4">
              {CAMPAIGN.map((ch) => {
                const progress = profile.campaignProgress[ch.id];
                const unlocked = progress?.status !== "locked";
                return (
                  <div key={ch.id} className={`border-l-2 pl-3 ${unlocked ? "border-heretic-500" : "border-void-600 opacity-40"}`}>
                    <h3 className="font-pixel text-[10px] text-heretic-400">第 {ch.index} 章 · {ch.title}</h3>
                    <p className="font-term text-base text-tac-400/70 mt-1">{ch.briefing}</p>
                    {unlocked && (
                      <div className="mt-2 space-y-1">
                        {NARRATIVE.filter((n) => n.chapterId === ch.id).map((n) => (
                          <div key={n.id} className="font-term text-sm text-tac-400/60 border-l border-tac-700/30 pl-2">
                            {n.narration}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
