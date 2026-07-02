// 主菜单：第二代 PvE 战役入口
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import { PixelButton } from "./PixelButton";
import { OPERATORS } from "@/content/operators";
import { CAMPAIGN } from "@/content/campaign";

export function MainMenu() {
  const goTo = useGameStore((s) => s.goTo);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const profile = inventory.get();
  const opDef = OPERATORS[selectedOp];

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950">
      {/* 背景 */}
      <div className="absolute inset-0 bg-void-grid opacity-40" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />

      {/* 标题区 */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6">
        <div className="mb-2 text-center animate-fade-in">
          <p className="font-pixel text-[10px] text-heretic-400 text-glow-heretic tracking-widest mb-3">
            SELRAF PROTOCOL
          </p>
          <h1 className="font-pixel text-3xl md:text-4xl text-tac-400 text-glow-tac leading-tight">
            残响 II
          </h1>
          <p className="font-term text-xl text-tac-400/60 mt-2 tracking-wider">
            ── 虚空之主的降临 ──
          </p>
        </div>

        {/* 当前干员状态条 */}
        <div className="mt-4 mb-6 border border-tac-700/50 bg-void-900/70 px-4 py-2 flex items-center gap-4">
          <span className="font-pixel text-[9px] text-tac-400/60">当前干员</span>
          <span className="font-pixel text-xs text-tac-400 text-glow-tac">{opDef.name}</span>
          <span className="font-term text-lg text-heretic-400">LV.{profile.level}</span>
          <span className="font-term text-lg text-gold-400">{profile.currency} CR</span>
        </div>

        {/* 主菜单按钮 */}
        <div className="flex flex-col gap-3 w-72">
          <PixelButton variant="primary" className="w-full text-left" onClick={() => goTo("campaign")}>
            ▶ 战役模式
          </PixelButton>
          <PixelButton variant="ghost" className="w-full text-left" onClick={() => goTo("barracks")}>
            ◆ 干员营房
          </PixelButton>
          <PixelButton variant="ghost" className="w-full text-left" onClick={() => goTo("loadout")}>
            ◇ 装备配置
          </PixelButton>
          <PixelButton variant="ghost" className="w-full text-left" onClick={() => goTo("gunsmith")}>
            ⚙ 枪匠改装
          </PixelButton>
          <PixelButton variant="ghost" className="w-full text-left" onClick={() => goTo("talents")}>
            ★ 天赋树
          </PixelButton>
          <PixelButton variant="ghost" className="w-full text-left" onClick={() => goTo("codex")}>
            ◎ 剧情图鉴
          </PixelButton>
          <PixelButton variant="ghost" className="w-full text-left" onClick={() => goTo("settings")}>
            ⚙ 设置
          </PixelButton>
        </div>

        {/* 战役进度提示 */}
        <div className="mt-6 font-term text-base text-tac-400/40 text-center">
          {CAMPAIGN.filter((c) => inventory.getChapterProgress(c.id).status === "completed").length}
          / {CAMPAIGN.length} 章节已完成
        </div>

        {/* 作战简报 */}
        <div className="absolute bottom-4 left-4 border border-tac-700/40 bg-void-900/60 p-3 max-w-xs">
          <p className="font-pixel text-[8px] text-heretic-400 mb-2">作战简报</p>
          <ul className="font-term text-base text-tac-400/80 space-y-1 leading-tight">
            <li><span className="text-tac-400">W A S D</span> 移动 · <span className="text-tac-400">空格</span> 跳跃</li>
            <li><span className="text-tac-400">左键</span> 开火 · <span className="text-tac-400">右键</span> 瞄准</li>
            <li><span className="text-tac-400">R</span> 装弹 · <span className="text-tac-400">Shift</span> 冲刺</li>
            <li><span className="text-gold-400">~</span> 作弊模式(离线 · 无限金币)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
