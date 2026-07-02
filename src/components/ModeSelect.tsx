import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { PixelButton } from "./PixelButton";
import { MODE_LIST, MODES, type GameMode } from "@/game/modes";

const ACCENT_BORDER: Record<GameMode, string> = {
  capture: "border-gold-500",
  tdm: "border-bravo-500",
  demolition: "border-warn-500",
  extraction: "border-tac-500",
};
const ACCENT_TEXT: Record<GameMode, string> = {
  capture: "text-gold",
  tdm: "text-bravo-400",
  demolition: "text-warn-500",
  extraction: "text-tac-400",
};
const ACCENT_GLOW: Record<GameMode, string> = {
  capture: "",
  tdm: "text-glow-bravo",
  demolition: "text-glow-warn",
  extraction: "text-glow-tac",
};

export function ModeSelect() {
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectMode = useGameStore((s) => s.selectMode);
  const goTo = useGameStore((s) => s.goTo);
  const [picked, setPicked] = useState<GameMode>(selectedMode);
  const def = MODES[picked];

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-50" />

      <div className="relative z-10 w-[min(96vw,860px)] animate-fade-in">
        {/* 标题 */}
        <div className="text-center mb-6">
          <h2 className="font-pixel text-lg md:text-2xl text-tac-400 text-glow-tac mb-1">
            选择作战模式
          </h2>
          <p className="font-term text-lg text-tac-400/60">
            SELECT MODE · 四种战术玩法
          </p>
        </div>

        {/* 模式卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {MODE_LIST.map((m) => {
            const isSel = m.id === picked;
            return (
              <button
                key={m.id}
                onClick={() => setPicked(m.id)}
                className={`text-left border-2 bg-void-800/90 p-4 transition-all duration-150 shadow-pixel ${
                  isSel
                    ? `${ACCENT_BORDER[m.id]} ${ACCENT_TEXT[m.id]}`
                    : "border-void-600 text-tac-400/60 hover:border-void-500"
                }`}
                style={
                  isSel && m.id === "capture"
                    ? { boxShadow: "0 0 18px rgba(255,216,107,0.45)" }
                    : isSel && m.id === "tdm"
                      ? { boxShadow: "0 0 18px rgba(255,59,92,0.45)" }
                      : isSel && m.id === "demolition"
                        ? { boxShadow: "0 0 18px rgba(255,138,61,0.45)" }
                        : isSel && m.id === "extraction"
                          ? { boxShadow: "0 0 18px rgba(79,214,194,0.45)" }
                          : undefined
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-pixel text-[9px] tracking-widest text-tac-400/50">
                    {m.code}
                  </span>
                  {isSel && <span className="font-pixel text-[9px]">[ SELECTED ]</span>}
                </div>
                <div className={`font-pixel text-base mb-2 ${isSel ? ACCENT_TEXT[m.id] : "text-tac-400/80"}`}>
                  {m.name}
                </div>
                <p className="font-term text-base leading-snug mb-3 min-h-[3.4em] text-tac-400/70">
                  {m.desc}
                </p>
                <ul className="space-y-1">
                  {m.rules.map((r, i) => (
                    <li key={i} className="font-term text-sm text-tac-400/60 leading-snug">
                      · {r}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* 选中详情 + 操作 */}
        <div className="border-2 border-void-600 bg-void-800/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-pixel text-xs text-tac-400/60 mb-1">已选模式</div>
            <div className={`font-pixel text-sm text-tac-400 text-glow-tac ${ACCENT_GLOW[def.id]}`}>
              {def.name} · {def.code}
            </div>
          </div>
          <div className="flex gap-3">
            <PixelButton variant="ghost" onClick={() => goTo("menu")}>
              返回
            </PixelButton>
            <PixelButton variant="primary" onClick={() => { selectMode(picked); goTo("operator"); }}>
              选择干员
            </PixelButton>
          </div>
        </div>
      </div>
    </div>
  );
}
