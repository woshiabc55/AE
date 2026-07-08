import { Panel } from "@/components/common/Panel";
import { SliderRow } from "@/components/common/SliderRow";
import { useUIStore } from "@/store/useUIStore";
import { Grid3x3, Crosshair, Bone, Palette } from "lucide-react";

export function ScenePanel() {
  const config = useUIStore((s) => s.sceneConfig);
  const setSceneConfig = useUIStore((s) => s.setSceneConfig);

  return (
    <Panel title="场景配置" icon={<Palette className="w-3.5 h-3.5" />}>
      <div className="p-3 flex flex-col gap-4">
        {/* 显示开关 */}
        <div className="flex flex-col gap-2">
          <span className="label">显示元素</span>
          <ToggleRow
            icon={<Grid3x3 className="w-3.5 h-3.5" />}
            label="网格地面"
            checked={config.showGrid}
            onChange={(v) => setSceneConfig({ showGrid: v })}
          />
          <ToggleRow
            icon={<Crosshair className="w-3.5 h-3.5" />}
            label="坐标轴"
            checked={config.showAxes}
            onChange={(v) => setSceneConfig({ showAxes: v })}
          />
          <ToggleRow
            icon={<Bone className="w-3.5 h-3.5" />}
            label="骨骼可视化"
            checked={config.showBones}
            onChange={(v) => setSceneConfig({ showBones: v })}
          />
        </div>

        <div className="divider" />

        {/* 光照 */}
        <div className="flex flex-col gap-3">
          <span className="label">光照强度</span>
          <SliderRow
            label="环境光"
            value={config.ambientIntensity}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => setSceneConfig({ ambientIntensity: v })}
          />
          <SliderRow
            label="主光源"
            value={config.mainLightIntensity}
            min={0}
            max={3}
            step={0.05}
            onChange={(v) => setSceneConfig({ mainLightIntensity: v })}
          />
          <SliderRow
            label="补光"
            value={config.fillLightIntensity}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => setSceneConfig({ fillLightIntensity: v })}
          />
        </div>

        <div className="divider" />

        {/* 背景色 */}
        <div className="flex flex-col gap-2">
          <span className="label">背景颜色</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={config.backgroundColor}
              onChange={(e) => setSceneConfig({ backgroundColor: e.target.value })}
              className="w-10 h-8 rounded border border-cyan/30 bg-transparent cursor-pointer"
            />
            <span className="font-mono text-xs text-ink-200">{config.backgroundColor}</span>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function ToggleRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border transition-all ${
        checked
          ? "bg-cyan/15 border-cyan/40 text-cyan"
          : "bg-space-700/50 border-transparent text-ink-200 hover:border-cyan/20"
      }`}
    >
      <span className="flex items-center gap-2 text-xs">
        {icon}
        {label}
      </span>
      <span
        className={`w-7 h-3.5 rounded-full relative transition-colors ${
          checked ? "bg-cyan/60" : "bg-space-600"
        }`}
      >
        <span
          className={`absolute top-0.5 w-2.5 h-2.5 rounded-full bg-ink-50 transition-all ${
            checked ? "left-4" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
