import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { audio } from "@/audio/AudioEngine";
import { useSaveStore } from "@/store/useSaveStore";
import { useGameStore } from "@/store/useGameStore";
import { AssetFactory } from "@/assets3d/AssetFactory";
import { CHARACTERS } from "@/data/paths";
import type { AILevels, AnimatronicId } from "@/types";

export default function CustomNightPage() {
  const navigate = useNavigate();
  const record = useSaveStore((s) => s.record);
  const setCustomConfig = useSaveStore((s) => s.setCustomConfig);
  const startNight = useGameStore((s) => s.startNight);
  const [config, setConfig] = useState<AILevels>(record.customConfig);

  useEffect(() => {
    audio.init();
  }, []);

  // 一次性取得各玩偶肖像精灵图 URL（AssetFactory.url 内部已缓存 dataURL）
  const portraitUrls = useMemo<Record<AnimatronicId, string>>(() => {
    try {
      const map = {} as Record<AnimatronicId, string>;
      CHARACTERS.forEach((c) => {
        map[c.id as AnimatronicId] = AssetFactory.url(c.id as AnimatronicId, "door");
      });
      return map;
    } catch {
      return {} as Record<AnimatronicId, string>;
    }
  }, []);

  const total = config.teddy + config.bunny + config.chickie + config.foxy;

  const start = (): void => {
    audio.click();
    void setCustomConfig(config);
    startNight(7, config); // 7 = 自定义夜
    navigate("/night/7");
  };

  return (
    <div className="fixed inset-0 bg-ink overflow-y-auto">
      <div className="noise-overlay" />
      <div className="vignette" />
      <div className="relative z-10 min-h-full flex flex-col items-center px-6 py-10">
        <h1 className="font-horror text-5xl md:text-6xl text-blood text-flicker mb-1">
          Custom Night
        </h1>
        <p className="font-term text-amber text-lg tracking-[0.4em] mb-8">
          自定义夜 · 调节玩偶 AI
        </p>

        <div className="w-full max-w-2xl space-y-5">
          {CHARACTERS.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-4 bg-black/50 border border-blood/20 p-3"
            >
              <div className="w-16 h-16 flex-shrink-0 border border-blood/30 bg-black overflow-hidden">
                {portraitUrls[c.id as AnimatronicId] && (
                  <img
                    src={portraitUrls[c.id as AnimatronicId]}
                    alt={c.name}
                    className="w-full h-full object-cover"
                    style={{ filter: "brightness(0.85)" }}
                  />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-sans font-bold text-amber">{c.name}</span>
                  <span className="font-term text-blood text-2xl tabular-nums">
                    {config[c.id as AnimatronicId]}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={config[c.id as AnimatronicId]}
                  onChange={(e) => {
                    audio.click();
                    setConfig((prev) => ({
                      ...prev,
                      [c.id]: Number(e.target.value),
                    }));
                  }}
                  className="w-full accent-blood h-2"
                />
                <div className="flex justify-between font-term text-snow/30 text-[10px] mt-0.5">
                  <span>0 安静</span>
                  <span>20 噩梦</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <div className="font-term text-snow/60 text-sm tracking-widest mb-1">
            总难度 TOTAL
          </div>
          <div className="font-horror text-4xl text-amber mb-6">{total} / 80</div>
          <div className="flex gap-4">
            <button
              onClick={start}
              onMouseEnter={() => audio.hover()}
              className="btn-horror px-10 py-3 font-sans font-bold text-amber tracking-wider"
            >
              开始值班 ▶
            </button>
            <button
              onClick={() => {
                audio.click();
                navigate("/");
              }}
              onMouseEnter={() => audio.hover()}
              className="btn-horror px-8 py-3 font-sans font-bold text-snow/70 tracking-wider"
            >
              返回
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
