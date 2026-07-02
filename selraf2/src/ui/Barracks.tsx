// 干员营房：5 职业选择 + 技能展示 + 养成进度
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import { OPERATORS, OPERATOR_LIST } from "@/content/operators";
import { PixelButton } from "./PixelButton";
import type { OperatorClass } from "@/types";

export function Barracks() {
  const goTo = useGameStore((s) => s.goTo);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const selectOp = useGameStore((s) => s.selectOp);
  const profile = inventory.get();
  const opDef = OPERATORS[selectedOp];
  const opProgress = profile.operatorProgress[selectedOp];
  const talentPoints = profile.talentPoints[selectedOp] ?? 0;

  return (
    <div className="relative h-full w-full overflow-y-auto bg-void-950 p-6">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-pixel text-lg text-tac-400 text-glow-tac">干员营房</h2>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>◀ 返回</PixelButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
          {/* 左侧：干员列表 */}
          <div className="space-y-2">
            {OPERATOR_LIST.map((op) => {
              const unlocked = profile.unlockedOperators.includes(op.id);
              const active = op.id === selectedOp;
              return (
                <button
                  key={op.id}
                  disabled={!unlocked}
                  onClick={() => selectOp(op.id as OperatorClass)}
                  className={`w-full text-left border-2 p-3 transition-all ${active ? "border-tac-500 bg-tac-600/20 shadow-glowTac" : unlocked ? "border-tac-700/50 bg-void-900/60 hover:border-tac-500/60" : "border-void-600 opacity-40 cursor-not-allowed"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-xs" style={{ color: op.color }}>{op.name}</span>
                    {!unlocked && <span className="font-term text-sm text-void-600">🔒</span>}
                  </div>
                  <p className="font-term text-sm text-tac-400/60 mt-1">{op.role}</p>
                </button>
              );
            })}
          </div>

          {/* 右侧：干员详情 */}
          <div className="border-2 border-tac-700/50 bg-void-900/70 p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 border-2 flex items-center justify-center" style={{ borderColor: opDef.color, boxShadow: `0 0 16px ${opDef.color}55` }}>
                <span className="font-pixel text-lg" style={{ color: opDef.color }}>{opDef.role[0]}</span>
              </div>
              <div>
                <h3 className="font-pixel text-base text-tac-400">{opDef.name}</h3>
                <p className="font-term text-lg text-tac-400/60">{opDef.role} · {opDef.faction}</p>
                <p className="font-term text-base text-heretic-400">LV.{opProgress.level} · 精通 {opProgress.mastery}</p>
              </div>
            </div>

            <p className="font-term text-base text-tac-400/70 mb-4 leading-snug">{opDef.desc}</p>

            {/* 属性 */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <Stat label="生命" value={opDef.maxHp} color="#ff6a82" />
              <Stat label="护甲" value={opDef.armorPoints} color="#4fd6c2" />
              <Stat label="速度" value={opDef.speed.toFixed(1)} color="#3a8cff" />
              <Stat label="天赋点" value={talentPoints} color="#ffd86b" />
            </div>

            {/* 技能 */}
            <div className="space-y-3">
              <h4 className="font-pixel text-[10px] text-heretic-400">技能</h4>
              <SkillCard skill={opDef.passive} label="被动" color="#7fe8d4" />
              <SkillCard skill={opDef.active} label="主动" color="#3a8cff" />
              <SkillCard skill={opDef.ultimate} label="终极" color="#ffd86b" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="border border-tac-700/40 bg-void-800/60 px-3 py-2">
      <p className="font-term text-sm text-tac-400/50">{label}</p>
      <p className="font-pixel text-sm" style={{ color }}>{value}</p>
    </div>
  );
}

function SkillCard({ skill, label, color }: { skill: { name: string; desc: string; cooldown: number; duration: number }; label: string; color: string }) {
  return (
    <div className="border-l-2 pl-3 py-1" style={{ borderColor: color }}>
      <div className="flex items-center gap-2">
        <span className="font-term text-sm text-tac-400/50">[{label}]</span>
        <span className="font-pixel text-[10px]" style={{ color }}>{skill.name}</span>
        {skill.cooldown > 0 && <span className="font-term text-sm text-tac-400/40">CD {skill.cooldown}s</span>}
      </div>
      <p className="font-term text-base text-tac-400/70 mt-0.5">{skill.desc}</p>
    </div>
  );
}
