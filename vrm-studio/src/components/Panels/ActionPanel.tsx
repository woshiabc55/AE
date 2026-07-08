import { useEffect, useRef, useState } from "react";
import { Panel } from "@/components/common/Panel";
import { SliderRow } from "@/components/common/SliderRow";
import { PRESET_ANIMATIONS } from "@/presets/animations";
import { animationDriver, bvhRetargeter, useModelStore } from "@/store/useModelStore";
import { useUIStore } from "@/store/useUIStore";
import { Play, Pause, Square, Repeat, Upload, Activity, Footprints, Hand, Zap, Music } from "lucide-react";
import type { PresetAnimationId } from "@/types";
import { formatTime } from "@/utils/math";

const PRESET_ICONS: Record<PresetAnimationId, React.ReactNode> = {
  idle: <Activity className="w-4 h-4" />,
  wave: <Hand className="w-4 h-4" />,
  walk: <Footprints className="w-4 h-4" />,
  jump: <Zap className="w-4 h-4" />,
  dance: <Music className="w-4 h-4" />,
};

export function ActionPanel() {
  const vrm = useModelStore((s) => s.vrm);
  const bvhLoaded = useUIStore((s) => s.bvhLoaded);
  const bvhFileName = useUIStore((s) => s.bvhFileName);
  const activePresetId = useUIStore((s) => s.activePresetId);
  const setActivePreset = useUIStore((s) => s.setActivePreset);
  const showToast = useUIStore((s) => s.showToast);

  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 轮询动画进度（轻量）
  usePollProgress(() => {
    if (animationDriver.isPlaying()) {
      setProgress(animationDriver.getProgress());
      return true;
    }
    if (animationDriver.getAnimation()) {
      setProgress(animationDriver.getProgress());
    }
    return false;
  });

  const applyPreset = (id: PresetAnimationId) => {
    if (!vrm) {
      showToast("请先导入 VRM 模型");
      return;
    }
    const anim = PRESET_ANIMATIONS.find((a) => a.id === id);
    if (!anim) return;
    animationDriver.stop();
    animationDriver.setAnimation(anim);
    animationDriver.setLoop(loop);
    animationDriver.setSpeed(speed);
    setActivePreset(id);
    setPlaying(false);
    setProgress(0);
  };

  const togglePlay = () => {
    if (!activePresetId) return;
    if (playing) {
      animationDriver.pause();
      setPlaying(false);
    } else {
      animationDriver.play();
      setPlaying(true);
    }
  };

  const stop = () => {
    animationDriver.stop();
    setPlaying(false);
    setProgress(0);
  };

  const onSpeedChange = (v: number) => {
    setSpeed(v);
    animationDriver.setSpeed(v);
  };

  const onLoopChange = (v: boolean) => {
    setLoop(v);
    animationDriver.setLoop(v);
  };

  const handleBVHImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!vrm) {
      showToast("请先导入 VRM 模型再加载 BVH 动作");
      return;
    }
    try {
      await bvhRetargeter.loadFromFile(file);
      bvhRetargeter.bindVRM(vrm);
      animationDriver.stop();
      setActivePreset(null);
      useUIStore.getState().setBVHStatus(true, file.name);
      showToast(`BVH 已加载：${file.name}（${bvhRetargeter.getFrameCount()} 帧）`);
    } catch (err) {
      showToast(`BVH 加载失败：${err instanceof Error ? err.message : String(err)}`);
    }
    e.target.value = "";
  };

  const currentAnim = activePresetId
    ? PRESET_ANIMATIONS.find((a) => a.id === activePresetId)
    : null;
  const bvhDuration = bvhLoaded ? bvhRetargeter.getDuration() : 0;
  const bvhFrameTime = bvhLoaded ? bvhRetargeter.getFrameTime() : 0;

  return (
    <Panel title="动作驱动" icon={<Activity className="w-3.5 h-3.5" />}>
      <div className="p-3 flex flex-col gap-4">
        {/* 预设动作库 */}
        <div className="flex flex-col gap-2">
          <span className="label">预设动作库</span>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_ANIMATIONS.map((anim) => (
              <button
                key={anim.id}
                onClick={() => applyPreset(anim.id)}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-md border transition-all ${
                  activePresetId === anim.id
                    ? "bg-cyan/15 border-cyan/50 text-cyan shadow-cyan-glow"
                    : "bg-space-700/50 border-transparent text-ink-100 hover:border-cyan/30 hover:bg-cyan/5"
                }`}
              >
                {PRESET_ICONS[anim.id]}
                <span className="text-xs">{anim.name}</span>
                <span className="text-[9px] text-ink-300 font-mono">
                  {anim.duration.toFixed(1)}s · {anim.loop ? "循环" : "单次"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="divider" />

        {/* BVH 导入 */}
        <div className="flex flex-col gap-2">
          <span className="label">BVH 动作文件</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".bvh"
            className="hidden"
            onChange={handleBVHImport}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-tool border-cyan/20 justify-center flex items-center gap-2"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>导入 BVH 文件</span>
          </button>
          {bvhLoaded && bvhFileName && (
            <div className="flex flex-col gap-1 p-2 rounded-md bg-space-700/50 border border-bone/20">
              <span className="text-[11px] text-bone truncate">{bvhFileName}</span>
              <span className="text-[10px] text-ink-300 font-mono">
                {bvhDuration > 0 ? formatTime(bvhDuration) : "--"} ·{" "}
                {bvhFrameTime > 0 ? Math.round(1 / bvhFrameTime) : 0} fps
              </span>
            </div>
          )}
        </div>

        {/* 播放控制 */}
        {(currentAnim || bvhLoaded) && (
          <>
            <div className="divider" />
            <div className="flex flex-col gap-2">
              <span className="label">播放控制</span>
              <div className="flex items-center gap-1">
                <button onClick={togglePlay} className="btn-primary flex-1 flex items-center justify-center gap-1.5">
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span className="text-xs">{playing ? "暂停" : "播放"}</span>
                </button>
                <button onClick={stop} className="btn-tool border-cyan/20" title="停止">
                  <Square className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onLoopChange(!loop)}
                  className={`btn-tool ${loop ? "active" : ""}`}
                  title="循环"
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 进度条 */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-ink-300 font-mono w-8">
                  {formatTime(progress * (currentAnim?.duration ?? bvhDuration))}
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.001}
                  value={progress}
                  onChange={(e) => {
                    const p = parseFloat(e.target.value);
                    setProgress(p);
                    animationDriver.seek(p);
                  }}
                  className="flex-1"
                />
                <span className="text-[10px] text-ink-300 font-mono w-8 text-right">
                  {formatTime(currentAnim?.duration ?? bvhDuration)}
                </span>
              </div>

              <SliderRow
                label="播放速度"
                value={speed}
                min={0.1}
                max={3}
                step={0.1}
                onChange={onSpeedChange}
                suffix="x"
              />
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

/** 轻量轮询动画进度，触发 UI 重渲染 */
function usePollProgress(check: () => boolean) {
  useEffect(() => {
    const timer = setInterval(() => {
      check();
    }, 100);
    return () => clearInterval(timer);
  }, [check]);
}
