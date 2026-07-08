import { SliderRow } from "@/components/common/SliderRow";
import { useTimelineStore } from "@/store/useTimelineStore";
import { formatTime } from "@/utils/math";
import { Play, Pause, Square, Repeat, Plus, Trash2 } from "lucide-react";

interface PlaybackControlsProps {
  /** 当前选中的关键帧 id */
  selectedKeyframeId: string | null;
  onSelectKeyframe: (id: string | null) => void;
}

export function PlaybackControls({ selectedKeyframeId, onSelectKeyframe }: PlaybackControlsProps) {
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const progress = useTimelineStore((s) => s.progress);
  const config = useTimelineStore((s) => s.config);
  const keyframes = useTimelineStore((s) => s.keyframes);
  const play = useTimelineStore((s) => s.play);
  const pause = useTimelineStore((s) => s.pause);
  const stop = useTimelineStore((s) => s.stop);
  const setConfig = useTimelineStore((s) => s.setConfig);
  const addKeyframe = useTimelineStore((s) => s.addKeyframe);
  const removeKeyframe = useTimelineStore((s) => s.removeKeyframe);
  const clearKeyframes = useTimelineStore((s) => s.clearKeyframes);

  const currentTime = progress * config.duration;
  const canPlay = keyframes.length >= 2;

  const handleAddKeyframe = () => {
    const id = addKeyframe();
    onSelectKeyframe(id);
  };

  const handleRemoveSelected = () => {
    if (!selectedKeyframeId) return;
    removeKeyframe(selectedKeyframeId);
    onSelectKeyframe(null);
  };

  return (
    <div className="flex items-center gap-3 px-3 py-2 border-b border-cyan/10 bg-space-900/40">
      {/* 播放控制按钮组 */}
      <div className="flex items-center gap-1">
        <button
          onClick={isPlaying ? pause : play}
          disabled={!canPlay}
          className="btn-primary flex items-center gap-1.5 px-2.5 py-1.5"
          title={isPlaying ? "暂停" : "播放"}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span className="text-xs">{isPlaying ? "暂停" : "播放"}</span>
        </button>
        <button onClick={stop} className="btn-tool border-cyan/20" title="停止">
          <Square className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setConfig({ loop: !config.loop })}
          className={`btn-tool ${config.loop ? "active" : ""}`}
          title="循环播放"
        >
          <Repeat className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="h-5 w-px bg-cyan/15" />

      {/* 时间显示 */}
      <div className="flex items-center gap-1 font-mono text-[11px] text-cyan">
        <span>{formatTime(currentTime)}</span>
        <span className="text-ink-300">/</span>
        <span className="text-ink-200">{formatTime(config.duration)}</span>
      </div>

      <div className="h-5 w-px bg-cyan/15" />

      {/* 关键帧操作 */}
      <div className="flex items-center gap-1">
        <button
          onClick={handleAddKeyframe}
          className="btn-tool border-magenta/30 text-magenta hover:bg-magenta/10"
          title="在当前时间添加关键帧"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-xs">添加关键帧</span>
        </button>
        <button
          onClick={handleRemoveSelected}
          disabled={!selectedKeyframeId}
          className="btn-tool border-magenta/30 text-magenta hover:bg-magenta/10 disabled:opacity-30"
          title="删除选中关键帧"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={clearKeyframes}
          disabled={keyframes.length === 0}
          className="btn-tool border-cyan/20 disabled:opacity-30"
          title="清空所有关键帧"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="h-5 w-px bg-cyan/15" />

      {/* 速度滑块 */}
      <div className="flex-1 max-w-[180px]">
        <SliderRow
          label="速度"
          value={config.speed}
          min={0.1}
          max={3}
          step={0.1}
          onChange={(v) => setConfig({ speed: v })}
          suffix="x"
        />
      </div>

      {/* 时长设置 */}
      <div className="flex items-center gap-1">
        <span className="label">时长</span>
        <div className="flex items-center gap-1">
          {[3, 5, 10, 15].map((d) => (
            <button
              key={d}
              onClick={() => setConfig({ duration: d })}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all ${
                config.duration === d
                  ? "bg-cyan/15 border-cyan/50 text-cyan"
                  : "bg-space-700/50 border-transparent text-ink-200 hover:border-cyan/30"
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
