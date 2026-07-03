// 设置面板 —— 灵敏度 / 像素大小 / 音效，作为模态浮层
import { useSettings } from "@/state/settingsStore";
import { PixelPanel } from "./ui/PixelPanel";
import { PixelButton } from "./ui/PixelButton";

interface Props {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: Props) {
  const sensitivity = useSettings((s) => s.sensitivity);
  const pixelSize = useSettings((s) => s.pixelSize);
  const sound = useSettings((s) => s.sound);
  const setSensitivity = useSettings((s) => s.setSensitivity);
  const setPixelSize = useSettings((s) => s.setPixelSize);
  const setSound = useSettings((s) => s.setSound);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 crt-scanlines">
      <div className="w-[420px] max-w-[92vw]">
        <PixelPanel title="SETTINGS · 设置">
          <div className="space-y-6 py-2">
            {/* 灵敏度 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-pixel text-[10px] text-hud-amber">鼠标灵敏度</span>
                <span className="font-mono-pixel text-lg text-hud-white">
                  {(sensitivity * 1000).toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.0008}
                max={0.006}
                step={0.0002}
                value={sensitivity}
                onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between font-mono-pixel text-xs text-hud-white/40 mt-1">
                <span>低</span>
                <span>高</span>
              </div>
            </div>

            {/* 像素大小 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-pixel text-[10px] text-hud-amber">像素颗粒</span>
                <span className="font-mono-pixel text-lg text-hud-white">
                  {pixelSize}×{pixelSize}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={5}
                step={1}
                value={pixelSize}
                onChange={(e) => setPixelSize(parseInt(e.target.value, 10))}
                className="w-full"
              />
              <div className="flex justify-between font-mono-pixel text-xs text-hud-white/40 mt-1">
                <span>细腻</span>
                <span>粗粝</span>
              </div>
            </div>

            {/* 音效 */}
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-hud-amber">音效</span>
              <button
                onClick={() => setSound(!sound)}
                className={`font-pixel text-[10px] px-4 py-2 border-2 transition-colors ${
                  sound
                    ? "border-hud-green text-hud-green bg-tactical-darkgreen"
                    : "border-hud-red/60 text-hud-red/70 bg-black/40"
                }`}
              >
                {sound ? "ON ●" : "OFF ○"}
              </button>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <PixelButton variant="primary" onClick={onClose}>
              确认 / CONFIRM
            </PixelButton>
          </div>
        </PixelPanel>
      </div>
    </div>
  );
}
