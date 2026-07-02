// 装备配置：干员武器选择 + 配件预览
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import { OPERATOR_WEAPONS } from "@/content/operators";
import { WEAPONS } from "@/content/weapons";
import { DAMAGE_TYPE_NAME, AMMO_TYPE_NAME } from "@/content/weapons";
import { PixelButton } from "./PixelButton";

export function Loadout() {
  const goTo = useGameStore((s) => s.goTo);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const profile = inventory.get();
  const equipped = inventory.equippedWeapon(selectedOp);
  const available = OPERATOR_WEAPONS[selectedOp];

  return (
    <div className="relative h-full w-full overflow-y-auto bg-void-950 p-6">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-pixel text-lg text-tac-400 text-glow-tac">装备配置</h2>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>◀ 返回</PixelButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 左：当前装备 */}
          <div className="border-2 border-tac-700/50 bg-void-900/70 p-4">
            <h3 className="font-pixel text-[10px] text-heretic-400 mb-3">当前装备</h3>
            <div className="border border-tac-500/50 bg-tac-600/10 p-3">
              <p className="font-pixel text-sm text-tac-400">{WEAPONS[equipped]?.name}</p>
              <p className="font-term text-base text-tac-400/60 mt-1">{WEAPONS[equipped]?.desc}</p>
              <div className="grid grid-cols-2 gap-2 mt-3 font-term text-base">
                <span className="text-tac-400/60">类型: <span className="text-tac-400">{WEAPONS[equipped]?.weaponType.toUpperCase()}</span></span>
                <span className="text-tac-400/60">弹药: <span className="text-tac-400">{AMMO_TYPE_NAME[WEAPONS[equipped]?.ammoType ?? "light"]}</span></span>
                <span className="text-tac-400/60">伤害: <span className="text-bravo-400">{WEAPONS[equipped]?.damage}</span></span>
                <span className="text-tac-400/60">射程: <span className="text-tac-400">{WEAPONS[equipped]?.range}m</span></span>
              </div>
            </div>
            <p className="font-term text-sm text-tac-400/40 mt-3">配件改装请前往「枪匠」</p>
          </div>

          {/* 右：可用武器列表 */}
          <div className="border-2 border-tac-700/50 bg-void-900/70 p-4">
            <h3 className="font-pixel text-[10px] text-heretic-400 mb-3">可用武器</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {available.map((wid) => {
                const w = WEAPONS[wid];
                if (!w) return null;
                const unlocked = profile.unlockedWeapons.includes(wid) || profile.cheatMode;
                const isActive = wid === equipped;
                return (
                  <button
                    key={wid}
                    disabled={!unlocked}
                    onClick={() => inventory.equipWeapon(selectedOp, wid)}
                    className={`w-full text-left border p-2 transition-all ${isActive ? "border-tac-500 bg-tac-600/20" : unlocked ? "border-tac-700/40 bg-void-800/60 hover:border-tac-500/60" : "border-void-600 opacity-40"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[10px] text-tac-400">{w.name}</span>
                      <span className="font-term text-xs text-tac-400/50">T{w.tier}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 font-term text-sm text-tac-400/60">
                      <span>{DAMAGE_TYPE_NAME[w.damageType]}</span>
                      <span>伤害 {w.damage}</span>
                      <span>{w.magSize} 发</span>
                    </div>
                    {!unlocked && <p className="font-term text-xs text-warn-400/60 mt-1">🔒 {w.unlockCondition ?? "未解锁"}</p>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
