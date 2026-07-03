// 主菜单 —— 标题屏 + 任务选择 / 操作说明 / 设置 / 最佳战绩
import { useState } from "react";
import { useGame } from "@/state/gameStore";
import { useSave } from "@/state/saveStore";
import { LEVELS } from "@/data/maps";
import { PixelButton } from "./ui/PixelButton";
import { PixelPanel } from "./ui/PixelPanel";
import { SettingsPanel } from "./SettingsPanel";

type View = "main" | "select" | "controls";

export function MainMenu() {
  const [view, setView] = useState<View>("main");
  const [showSettings, setShowSettings] = useState(false);
  const beginRun = useGame((s) => s.beginRun);
  const bestTime = useSave((s) => s.bestTime);
  const bestKills = useSave((s) => s.bestKills);

  return (
    <div className="absolute inset-0 z-30 overflow-hidden bg-tactical-black crt-scanlines crt-vignette">
      {/* 背景战术网格 */}
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(#3dd23a22 1px, transparent 1px), linear-gradient(90deg, #3dd23a22 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* 雷达扫描 */}
        <div className="absolute left-1/2 top-1/2 h-[140vmax] w-[140vmax] -translate-x-1/2 -translate-y-1/2 animate-scan">
          <div
            className="h-full w-full"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 320deg, #3dd23a33 350deg, transparent 360deg)",
            }}
          />
        </div>
      </div>

      {/* 顶部状态条 */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between border-b border-hud-amber/30 bg-black/40 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 bg-hud-green animate-blink" />
          <span className="font-mono-pixel text-sm text-hud-green">SYS ONLINE</span>
        </div>
        <span className="font-mono-pixel text-sm text-hud-amber/70">
          PIXEL STRIKE v1.0 · 像素特遣队
        </span>
        <span className="font-mono-pixel text-sm text-hud-white/50">SECURE CHANNEL</span>
      </div>

      <div className="relative z-10 flex h-full items-center justify-center px-6">
        {view === "main" && (
          <MainView
            onPlay={() => setView("select")}
            onControls={() => setView("controls")}
            onSettings={() => setShowSettings(true)}
            bestTime={bestTime}
            bestKills={bestKills}
          />
        )}

        {view === "select" && (
          <SelectView
            onBack={() => setView("main")}
            onStart={(i) => beginRun(i)}
            bestTime={bestTime}
            bestKills={bestKills}
          />
        )}

        {view === "controls" && <ControlsView onBack={() => setView("main")} />}
      </div>

      {/* 底部 INSERT COIN */}
      <div className="absolute bottom-3 left-0 right-0 text-center">
        <span className="font-pixel text-[9px] text-hud-amber/60 cursor-blink">
          PRESS START
        </span>
      </div>

      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  );
}

function MainView({
  onPlay,
  onControls,
  onSettings,
  bestTime,
  bestKills,
}: {
  onPlay: () => void;
  onControls: () => void;
  onSettings: () => void;
  bestTime: Record<string, number>;
  bestKills: Record<string, number>;
}) {
  const cleared = LEVELS.filter((l) => bestTime[l.name] !== undefined).length;
  return (
    <div className="flex flex-col items-center gap-8">
      {/* 标题 */}
      <div className="flex flex-col items-center">
        <span className="font-pixel text-[10px] text-hud-amber/70 tracking-[0.4em] mb-3">
          TACTICAL FPS
        </span>
        <h1 className="font-pixel text-5xl sm:text-6xl text-hud-amber text-stroke leading-none">
          PIXEL
        </h1>
        <h1 className="font-pixel text-5xl sm:text-6xl text-hud-white text-stroke leading-none mt-2">
          STRIKE
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <span className="h-[2px] w-12 bg-hud-amber" />
          <span className="font-mono-pixel text-xl text-hud-amber">像素特遣队</span>
          <span className="h-[2px] w-12 bg-hud-amber" />
        </div>
      </div>

      {/* 主按钮 */}
      <div className="flex flex-col gap-3 w-72">
        <PixelButton variant="primary" onClick={onPlay} className="w-full">
          ▶ 开始任务 / DEPLOY
        </PixelButton>
        <PixelButton variant="secondary" onClick={onControls} className="w-full">
          操作说明 / MANUAL
        </PixelButton>
        <PixelButton variant="ghost" onClick={onSettings} className="w-full">
          设置 / SETTINGS
        </PixelButton>
      </div>

      {/* 战绩摘要 */}
      <div className="mt-2 flex items-center gap-6 font-mono-pixel text-base">
        <div className="flex items-center gap-2">
          <span className="text-hud-white/50">已通关:</span>
          <span className="text-hud-green">
            {cleared}/{LEVELS.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-hud-white/50">最高击杀:</span>
          <span className="text-hud-amber">
            {Math.max(0, ...Object.values(bestKills))}
          </span>
        </div>
      </div>
    </div>
  );
}

function SelectView({
  onBack,
  onStart,
  bestTime,
  bestKills,
}: {
  onBack: () => void;
  onStart: (i: number) => void;
  bestTime: Record<string, number>;
  bestKills: Record<string, number>;
}) {
  return (
    <div className="w-[560px] max-w-[92vw]">
      <PixelPanel title="MISSION SELECT · 任务选择">
        <div className="space-y-3">
          {LEVELS.map((lv, i) => {
            const t = bestTime[lv.name];
            const k = bestKills[lv.name];
            return (
              <button
                key={lv.name}
                onClick={() => onStart(i)}
                className="group flex w-full items-center gap-4 border-2 border-hud-amber/30 bg-tactical-darkgreen/60 px-4 py-3 text-left transition-all hover:border-hud-amber hover:bg-tactical-green"
              >
                <span className="font-pixel text-2xl text-hud-amber/70 group-hover:text-hud-amber">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex-1">
                  <div className="font-pixel text-[11px] text-hud-white group-hover:text-hud-amber">
                    {lv.subtitle}
                  </div>
                  <div className="font-mono-pixel text-sm text-hud-white/50 mt-1">
                    敌人 {lv.enemies.length} · 拾取 {lv.pickups.length}
                  </div>
                </div>
                <div className="text-right font-mono-pixel text-sm">
                  {t !== undefined ? (
                    <>
                      <div className="text-hud-green">BEST {t.toFixed(1)}s</div>
                      <div className="text-hud-amber">✖ {k}</div>
                    </>
                  ) : (
                    <div className="text-hud-white/40">未通关</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex justify-start">
          <PixelButton variant="ghost" onClick={onBack}>
            ◀ 返回 / BACK
          </PixelButton>
        </div>
      </PixelPanel>
    </div>
  );
}

function ControlsView({ onBack }: { onBack: () => void }) {
  const rows: [string, string][] = [
    ["W A S D", "移动"],
    ["鼠标", "转向 / 瞄准"],
    ["左键", "射击"],
    ["R", "换弹"],
    ["1 / 2 / 3", "手枪 / 步枪 / 霰弹枪"],
    ["ESC", "暂停"],
    ["血量归零", "任务失败"],
    ["清剿全部敌人", "任务胜利"],
  ];
  return (
    <div className="w-[480px] max-w-[92vw]">
      <PixelPanel title="MANUAL · 操作说明">
        <div className="divide-y divide-hud-amber/15">
          {rows.map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between py-2">
              <span className="font-pixel text-[10px] text-hud-amber">{key}</span>
              <span className="font-mono-pixel text-lg text-hud-white/80">{desc}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-start">
          <PixelButton variant="ghost" onClick={onBack}>
            ◀ 返回 / BACK
          </PixelButton>
        </div>
      </PixelPanel>
    </div>
  );
}
