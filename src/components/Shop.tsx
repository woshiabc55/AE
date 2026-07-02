import { useState } from "react";
import { inventory, type PlayerProfile } from "@/lib/inventory";
import {
  SKIN_LIST,
  EFFECT_LIST,
  RARITY_COLOR,
  type SkinDef,
  type EffectDef,
} from "@/game/skins";
import { PixelButton } from "./PixelButton";
import { useGameStore } from "@/store/useGameStore";

// 商城：浏览 / 购买 / 装备 皮肤与特效
export function Shop() {
  const [profile, setProfile] = useState<PlayerProfile>(() => inventory.load());
  const [tab, setTab] = useState<"skins" | "effects">("skins");
  const [msg, setMsg] = useState<string>("");
  const [filterRarity, setFilterRarity] = useState<string>("all");
  const goTo = useGameStore((s) => s.goTo);

  const refresh = () => setProfile(inventory.load());
  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2000);
  };

  const handleBuySkin = (id: string) => {
    const r = inventory.unlockSkin(id);
    if (r.ok) {
      flash("购买成功");
      refresh();
    } else {
      flash(r.reason || "购买失败");
    }
  };
  const handleEquipSkin = (id: string) => {
    const r = inventory.equipSkin(id);
    if (r.ok) {
      flash("已装备");
      refresh();
    } else {
      flash(r.reason || "装备失败");
    }
  };
  const handleBuyEffect = (id: string) => {
    const r = inventory.unlockEffect(id);
    if (r.ok) {
      flash("购买成功");
      refresh();
    } else {
      flash(r.reason || "购买失败");
    }
  };
  const handleEquipEffect = (id: string) => {
    const r = inventory.equipEffect(id);
    if (r.ok) {
      flash("已装备");
      refresh();
    } else {
      flash(r.reason || "装备失败");
    }
  };

  const skins = SKIN_LIST.filter((s) => filterRarity === "all" || s.rarity === filterRarity);
  const effects = EFFECT_LIST.filter((e) => filterRarity === "all" || e.rarity === filterRarity);

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />

      <div className="relative z-10 w-[min(98vw,1080px)] max-h-[94vh] flex flex-col animate-fade-in">
        {/* 标题 + 玩家信息 */}
        <div className="flex items-end justify-between mb-4 border-b-2 border-void-600 pb-3">
          <div>
            <h2 className="font-pixel text-lg md:text-xl text-tac-400 text-glow-tac">
              商城
            </h2>
            <p className="font-term text-lg text-tac-400/50">SHOP · 皮肤与特效</p>
          </div>
          <div className="text-right">
            <div className="font-pixel text-[10px] text-tac-400/60">
              LV.{profile.level} · {profile.displayName}
            </div>
            <div className="font-term text-xl text-gold text-glow-gold">
              {profile.currency} <span className="text-sm text-tac-400/50">CR</span>
            </div>
          </div>
        </div>

        {/* 标签栏：皮肤 / 特效 */}
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setTab("skins")}
            className={`font-pixel text-[10px] px-4 py-2 border-2 ${tab === "skins" ? "border-tac-500 text-tac-400 bg-tac-500/10" : "border-void-600 text-tac-400/50 hover:text-tac-400"}`}
          >
            皮肤 SKINS
          </button>
          <button
            onClick={() => setTab("effects")}
            className={`font-pixel text-[10px] px-4 py-2 border-2 ${tab === "effects" ? "border-tac-500 text-tac-400 bg-tac-500/10" : "border-void-600 text-tac-400/50 hover:text-tac-400"}`}
          >
            特效 EFFECTS
          </button>
          <div className="flex-1" />
          {/* 稀有度筛选 */}
          <button
            onClick={() => setFilterRarity("all")}
            className={`font-pixel text-[9px] px-2 py-2 border ${filterRarity === "all" ? "border-tac-500 text-tac-400" : "border-void-600 text-tac-400/40"}`}
          >
            全部
          </button>
          {(["common", "rare", "epic", "legendary"] as const).map((r) => {
            const rc = RARITY_COLOR[r];
            const active = filterRarity === r;
            return (
              <button
                key={r}
                onClick={() => setFilterRarity(r)}
                className={`font-pixel text-[9px] px-2 py-2 border ${active ? `${rc.border} ${rc.text}` : "border-void-600 text-tac-400/40"}`}
              >
                {rc.label}
              </button>
            );
          })}
        </div>

        {/* 商品列表 */}
        <div className="flex-1 overflow-y-auto pr-1">
          {tab === "skins" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {skins.map((def) => {
                const owned = profile.unlockedSkins.includes(def.id);
                const equipped = profile.equippedSkin === def.id;
                return (
                  <SkinCard
                    key={def.id}
                    def={def}
                    owned={owned}
                    equipped={equipped}
                    currency={profile.currency}
                    onBuy={() => handleBuySkin(def.id)}
                    onEquip={() => handleEquipSkin(def.id)}
                  />
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {effects.map((def) => {
                const owned = profile.unlockedEffects.includes(def.id);
                const equipped = profile.equippedEffect === def.id;
                return (
                  <EffectCard
                    key={def.id}
                    def={def}
                    owned={owned}
                    equipped={equipped}
                    currency={profile.currency}
                    onBuy={() => handleBuyEffect(def.id)}
                    onEquip={() => handleEquipEffect(def.id)}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* 浮动提示 + 返回 */}
        <div className="mt-3 flex items-center justify-between border-t-2 border-void-600 pt-3">
          <div className="font-pixel text-[10px] text-tac-400/60 min-h-[14px]">
            {msg && <span className="text-gold text-glow-gold animate-fade-in">{msg}</span>}
          </div>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>
            返回
          </PixelButton>
        </div>
      </div>
    </div>
  );
}

// 武器类型中文标签
const WEAPON_TYPE_LABEL: Record<string, string> = {
  ar: "突击步枪",
  dmr: "战术步枪",
  lmg: "轻机枪",
  smg: "冲锋枪",
  sniper: "狙击枪",
  shotgun: "霰弹枪",
  pistol: "手枪",
  all: "全武器",
};

// 皮肤卡片
function SkinCard({
  def,
  owned,
  equipped,
  currency,
  onBuy,
  onEquip,
}: {
  def: SkinDef;
  owned: boolean;
  equipped: boolean;
  currency: number;
  onBuy: () => void;
  onEquip: () => void;
}) {
  const rc = RARITY_COLOR[def.rarity];
  const canAfford = currency >= def.price;
  return (
    <div className={`border-2 ${rc.border} bg-void-800/70 p-3 flex flex-col gap-2`} style={{ boxShadow: equipped ? `0 0 16px ${rc.glow}` : undefined }}>
      {/* 顶部：名称 + 稀有度 */}
      <div className="flex items-center justify-between">
        <span className={`font-pixel text-[11px] ${rc.text}`}>{def.name}</span>
        <span className={`font-pixel text-[8px] ${rc.text}`}>[{rc.label}]</span>
      </div>

      {/* 预览：色板方块 */}
      <div className="border border-void-600 bg-void-900 p-2">
        <div className="font-pixel text-[8px] text-tac-400/40 mb-1">涂装预览</div>
        <div className="flex gap-1 h-8">
          <div className="flex-1 border border-void-600" style={{ background: def.palette.metalDark ?? "#0c0f12" }} title="金属暗" />
          <div className="flex-1 border border-void-600" style={{ background: def.palette.metal ?? "#1c2228" }} title="金属" />
          <div className="flex-1 border border-void-600" style={{ background: def.palette.metalHigh ?? "#36404a" }} title="金属亮" />
          <div className="flex-1 border border-void-600" style={{ background: def.palette.metalLight ?? "#262e36" }} title="金属浅" />
          <div className="flex-1 border border-void-600" style={{ background: def.palette.accent ?? "#4fd6c2" }} title="装饰色" />
        </div>
        <div className="font-pixel text-[8px] text-tac-400/40 mt-1">
          适用：{WEAPON_TYPE_LABEL[def.weaponType] || def.weaponType}
        </div>
      </div>

      {/* 描述 */}
      <p className="font-term text-sm text-tac-400/70 leading-snug min-h-[2.4em]">
        {def.desc}
      </p>

      {/* 底部：价格 + 操作 */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1">
          {owned ? (
            <span className="font-pixel text-[9px] text-tac-400/50">已拥有</span>
          ) : (
            <>
              <span className="font-term text-base text-gold text-glow-gold">{def.price}</span>
              <span className="font-pixel text-[8px] text-tac-400/40">CR</span>
            </>
          )}
        </div>
        {equipped ? (
          <span className="font-pixel text-[9px] text-tac-400 text-glow-tac">[ 已装备 ]</span>
        ) : owned ? (
          <button
            onClick={onEquip}
            className="font-pixel text-[10px] px-3 py-1.5 border-2 border-tac-500 text-tac-400 bg-tac-500/15 hover:bg-tac-500/30 hover:shadow-glowTac transition-all active:translate-y-[1px]"
          >
            装备
          </button>
        ) : (
          <button
            onClick={onBuy}
            disabled={!canAfford}
            className="font-pixel text-[10px] px-3 py-1.5 border-2 border-gold-500 text-gold bg-gold-500/15 hover:bg-gold-500/30 hover:shadow-glowGold transition-all active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0"
          >
            购买
          </button>
        )}
      </div>
    </div>
  );
}

// 特效卡片
function EffectCard({
  def,
  owned,
  equipped,
  currency,
  onBuy,
  onEquip,
}: {
  def: EffectDef;
  owned: boolean;
  equipped: boolean;
  currency: number;
  onBuy: () => void;
  onEquip: () => void;
}) {
  const rc = RARITY_COLOR[def.rarity];
  const canAfford = currency >= def.price;
  return (
    <div className={`border-2 ${rc.border} bg-void-800/70 p-3 flex flex-col gap-2`} style={{ boxShadow: equipped ? `0 0 16px ${rc.glow}` : undefined }}>
      {/* 顶部：名称 + 稀有度 */}
      <div className="flex items-center justify-between">
        <span className={`font-pixel text-[11px] ${rc.text}`}>{def.name}</span>
        <span className={`font-pixel text-[8px] ${rc.text}`}>[{rc.label}]</span>
      </div>

      {/* 预览：枪口火光模拟 */}
      <div className="border border-void-600 bg-void-900 p-2">
        <div className="font-pixel text-[8px] text-tac-400/40 mb-1">火光预览</div>
        <div className="relative h-10 flex items-center justify-center">
          <div
            className="w-8 h-8 rounded-full"
            style={{
              background: `radial-gradient(circle, ${def.muzzle.core} 0%, ${def.muzzle.mid} 40%, ${def.muzzle.glow} 100%)`,
              boxShadow: `0 0 12px ${def.muzzle.mid}`,
            }}
          />
        </div>
        <div className="font-pixel text-[8px] text-tac-400/40 mt-1">
          粒子色：<span style={{ color: def.spark }}>■</span> {def.spark}
        </div>
      </div>

      {/* 描述 */}
      <p className="font-term text-sm text-tac-400/70 leading-snug min-h-[2.4em]">
        {def.desc}
      </p>

      {/* 底部：价格 + 操作 */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1">
          {owned ? (
            <span className="font-pixel text-[9px] text-tac-400/50">已拥有</span>
          ) : (
            <>
              <span className="font-term text-base text-gold text-glow-gold">{def.price}</span>
              <span className="font-pixel text-[8px] text-tac-400/40">CR</span>
            </>
          )}
        </div>
        {equipped ? (
          <span className="font-pixel text-[9px] text-tac-400 text-glow-tac">[ 已装备 ]</span>
        ) : owned ? (
          <button
            onClick={onEquip}
            className="font-pixel text-[10px] px-3 py-1.5 border-2 border-tac-500 text-tac-400 bg-tac-500/15 hover:bg-tac-500/30 hover:shadow-glowTac transition-all active:translate-y-[1px]"
          >
            装备
          </button>
        ) : (
          <button
            onClick={onBuy}
            disabled={!canAfford}
            className="font-pixel text-[10px] px-3 py-1.5 border-2 border-gold-500 text-gold bg-gold-500/15 hover:bg-gold-500/30 hover:shadow-glowGold transition-all active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0"
          >
            购买
          </button>
        )}
      </div>
    </div>
  );
}
