// 设置面板：像素缩放/灵敏度/雾/音效/辅助选项
import { useGameStore } from "@/store/useGameStore";
import { type GameSettings } from "@/lib/storage";
import { PixelButton } from "./PixelButton";

interface SettingsPanelProps {
  onClose: () => void;
  inGame?: boolean;
}

export function SettingsPanel({ onClose, inGame }: SettingsPanelProps) {
  const settings = useGameStore((s) => s.settings);
  const setSettings = useGameStore((s) => s.setSettings);
  const toggleCheatMode = useGameStore((s) => s.toggleCheatMode);
  const cheatMode = useGameStore((s) => s.cheatMode);

  const update = (partial: Partial<GameSettings>) => setSettings(partial);

  return (
    <div className="border-2 border-tac-700/50 bg-void-900/95 p-5 w-80">
      <h3 className="font-pixel text-sm text-tac-400 text-glow-tac mb-4">设置</h3>

      <div className="space-y-4">
        <SliderRow label="像素缩放" value={settings.pixelScale} min={1} max={4} step={1}
          onChange={(v) => update({ pixelScale: v })} format={(v) => `${v}x`} />
        <SliderRow label="鼠标灵敏度" value={settings.sensitivity} min={0.3} max={2.5} step={0.1}
          onChange={(v) => update({ sensitivity: v })} format={(v) => v.toFixed(1)} />
        <SliderRow label="雾密度" value={settings.fogDensity} min={0.03} max={0.15} step={0.005}
          onChange={(v) => update({ fogDensity: v })} format={(v) => v.toFixed(3)} />
        <SliderRow label="主音量" value={settings.masterVolume} min={0} max={1} step={0.05}
          onChange={(v) => update({ masterVolume: v })} format={(v) => `${Math.round(v * 100)}%`} />
        <SliderRow label="音效音量" value={settings.sfxVolume} min={0} max={1} step={0.05}
          onChange={(v) => update({ sfxVolume: v })} format={(v) => `${Math.round(v * 100)}%`} />
        <SliderRow label="音乐音量" value={settings.musicVolume} min={0} max={1} step={0.05}
          onChange={(v) => update({ musicVolume: v })} format={(v) => `${Math.round(v * 100)}%`} />

        <ToggleRow label="音效" value={settings.sound} onChange={(v) => update({ sound: v })} />
        <ToggleRow label="背景音乐" value={settings.music} onChange={(v) => update({ music: v })} />
        <ToggleRow label="伤害数字" value={settings.showDamageNumbers} onChange={(v) => update({ showDamageNumbers: v })} />
        <ToggleRow label="敌人血条" value={settings.showEnemyHealthBar} onChange={(v) => update({ showEnemyHealthBar: v })} />
        <ToggleRow label="瞄准辅助" value={settings.autoAimAssist} onChange={(v) => update({ autoAimAssist: v })} />

        <div className="border-t border-tac-700/40 pt-3">
          <button
            onClick={toggleCheatMode}
            className={`w-full font-pixel text-[10px] px-3 py-2 border-2 transition-all ${cheatMode ? "border-gold-500 text-gold-400 bg-gold-500/10 shadow-glowGold" : "border-void-600 text-void-600"}`}
          >
            作弊模式 {cheatMode ? "[ON]" : "[OFF]"}
          </button>
          <p className="font-term text-sm text-gold-400/40 mt-1 text-center">离线专用 · 无限金币 · 全解锁</p>
        </div>
      </div>

      <div className="mt-5">
        <PixelButton variant="primary" className="w-full" onClick={onClose}>关闭</PixelButton>
      </div>
      {inGame && <p className="font-term text-sm text-tac-400/40 mt-2 text-center">ESC 返回游戏</p>}
    </div>
  );
}

function SliderRow({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format: (v: number) => string }) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="font-term text-base text-tac-400/70">{label}</span>
        <span className="font-term text-base text-tac-400">{format(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full" />
    </div>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-term text-base text-tac-400/70">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`font-pixel text-[9px] px-3 py-1 border-2 ${value ? "border-tac-500 text-tac-400 bg-tac-600/20" : "border-void-600 text-void-600"}`}
      >
        {value ? "ON" : "OFF"}
      </button>
    </div>
  );
}
