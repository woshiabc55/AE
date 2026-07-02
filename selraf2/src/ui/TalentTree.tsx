// 天赋树：5 层 × 3 分支，节点分配 + 重置
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import { getTalentTree, computeBonuses } from "@/content/talents";
import { PixelButton } from "./PixelButton";
import { useState } from "react";
import type { TalentNode } from "@/types";

const BRANCH_NAME: Record<string, string> = {
  combat: "战斗", survival: "生存", utility: "实用",
};
const BRANCH_COLOR: Record<string, string> = {
  combat: "#ff3b5c", survival: "#4fd6c2", utility: "#3a8cff",
};

export function TalentTree() {
  const goTo = useGameStore((s) => s.goTo);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const [, forceUpdate] = useState(0);
  const profile = inventory.get();
  const tree = getTalentTree(selectedOp);
  const allocations = profile.talentAllocations[selectedOp] ?? {};
  const points = profile.talentPoints[selectedOp] ?? 0;
  const bonuses = computeBonuses(selectedOp, allocations);

  // 按分支分组
  const branches: Record<string, TalentNode[]> = { combat: [], survival: [], utility: [] };
  tree.nodes.forEach((n) => branches[n.branch].push(n));

  const canAllocate = (node: TalentNode): boolean => {
    if (points < node.cost) return false;
    if (node.prerequisites.length === 0) return true;
    return node.prerequisites.every((p) => (allocations[p] ?? 0) > 0);
  };

  return (
    <div className="relative h-full w-full overflow-y-auto bg-void-950 p-6">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-pixel text-lg text-tac-400 text-glow-tac">天赋树</h2>
            <p className="font-term text-lg text-gold-400 mt-1">可用天赋点: {points}</p>
          </div>
          <div className="flex gap-2">
            <PixelButton variant="warn" onClick={() => { inventory.resetTalents(selectedOp); forceUpdate((n) => n + 1); }}>
              重置
            </PixelButton>
            <PixelButton variant="ghost" onClick={() => goTo("menu")}>◀ 返回</PixelButton>
          </div>
        </div>

        {/* 当前加成总览 */}
        <div className="border border-tac-700/50 bg-void-900/70 p-3 mb-4">
          <p className="font-pixel text-[9px] text-heretic-400 mb-2">当前总加成</p>
          <div className="flex flex-wrap gap-3 font-term text-base">
            {bonuses.maxHp > 0 && <span className="text-bravo-400">HP +{bonuses.maxHp}</span>}
            {bonuses.maxArmor > 0 && <span className="text-tac-400">护甲 +{bonuses.maxArmor}</span>}
            {bonuses.speed > 0 && <span className="text-alpha-400">速度 +{(bonuses.speed * 100).toFixed(0)}%</span>}
            {bonuses.damageMult > 0 && <span className="text-warn-400">伤害 +{(bonuses.damageMult * 100).toFixed(0)}%</span>}
            {bonuses.critChance > 0 && <span className="text-gold-400">暴击 +{(bonuses.critChance * 100).toFixed(0)}%</span>}
            {bonuses.critMult > 0 && <span className="text-gold-400">暴击伤害 +{(bonuses.critMult * 100).toFixed(0)}%</span>}
            {bonuses.reloadSpeedMult > 0 && <span className="text-tac-400">换弹 +{(bonuses.reloadSpeedMult * 100).toFixed(0)}%</span>}
            {bonuses.ammoMult > 0 && <span className="text-tac-400">弹药 +{(bonuses.ammoMult * 100).toFixed(0)}%</span>}
          </div>
        </div>

        {/* 三分支天赋树 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(branches).map(([branch, nodes]) => (
            <div key={branch} className="border-2 p-3" style={{ borderColor: `${BRANCH_COLOR[branch]}55` }}>
              <h3 className="font-pixel text-[10px] mb-3" style={{ color: BRANCH_COLOR[branch] }}>{BRANCH_NAME[branch]}</h3>
              <div className="space-y-2">
                {nodes.sort((a, b) => a.tier - b.tier).map((node) => {
                  const allocated = allocations[node.id] ?? 0;
                  const can = canAllocate(node);
                  return (
                    <button
                      key={node.id}
                      disabled={!can && allocated === 0}
                      onClick={() => {
                        if (can) {
                          inventory.allocateTalent(selectedOp, node.id);
                          forceUpdate((n) => n + 1);
                        }
                      }}
                      className={`w-full text-left border p-2 transition-all ${allocated > 0 ? "bg-void-700/80" : can ? "bg-void-800/60 hover:bg-void-700/60" : "bg-void-900/40 opacity-50"}`}
                      style={{ borderColor: allocated > 0 ? BRANCH_COLOR[branch] : "#1a2230" }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-[9px] text-tac-400">{node.name}</span>
                        <span className="font-term text-xs text-tac-400/50">T{node.tier} · {node.cost}点</span>
                      </div>
                      <p className="font-term text-sm text-tac-400/70 mt-0.5">{node.desc}</p>
                      {allocated > 0 && <p className="font-term text-xs text-gold-400 mt-0.5">已激活 ✓</p>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
