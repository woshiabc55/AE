// 战斗 HUD：血条 / 专注 / 连击 / 章节·房间 / Boss 血条 / 技能槽 / 圣痕词缀
import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { SKILLS } from "@/data/skills";
import { AFFIXES } from "@/data/affixes";
import { EQUIPMENT } from "@/data/equipment";
import { RARITY_COLOR, RARITY_NAME } from "@/data/config";
import { sfx } from "@/engine/Audio";
import { useEngine } from "@/ui/EngineContext";
import type { AffixInstance } from "@/data/types";

const SKILL_KEY_LABELS = ["Q", "E", "R", "F", "V", "C", "X", "Z"];

export function HUD() {
  const engine = useEngine();
  const [muted, setMuted] = useState(sfx.muted);
  const hp = useGameStore((s) => s.hp);
  const maxHp = useGameStore((s) => s.maxHp);
  const focus = useGameStore((s) => s.focus);
  const maxFocus = useGameStore((s) => s.maxFocus);
  const combo = useGameStore((s) => s.combo);
  const score = useGameStore((s) => s.score);
  const shards = useGameStore((s) => s.shards);
  const chapter = useGameStore((s) => s.chapter);
  const room = useGameStore((s) => s.room);
  const totalRooms = useGameStore((s) => s.totalRooms);
  const enemiesLeft = useGameStore((s) => s.enemiesLeft);
  const cooldowns = useGameStore((s) => s.cooldowns);
  const activeSkills = useGameStore((s) => s.activeSkills);
  const playerAffixes = useGameStore((s) => s.playerAffixes);
  const equipment = useGameStore((s) => s.equipment);
  const stats = useGameStore((s) => s.stats);
  const bossActive = useGameStore((s) => s.bossActive);
  const bossName = useGameStore((s) => s.bossName);
  const bossTitle = useGameStore((s) => s.bossTitle);
  const bossHp = useGameStore((s) => s.bossHp);
  const bossMaxHp = useGameStore((s) => s.bossMaxHp);
  const bossPhase = useGameStore((s) => s.bossPhase);

  const hpPct = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
  const focusPct = maxFocus > 0 ? focus / maxFocus : 0;
  const bossPct = bossMaxHp > 0 ? Math.max(0, Math.min(1, bossHp / bossMaxHp)) : 0;

  return (
    <div className="absolute inset-0 pointer-events-none font-term text-moon">
      {/* ===== 左上：生命 / 专注 / 属性 ===== */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 w-[22%] min-w-[240px]">
        <div className="flex items-center gap-2">
          <span className="font-gothic text-xs text-stigmata-300 tracking-widest w-10">生命</span>
          <div className="relative flex-1 h-4 bg-abyss-800 border border-blood-700/60 overflow-hidden">
            <div
              className="h-full transition-[width] duration-100"
              style={{
                width: `${hpPct * 100}%`,
                background: "linear-gradient(180deg,#e8404a 0%,#c01828 60%,#7a0f1a 100%)",
                boxShadow: "0 0 8px rgba(192,24,40,0.6)",
              }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white text-stroke">
              {hp} / {maxHp}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-gothic text-xs text-halo-500 tracking-widest w-10">专注</span>
          <div className="relative flex-1 h-3 bg-abyss-800 border border-halo-600/40 overflow-hidden">
            <div
              className="h-full transition-[width] duration-100"
              style={{
                width: `${focusPct * 100}%`,
                background: "linear-gradient(180deg,#9fe8ff 0%,#5fd0ff 60%,#2a9bd8 100%)",
                boxShadow: "0 0 6px rgba(95,208,255,0.5)",
              }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-abyss-950">
              {Math.floor(focus)} / {maxFocus}
            </span>
          </div>
        </div>
        {/* 属性速览 */}
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-moon/70 mt-1">
          <span>攻 <b className="text-stigmata-300">{Math.round(stats.damage)}</b></span>
          <span>速 <b className="text-stigmata-300">{stats.attackSpeed.toFixed(2)}</b></span>
          <span>暴 <b className="text-blood-400">{Math.round(stats.critRate * 100)}%</b></span>
          <span>伤 <b className="text-blood-400">{stats.critDamage.toFixed(1)}×</b></span>
          <span>甲 <b className="text-halo-400">{Math.round(stats.armor)}</b></span>
          <span>吸 <b className="text-blood-400">{(stats.lifesteal * 100).toFixed(0)}%</b></span>
        </div>
      </div>

      {/* ===== 右上：静音 / 暂停 ===== */}
      <div className="absolute top-4 right-4 flex items-center gap-3 pointer-events-auto">
        <button
          onClick={() => setMuted(sfx.toggleMute())}
          className="font-term text-[10px] text-moon/40 hover:text-moon/70 transition-colors tracking-widest"
          title={muted ? "取消静音" : "静音"}
        >
          {muted ? "♪̸ 静" : "♪ 响"}
        </button>
        <span className="text-moon/20">|</span>
        <button
          onClick={() => engine.togglePause()}
          className="font-term text-[10px] text-moon/40 hover:text-moon/70 transition-colors tracking-widest"
        >
          ESC 暂停
        </button>
      </div>

      {/* ===== 顶部中央：章节 / 房间 / 连击 ===== */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
        <div className="font-gothic text-sm text-stigmata-300 tracking-[0.2em] text-stroke">
          第 {chapter} 章 · 第 {room}/{totalRooms} 间
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-moon/70">余敌 <b className="text-blood-400">{enemiesLeft}</b></span>
          <span className="text-moon/70">分数 <b className="text-stigmata-300">{score}</b></span>
          <span className="text-moon/70">圣痕晶 <b className="text-stigmata-300">{shards}</b></span>
        </div>
        {combo > 1 && (
          <div className="font-pixel text-[11px] text-blood-400 animate-flicker" style={{ textShadow: "0 0 8px #c01828" }}>
            ×{combo} 连 击
          </div>
        )}
      </div>

      {/* ===== Boss 血条 ===== */}
      {bossActive && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 w-[42%] min-w-[320px] animate-in">
          <div className="flex items-baseline gap-2">
            <span className="font-gothic text-base text-umbra-400 tracking-wider" style={{ textShadow: "0 0 10px #b989ff" }}>
              {bossName}
            </span>
            <span className="font-gothic italic text-[11px] text-moon/50">· {bossTitle}</span>
          </div>
          <div className="relative w-full h-5 bg-abyss-900 border border-umbra-500/70 overflow-hidden">
            <div
              className="h-full transition-[width] duration-150"
              style={{
                width: `${bossPct * 100}%`,
                background: "linear-gradient(180deg,#b989ff 0%,#7b5ea7 50%,#3a2860 100%)",
                boxShadow: "0 0 10px rgba(185,137,255,0.7)",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white text-stroke">
              {bossHp} / {bossMaxHp}
            </div>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((p) => (
              <span
                key={p}
                className={`w-2 h-2 ${p <= bossPhase ? "bg-umbra-400" : "bg-abyss-700"}`}
                style={p <= bossPhase ? { boxShadow: "0 0 4px #b989ff" } : {}}
              />
            ))}
          </div>
        </div>
      )}

      {/* ===== 底部：技能槽 ===== */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {activeSkills.map((id, i) => {
          const def = id ? SKILLS[id] : null;
          const cd = id ? cooldowns[id] ?? 0 : 0;
          const cdPct = def && def.cooldown > 0 ? Math.max(0, Math.min(1, cd / def.cooldown)) : 0;
          const key = SKILL_KEY_LABELS[i];
          return (
            <div
              key={i}
              className="relative w-12 h-12 bg-abyss-800/90 border border-abyss-600 flex flex-col items-center justify-center overflow-hidden"
              style={def ? { boxShadow: `inset 0 0 0 1px ${def.color}55` } : {}}
            >
              {def ? (
                <>
                  <span className="text-[9px] font-bold leading-none" style={{ color: def.color }}>
                    {def.name.slice(0, 2)}
                  </span>
                  <span className="text-[8px] text-moon/50 leading-none mt-0.5">{def.cost}F</span>
                </>
              ) : (
                <span className="text-[9px] text-moon/30">—</span>
              )}
              <span className="absolute top-0 left-0 text-[8px] font-bold text-stigmata-300/80 px-0.5 bg-abyss-950/60">
                {key}
              </span>
              {cdPct > 0.01 && (
                <div
                  className="absolute left-0 bottom-0 w-full bg-abyss-950/80"
                  style={{ height: `${cdPct * 100}%` }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* ===== 左下：圣痕词缀 ===== */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-1">
        <span className="font-gothic text-[10px] text-stigmata-300/70 tracking-widest">圣痕</span>
        <div className="flex gap-1">
          {Array.from({ length: 6 }).map((_, i) => {
            const a: AffixInstance | undefined = playerAffixes[i];
            const def = a ? AFFIXES[a.defId] : null;
            const color = def ? RARITY_COLOR[def.rarity] : "#2a3556";
            return (
              <div
                key={i}
                className="w-7 h-7 bg-abyss-800 border flex items-center justify-center"
                style={{ borderColor: color, boxShadow: def ? `0 0 6px ${color}66` : "none" }}
                title={def ? `${def.name} · ${RARITY_NAME[def.rarity]}\n${def.desc}` : "空槽"}
              >
                {def && <span className="text-[10px] font-bold" style={{ color }}>{def.name.slice(0, 1)}</span>}
              </div>
            );
          })}
        </div>
        {/* 装备 */}
        <div className="flex gap-1 mt-1">
          {(["weapon", "armor", "relic"] as const).map((slot) => {
            const id = equipment[slot];
            const def = id ? EQUIPMENT[id] : null;
            const color = def ? RARITY_COLOR[def.rarity] : "#2a3556";
            const label = slot === "weapon" ? "兵" : slot === "armor" ? "甲" : "圣";
            return (
              <div
                key={slot}
                className="w-6 h-6 bg-abyss-800 border flex items-center justify-center"
                style={{ borderColor: color }}
                title={def ? `${def.name} · ${RARITY_NAME[def.rarity]}` : "无"}
              >
                <span className="text-[9px]" style={{ color: def ? color : "#3a4878" }}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
