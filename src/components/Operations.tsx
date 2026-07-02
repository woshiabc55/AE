import { useState } from "react";
import { inventory, type PlayerProfile } from "@/lib/inventory";
import { type OperationDef } from "@/game/operations";
import { PixelButton } from "./PixelButton";
import { useGameStore } from "@/store/useGameStore";

// 行动类型中文标签
const OP_TYPE_LABEL: Record<string, string> = {
  kills: "击杀",
  headshots: "爆头",
  captures: "占领",
  extractions: "撤离",
  wins: "胜利",
  damage: "伤害",
};

export function Operations() {
  const [profile, setProfile] = useState<PlayerProfile>(() => inventory.load());
  const [ops, setOps] = useState(() => inventory.listOperations());
  const [msg, setMsg] = useState<string>("");
  const goTo = useGameStore((s) => s.goTo);

  const refresh = () => {
    setProfile(inventory.load());
    setOps(inventory.listOperations());
  };

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2000);
  };

  const handleClaim = (opId: string) => {
    const r = inventory.claimOperation(opId);
    if (r.ok) {
      flash(`已领取 ${r.reward} 金币`);
      refresh();
    } else {
      flash(r.reason || "领取失败");
    }
  };

  const campaignOps = ops.filter((o) => !o.def.daily);
  const dailyOps = ops.filter((o) => o.def.daily);
  const totalClaimable = ops.filter((o) => o.claimable).length;

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />

      <div className="relative z-10 w-[min(98vw,920px)] max-h-[94vh] flex flex-col animate-fade-in">
        {/* 标题 + 玩家信息 */}
        <div className="flex items-end justify-between mb-4 border-b-2 border-void-600 pb-3">
          <div>
            <h2 className="font-pixel text-lg md:text-xl text-tac-400 text-glow-tac">
              行动任务
            </h2>
            <p className="font-term text-lg text-tac-400/50">OPERATIONS · 完成行动获取金币</p>
          </div>
          <div className="text-right">
            <div className="font-pixel text-[10px] text-tac-400/60">
              LV.{profile.level} · {profile.displayName}
            </div>
            <div className="font-term text-xl text-gold text-glow-gold">
              {profile.currency} <span className="text-sm text-tac-400/50">CR</span>
            </div>
            {totalClaimable > 0 && (
              <div className="font-pixel text-[8px] text-warn-500 animate-flicker mt-0.5">
                {totalClaimable} 项可领取
              </div>
            )}
          </div>
        </div>

        {/* 提示信息 */}
        <div className="mb-3 border-2 border-tac-700/40 bg-void-800/50 p-2">
          <p className="font-term text-sm text-tac-400/70 leading-relaxed">
            · <span className="text-tac-400">战役行动</span>：永久目标，完成一次后不可重复领取
          </p>
          <p className="font-term text-sm text-tac-400/70 leading-relaxed">
            · <span className="text-alpha-400">每日行动</span>：每日 00:00 重置进度，可重复完成领取
          </p>
        </div>

        {/* 可滚动行动列表 */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {/* 战役行动 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-pixel text-[10px] tracking-widest text-tac-400/80">
                战役行动
              </span>
              <span className="font-term text-base text-tac-400/40">· CAMPAIGN</span>
              <div className="flex-1 h-[1px] bg-void-600" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {campaignOps.map((o) => (
                <OpCard key={o.def.id} op={o.def} progress={o.progress} completed={o.completed} claimed={o.claimed} claimable={o.claimable} onClaim={() => handleClaim(o.def.id)} />
              ))}
            </div>
          </div>

          {/* 每日行动 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-pixel text-[10px] tracking-widest text-alpha-400/80">
                每日行动
              </span>
              <span className="font-term text-base text-alpha-400/40">· DAILY · {profile.operationDay}</span>
              <div className="flex-1 h-[1px] bg-void-600" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {dailyOps.map((o) => (
                <OpCard key={o.def.id} op={o.def} progress={o.progress} completed={o.completed} claimed={o.claimed} claimable={o.claimable} onClaim={() => handleClaim(o.def.id)} />
              ))}
            </div>
          </div>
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

// 单个行动卡片
function OpCard({
  op,
  progress,
  completed,
  claimed,
  claimable,
  onClaim,
}: {
  op: OperationDef;
  progress: number;
  completed: boolean;
  claimed: boolean;
  claimable: boolean;
  onClaim: () => void;
}) {
  const pct = Math.min(100, (progress / op.goal) * 100);
  const accent = op.daily ? "alpha" : "tac";
  const borderCls = claimed
    ? "border-void-600"
    : completed
      ? "border-gold-500"
      : claimable
        ? "border-gold-500"
        : accent === "alpha"
          ? "border-alpha-700/60"
          : "border-tac-700/60";
  const bgCls = claimed ? "bg-void-800/30" : "bg-void-800/70";

  return (
    <div className={`border-2 ${borderCls} ${bgCls} p-3 flex flex-col gap-2`}>
      {/* 顶部：名称 + 类型标签 */}
      <div className="flex items-center justify-between">
        <span className={`font-pixel text-[11px] ${claimed ? "text-tac-400/40" : accent === "alpha" ? "text-alpha-400" : "text-tac-400"}`}>
          {op.name}
        </span>
        <span className="font-pixel text-[8px] text-tac-400/40">
          [{OP_TYPE_LABEL[op.type] || op.type}]
        </span>
      </div>

      {/* 描述 */}
      <p className={`font-term text-sm leading-snug ${claimed ? "text-tac-400/40" : "text-tac-400/70"}`}>
        {op.desc}
      </p>

      {/* 进度条 */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="font-pixel text-[8px] text-tac-400/50">进度</span>
          <span className={`font-term text-sm ${completed ? "text-gold text-glow-gold" : "text-tac-400/70"}`}>
            {Math.floor(progress)} / {op.goal}
          </span>
        </div>
        <div className="h-2 w-full border border-void-600 bg-void-900">
          <div
            className={`h-full transition-all ${claimed ? "bg-void-600" : completed ? "bg-gold-500 shadow-glowGold" : accent === "alpha" ? "bg-alpha-500" : "bg-tac-500"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 底部：奖励 + 领取按钮 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span className="font-pixel text-[8px] text-tac-400/40">奖励</span>
          <span className={`font-term text-base ${claimed ? "text-tac-400/40 line-through" : "text-gold text-glow-gold"}`}>
            {op.reward}
          </span>
          <span className="font-pixel text-[8px] text-tac-400/40">CR</span>
        </div>
        {claimed ? (
          <span className="font-pixel text-[9px] text-tac-400/40">[ 已领取 ]</span>
        ) : claimable ? (
          <button
            onClick={onClaim}
            className="font-pixel text-[10px] px-3 py-1.5 border-2 border-gold-500 text-gold bg-gold-500/15 hover:bg-gold-500/30 hover:shadow-glowGold transition-all active:translate-y-[1px]"
          >
            领取
          </button>
        ) : (
          <span className="font-pixel text-[9px] text-tac-400/30">[ 进行中 ]</span>
        )}
      </div>
    </div>
  );
}
