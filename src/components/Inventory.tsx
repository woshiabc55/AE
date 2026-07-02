import { useState } from "react";
import { inventory, type PlayerProfile } from "@/lib/inventory";
import { WEAPONS, OPERATOR_WEAPONS, OPERATORS, type OperatorClass } from "@/game/operators";
import { PixelButton } from "./PixelButton";
import { useGameStore } from "@/store/useGameStore";

const TYPE_LABEL: Record<string, string> = {
  ar: "突击步枪",
  dmr: "战术步枪",
  lmg: "轻机枪",
  smg: "冲锋枪",
  sniper: "狙击枪",
  shotgun: "霰弹枪",
  pistol: "手枪",
};

const TIER_COLOR: Record<number, string> = {
  1: "text-tac-400",
  2: "text-alpha-400",
  3: "text-gold",
};

export function Inventory() {
  const [profile, setProfile] = useState<PlayerProfile>(() => inventory.load());
  const [tab, setTab] = useState<"all" | OperatorClass>("all");
  const [msg, setMsg] = useState<string>("");
  const goTo = useGameStore((s) => s.goTo);

  const refresh = () => setProfile(inventory.load());
  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 1800);
  };

  const weapons = Object.values(WEAPONS).filter((w) => {
    if (tab === "all") return true;
    return OPERATOR_WEAPONS[tab].includes(w.id);
  });

  const owned = (id: string) => profile.unlockedWeapons.includes(id);
  const equipped = (id: string) => {
    return (Object.keys(profile.loadout) as OperatorClass[]).some(
      (op) => profile.loadout[op] === id,
    );
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />

      <div className="relative z-10 w-[min(98vw,960px)] max-h-[94vh] flex flex-col animate-fade-in">
        {/* 标题 + 玩家信息 */}
        <div className="flex items-end justify-between mb-4 border-b-2 border-void-600 pb-3">
          <div>
            <h2 className="font-pixel text-lg md:text-xl text-tac-400 text-glow-tac">
              武器仓库
            </h2>
            <p className="font-term text-lg text-tac-400/50">ARMORY · INVENTORY</p>
          </div>
          <div className="text-right">
            <div className="font-pixel text-[10px] text-tac-400/60">
              LV.{profile.level} · {profile.displayName}
            </div>
            <div className="font-term text-xl text-gold text-glow-gold">
              {profile.currency} <span className="text-sm text-tac-400/50">CR</span>
            </div>
            <div className="font-pixel text-[8px] text-tac-400/40 mt-0.5">
              撤离 {profile.stats.extractions} · 物资 {profile.stats.lootValue}
            </div>
          </div>
        </div>

        {/* 干员装备概览 */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {(Object.keys(OPERATORS) as OperatorClass[]).map((opId) => {
            const op = OPERATORS[opId];
            const wid = profile.loadout[opId];
            const w = WEAPONS[wid];
            return (
              <div key={opId} className="border-2 border-void-600 bg-void-800/70 p-2">
                <div className="font-pixel text-[9px] text-tac-400/50">{op.role}</div>
                <div className="font-pixel text-[10px] text-tac-400 mb-1">{op.name}</div>
                <div className="font-term text-base text-tac-400/80 truncate">
                  {w ? w.name : "—"}
                </div>
              </div>
            );
          })}
        </div>

        {/* 标签栏 */}
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setTab("all")}
            className={`font-pixel text-[10px] px-3 py-2 border-2 ${tab === "all" ? "border-tac-500 text-tac-400 bg-tac-500/10" : "border-void-600 text-tac-400/50 hover:text-tac-400"}`}
          >
            全部
          </button>
          {(Object.keys(OPERATORS) as OperatorClass[]).map((opId) => (
            <button
              key={opId}
              onClick={() => setTab(opId)}
              className={`font-pixel text-[10px] px-3 py-2 border-2 ${tab === opId ? "border-tac-500 text-tac-400 bg-tac-500/10" : "border-void-600 text-tac-400/50 hover:text-tac-400"}`}
            >
              {OPERATORS[opId].name}
            </button>
          ))}
        </div>

        {/* 武器列表 */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2">
          {weapons.map((w) => {
            const isOwned = owned(w.id);
            const isEquipped = equipped(w.id);
            const canEquipOps = (Object.keys(OPERATORS) as OperatorClass[]).filter((op) =>
              OPERATOR_WEAPONS[op].includes(w.id),
            );
            return (
              <div
                key={w.id}
                className={`border-2 p-3 flex items-center justify-between gap-3 ${isEquipped ? "border-tac-500 bg-tac-500/5" : "border-void-600 bg-void-800/60"}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-pixel text-[11px] ${TIER_COLOR[w.tier]}`}>
                      {w.name}
                    </span>
                    <span className="font-pixel text-[8px] text-tac-400/40 border border-void-600 px-1">
                      {TYPE_LABEL[w.weaponType]}
                    </span>
                    <span className={`font-pixel text-[8px] ${TIER_COLOR[w.tier]}`}>
                      T{w.tier}
                    </span>
                    {isEquipped && (
                      <span className="font-pixel text-[8px] text-tac-400 text-glow-tac">
                        [ 装备中 ]
                      </span>
                    )}
                  </div>
                  <p className="font-term text-base text-tac-400/60 leading-snug mb-1">
                    {w.desc}
                  </p>
                  <div className="flex gap-3 font-term text-sm text-tac-400/50">
                    <span>伤害 {w.damage}</span>
                    <span>弹匣 {w.magSize}</span>
                    <span>射速 {Math.round(60 / w.fireDelay)}rpm</span>
                    <span>射程 {w.range}m</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {isOwned ? (
                    <div className="flex gap-1">
                      {canEquipOps.map((op) => (
                        <PixelButton
                          key={op}
                          variant="ghost"
                          className="!px-2 !py-1.5 !text-[9px]"
                          onClick={() => {
                            const r = inventory.equip(op, w.id);
                            if (r.ok) { refresh(); flash(`已装备到 ${OPERATORS[op].name}`); }
                            else flash(r.reason || "装备失败");
                          }}
                        >
                          {OPERATORS[op].role.slice(0, 3)}
                        </PixelButton>
                      ))}
                    </div>
                  ) : (
                    <PixelButton
                      variant="alpha"
                      className="!px-3 !py-1.5 !text-[9px]"
                      onClick={() => {
                        const r = inventory.unlock(w.id);
                        if (r.ok) { refresh(); flash(`已解锁 ${w.name}`); }
                        else flash(r.reason || "解锁失败");
                      }}
                    >
                      解锁 {(() => {
                        const price = w.tier === 1 ? 800 : w.tier === 2 ? 1600 : 3000;
                        return price;
                      })()} CR
                    </PixelButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部操作 */}
        <div className="mt-3 flex items-center justify-between border-t-2 border-void-600 pt-3">
          <div className="font-term text-base text-tac-400/60 h-5">
            {msg && <span className="text-tac-400 text-glow-tac">{msg}</span>}
          </div>
          <div className="flex gap-3">
            <PixelButton variant="ghost" onClick={() => goTo("menu")}>
              返回
            </PixelButton>
          </div>
        </div>
      </div>
    </div>
  );
}
