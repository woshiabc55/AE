import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { PixelButton } from "./PixelButton";
import { MODE_LIST, MODES, type GameMode } from "@/game/modes";
import { MAP_LIST, MAPS, type MapId } from "@/game/maps";

const ACCENT_BORDER: Record<GameMode, string> = {
  capture: "border-gold-500",
  tdm: "border-bravo-500",
  demolition: "border-warn-500",
  extraction: "border-tac-500",
  range: "border-tac-500",
  frontline: "border-alpha-500",
};
const ACCENT_TEXT: Record<GameMode, string> = {
  capture: "text-gold",
  tdm: "text-bravo-400",
  demolition: "text-warn-500",
  extraction: "text-tac-400",
  range: "text-tac-400",
  frontline: "text-alpha-400",
};
const ACCENT_GLOW: Record<GameMode, string> = {
  capture: "",
  tdm: "text-glow-bravo",
  demolition: "text-glow-warn",
  extraction: "text-glow-tac",
  range: "text-glow-tac",
  frontline: "text-glow-alpha",
};
const MODE_BOXSHADOW: Record<GameMode, string> = {
  capture: "0 0 18px rgba(255,216,107,0.45)",
  tdm: "0 0 18px rgba(255,59,92,0.45)",
  demolition: "0 0 18px rgba(255,138,61,0.45)",
  extraction: "0 0 18px rgba(79,214,194,0.45)",
  range: "0 0 18px rgba(79,214,194,0.45)",
  frontline: "0 0 18px rgba(58,140,255,0.55)",
};

const MAP_ACCENT_BORDER: Record<string, string> = {
  tac: "border-tac-500",
  alpha: "border-alpha-500",
  bravo: "border-bravo-500",
  gold: "border-gold-500",
  warn: "border-warn-500",
};
const MAP_ACCENT_TEXT: Record<string, string> = {
  tac: "text-tac-400",
  alpha: "text-alpha-400",
  bravo: "text-bravo-400",
  gold: "text-gold",
  warn: "text-warn-500",
};
const MAP_ACCENT_GLOW: Record<string, string> = {
  tac: "rgba(79,214,194,0.45)",
  alpha: "rgba(58,140,255,0.45)",
  bravo: "rgba(255,59,92,0.45)",
  gold: "rgba(255,216,107,0.45)",
  warn: "rgba(255,138,61,0.45)",
};

export function ModeSelect() {
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectMode = useGameStore((s) => s.selectMode);
  const selectedMap = useGameStore((s) => s.selectedMap);
  const selectMap = useGameStore((s) => s.selectMap);
  const goTo = useGameStore((s) => s.goTo);
  const [picked, setPicked] = useState<GameMode>(selectedMode);
  const [pickedMap, setPickedMap] = useState<MapId>(selectedMap);
  const def = MODES[picked];
  const mapDef = MAPS[pickedMap];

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
            SELECT MODE · 六种战术玩法
          </p>
        </div>

        {/* 模式卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
          {MODE_LIST.map((m) => {
            const isSel = m.id === picked;
            return (
              <button
                key={m.id}
                onClick={() => setPicked(m.id)}
                className={`text-left border-2 bg-void-800/90 p-3 transition-all duration-150 shadow-pixel ${
                  isSel
                    ? `${ACCENT_BORDER[m.id]} ${ACCENT_TEXT[m.id]}`
                    : "border-void-600 text-tac-400/60 hover:border-void-500"
                }`}
                style={isSel ? { boxShadow: MODE_BOXSHADOW[m.id] } : undefined}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-pixel text-[9px] tracking-widest text-tac-400/50">
                    {m.code}
                  </span>
                  {isSel && <span className="font-pixel text-[9px]">[ SELECTED ]</span>}
                </div>
                <div className={`font-pixel text-sm mb-2 ${isSel ? ACCENT_TEXT[m.id] : "text-tac-400/80"}`}>
                  {m.name}
                </div>
                <p className="font-term text-sm leading-snug mb-2 min-h-[3.4em] text-tac-400/70">
                  {m.desc}
                </p>
                <ul className="space-y-0.5">
                  {m.rules.map((r, i) => (
                    <li key={i} className="font-term text-xs text-tac-400/60 leading-snug">
                      · {r}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* 地图选择 */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-pixel text-[10px] tracking-widest text-tac-400/60">选择战区</span>
            <span className="font-term text-base text-tac-400/40">· SELECT MAP</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MAP_LIST.map((m) => {
              const isSel = m.id === pickedMap;
              return (
                <button
                  key={m.id}
                  onClick={() => setPickedMap(m.id)}
                  className={`text-left border-2 bg-void-800/90 p-3 transition-all duration-150 shadow-pixel ${
                    isSel
                      ? `${MAP_ACCENT_BORDER[m.accent]} ${MAP_ACCENT_TEXT[m.accent]}`
                      : "border-void-600 text-tac-400/60 hover:border-void-500"
                  }`}
                  style={isSel ? { boxShadow: `0 0 16px ${MAP_ACCENT_GLOW[m.accent]}` } : undefined}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[9px] tracking-widest text-tac-400/50">
                      {m.code}
                    </span>
                    {isSel && <span className="font-pixel text-[9px]">[ SELECTED ]</span>}
                  </div>
                  <div className={`font-pixel text-sm mb-1 ${isSel ? MAP_ACCENT_TEXT[m.accent] : "text-tac-400/80"}`}>
                    {m.name}
                  </div>
                  <p className="font-term text-sm leading-snug text-tac-400/70 mb-1">
                    {m.desc}
                  </p>
                  <div className="flex flex-wrap gap-2 font-term text-xs text-tac-400/40">
                    <span>{m.rows.length}x{m.rows[0].length}</span>
                    <span>·</span>
                    <span>{m.rows[0].length > 30 ? "大型" : "标准"}</span>
                    <span>·</span>
                    <span>{m.isNight ? "夜战" : "日间"}</span>
                    {m.fogDensityMult > 1.3 && (
                      <>
                        <span>·</span>
                        <span className="text-alpha-400/60">低能见度</span>
                      </>
                    )}
                    {m.temperature === "extreme" && (
                      <>
                        <span>·</span>
                        <span className="text-alpha-400/60">极寒</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 选中详情 + 操作 */}
        <div className="border-2 border-void-600 bg-void-800/80 p-4 flex items-center justify-between">
          <div>
            <div className="font-pixel text-xs text-tac-400/60 mb-1">已选模式 / 战区</div>
            <div className={`font-pixel text-sm text-tac-400 text-glow-tac ${ACCENT_GLOW[def.id]}`}>
              {def.name} · {mapDef.name}
            </div>
          </div>
          <div className="flex gap-3">
            <PixelButton variant="ghost" onClick={() => goTo("menu")}>
              返回
            </PixelButton>
            <PixelButton
              variant="primary"
              onClick={() => {
                selectMode(picked);
                selectMap(pickedMap);
                goTo("operator");
              }}
            >
              选择干员
            </PixelButton>
          </div>
        </div>
      </div>
    </div>
  );
}
