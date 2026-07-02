// 铁匠铺：花费圣痕晶购买装备（含随机词缀插槽）
import { useGameStore } from "@/store/useGameStore";
import { useEngine } from "@/ui/EngineContext";
import { useKeyActions } from "@/ui/useKeyActions";
import { RARITY_COLOR, RARITY_NAME, WEAPON_TYPE } from "@/data/config";
import type { EquipDef, StatKey } from "@/data/types";

const STAT_LABEL: Record<StatKey, string> = {
  damage: "攻击", attackSpeed: "攻速", critRate: "暴击", critDamage: "暴伤",
  moveSpeed: "移速", maxHp: "生命", focusRegen: "专注回复", focusMax: "专注上限",
  dashCooldown: "冲刺冷却", armor: "护甲", lifesteal: "吸血", knockback: "击退", jumpVel: "跳跃",
};

function shopCost(rarity: string): number {
  return rarity === "common" ? 15 : rarity === "rare" ? 35 : rarity === "epic" ? 70 : 120;
}

function EquipCard({ def, shards, onBuy }: { def: EquipDef; shards: number; onBuy: () => void }) {
  const color = RARITY_COLOR[def.rarity];
  const cost = shopCost(def.rarity);
  const affordable = shards >= cost;
  const slotLabel = def.slot === "weapon" ? "兵刃" : def.slot === "armor" ? "甲胄" : "圣物";
  return (
    <button
      onClick={affordable ? onBuy : undefined}
      disabled={!affordable}
      className={`group relative w-56 p-4 bg-abyss-900/90 border flex flex-col gap-2 text-left transition-all duration-300 ${affordable ? "hover:-translate-y-1.5 cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
      style={{ borderColor: `${color}66`, boxShadow: `0 0 14px ${color}22` }}
    >
      <div className="flex items-center justify-between">
        <span className="font-pixel text-[9px] tracking-widest" style={{ color }}>{slotLabel}</span>
        <span className="font-term text-[9px]" style={{ color }}>{RARITY_NAME[def.rarity]}</span>
      </div>
      <h3 className="font-gothic text-lg" style={{ color }}>{def.name}</h3>
      <p className="font-term text-[10px] text-moon/55 leading-relaxed">{def.desc}</p>
      {def.weaponType && (
        <p className="font-term text-[9px] text-stigmata-300/70 italic">
          {WEAPON_TYPE[def.weaponType].label} · {WEAPON_TYPE[def.weaponType].desc}
        </p>
      )}
      <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px]">
        {Object.entries(def.baseStats).map(([k, v]) => (
          <span key={k} className="text-halo-400">+{v} {STAT_LABEL[k as StatKey]}</span>
        ))}
      </div>
      <div className="flex items-center justify-between mt-1 pt-1 border-t border-abyss-700">
        <span className="font-term text-[9px] text-moon/50">词缀槽 ×{def.affixSlots}</span>
        <span className={`font-term text-sm font-bold ${affordable ? "text-stigmata-300" : "text-blood-400"}`}>
          {cost} 晶
        </span>
      </div>
    </button>
  );
}

export function Shop() {
  const engine = useEngine();
  const items = useGameStore((s) => s.shopItems);
  const shards = useGameStore((s) => s.shards);

  useKeyActions({
    Digit1: () => items[0] && engine.buyEquipment(0),
    Digit2: () => items[1] && engine.buyEquipment(1),
    Digit3: () => items[2] && engine.buyEquipment(2),
    Digit4: () => items[3] && engine.buyEquipment(3),
    Digit5: () => engine.leaveShop(),
    KeyQ: () => engine.leaveShop(),
    Escape: () => engine.leaveShop(),
  }, [items, shards]);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-abyss-950/85 backdrop-blur-[3px] animate-in">
      <div className="flex flex-col items-center gap-1 mb-6">
        <p className="font-pixel text-[10px] tracking-[0.4em] text-stigmata-300 animate-flicker">铁 匠 铺</p>
        <h2 className="font-gothic text-2xl text-stigmata-300" style={{ textShadow: "0 0 16px rgba(232,196,122,0.4)" }}>
          以圣痕晶易得锋刃与坚甲
        </h2>
        <p className="font-term text-[11px] text-moon/50">持有圣痕晶 <b className="text-stigmata-300">{shards}</b></p>
      </div>

      <div className="flex gap-4">
        {items.length === 0 && <p className="font-term text-moon/40">铺中空空如也…</p>}
        {items.map((def, i) => (
          <EquipCard key={def.id + i} def={def} shards={shards} onBuy={() => engine.buyEquipment(i)} />
        ))}
      </div>

      <button
        onClick={() => engine.leaveShop()}
        className="mt-8 font-gothic text-sm tracking-[0.2em] text-moon/40 hover:text-moon/70 border-b border-transparent hover:border-moon/30 transition-all pb-0.5"
      >
        推 门 而 去
      </button>
      <p className="font-term text-[9px] text-moon/30 mt-3 tracking-widest">
        按数字键 1 - 4 购买 · 5 或 ESC 离开
      </p>
    </div>
  );
}
